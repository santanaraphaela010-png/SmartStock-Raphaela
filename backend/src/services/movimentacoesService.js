// Regras de negócio das movimentações (RN01, RN02, RN04, RN05, RN09).
import { query, transacao } from "../config/db.js";
import { ApiError } from "../utils/ApiError.js";
import * as formato from "../utils/formatos.js";
import { paginar } from "./paginacao.js";

const SELECT_MOVIMENTACAO = `
  SELECT m.id, m.produto_id, p.nome AS produto_nome, p.sku AS produto_sku, m.tipo, m.quantidade,
         m.data_movimentacao, m.usuario_id, u.nome AS usuario_nome, m.observacao
    FROM movimentacoes m
    JOIN produtos p ON p.id = m.produto_id
    JOIN usuarios u ON u.id = m.usuario_id`;

export async function listar(filtros = {}) {
  const condicoes = [];
  const valores = [];
  const param = (v) => {
    valores.push(v);
    return `$${valores.length}`;
  };
  if (filtros.tipo) condicoes.push(`m.tipo = ${param(filtros.tipo)}`);
  if (filtros.produto) condicoes.push(`m.produto_id = ${param(filtros.produto)}`);
  if (filtros.usuario) condicoes.push(`m.usuario_id = ${param(filtros.usuario)}`);
  if (filtros.inicio) condicoes.push(`m.data_movimentacao >= ${param(filtros.inicio)}::date`);
  if (filtros.fim) condicoes.push(`m.data_movimentacao < ${param(filtros.fim)}::date + 1`);

  const where = condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : "";
  return paginar({
    sql: `${SELECT_MOVIMENTACAO} ${where} ORDER BY m.data_movimentacao DESC, m.id DESC`,
    sqlTotal: `SELECT COUNT(*) AS total FROM movimentacoes m ${where}`,
    valores,
    paginacao: filtros.paginacao,
    mapear: formato.movimentacao,
  });
}

export async function buscarPorId(id, cliente = { query }) {
  const { rows } = await cliente.query(`${SELECT_MOVIMENTACAO} WHERE m.id = $1`, [id]);
  if (!rows.length) throw ApiError.naoEncontrado("Movimentação não encontrada.");
  return formato.movimentacao(rows[0]);
}

/**
 * Registra uma entrada ou saída. A transação trava o produto (FOR UPDATE), valida as
 * regras e grava; o trigger do banco atualiza o saldo e abre/resolve o alerta de reposição.
 */
export async function registrar(dados, usuarioId) {
  return transacao(async (cliente) => {
    const { rows } = await cliente.query(
      `SELECT id, nome, quantidade, estoque_minimo, ativo FROM produtos WHERE id = $1 FOR UPDATE`,
      [dados.produtoId],
    );
    const produto = rows[0];
    if (!produto) throw ApiError.naoEncontrado("Produto não encontrado.");
    if (!produto.ativo) throw ApiError.regraDeNegocio("PRODUTO_INATIVO", "Produto inativo não pode ser movimentado."); // RN05
    if (dados.tipo === "SAIDA" && dados.quantidade > produto.quantidade)
      throw ApiError.regraDeNegocio("ESTOQUE_INSUFICIENTE", `Estoque insuficiente. Saldo disponível: ${produto.quantidade} un.`); // RN02

    if (dados.data) {
      const { rows: r } = await cliente.query("SELECT $1::timestamp::date > CURRENT_DATE AS futura", [dados.data]);
      if (r[0].futura) throw ApiError.dadosInvalidos({ data: "A data não pode ser futura." }); // RN09
    }

    const { rows: inseridas } = await cliente.query(
      `INSERT INTO movimentacoes (produto_id, tipo, quantidade, data_movimentacao, usuario_id, observacao)
       VALUES ($1, $2, $3,
               -- data de hoje (ou sem data) → horário exato do servidor; data retroativa → como informada
               CASE WHEN $4::timestamp IS NULL OR $4::timestamp::date = CURRENT_DATE THEN CURRENT_TIMESTAMP ELSE $4::timestamp END,
               $5, $6)
       RETURNING id`,
      [dados.produtoId, dados.tipo, dados.quantidade, dados.data, usuarioId, dados.observacao],
    );
    const movimentacao = await buscarPorId(inseridas[0].id, cliente);

    const { rows: depois } = await cliente.query(
      `SELECT p.quantidade, p.estoque_minimo,
              EXISTS (SELECT 1 FROM alertas_reposicao a WHERE a.produto_id = p.id AND a.status = 'ABERTO') AS alerta_aberto
         FROM produtos p WHERE p.id = $1`,
      [dados.produtoId],
    );
    const saldo = depois[0];
    return {
      ...movimentacao,
      saldoAnterior: produto.quantidade,
      saldoAtual: saldo.quantidade,
      situacao: formato.situacao(saldo.quantidade, saldo.estoque_minimo),
      alertaAberto: saldo.alerta_aberto,
    };
  });
}
