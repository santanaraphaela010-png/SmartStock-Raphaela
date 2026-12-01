// Regras de negócio de produtos (RN01, RN05, RN06, RN08, RN10).
import { query, transacao } from "../config/db.js";
import { ApiError } from "../utils/ApiError.js";
import * as formato from "../utils/formatos.js";
import { SITUACOES } from "../validacoes/produtos.js";
import { paginar } from "./paginacao.js";

const SELECT_PRODUTO = `
  SELECT p.id, p.nome, p.sku, p.descricao, p.categoria_id, c.nome AS categoria,
         p.quantidade, p.estoque_minimo, p.preco, p.ativo, p.data_cadastro, p.data_atualizacao
    FROM produtos p
    JOIN categorias c ON c.id = p.categoria_id`;

export async function listar(filtros) {
  const condicoes = [];
  const valores = [];
  const param = (v) => {
    valores.push(v);
    return `$${valores.length}`;
  };

  if (!filtros.incluirInativos) condicoes.push("p.ativo"); // RN05
  if (filtros.busca) {
    const p = param(filtros.busca);
    condicoes.push(`(p.nome ILIKE ${p} OR p.sku ILIKE ${p})`);
  }
  if (filtros.categoria) condicoes.push(`p.categoria_id = ${param(filtros.categoria)}`);
  if (filtros.situacao) condicoes.push(`(${SITUACOES[filtros.situacao]})`);

  const where = condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : "";
  return paginar({
    sql: `${SELECT_PRODUTO} ${where} ORDER BY ${filtros.ordenarPor} ${filtros.ordem}, p.id`,
    sqlTotal: `SELECT COUNT(*) AS total FROM produtos p JOIN categorias c ON c.id = p.categoria_id ${where}`,
    valores,
    paginacao: filtros.paginacao,
    mapear: formato.produto,
  });
}

export async function buscarPorId(id, cliente = { query }) {
  const { rows } = await cliente.query(`${SELECT_PRODUTO} WHERE p.id = $1`, [id]);
  if (!rows.length) throw ApiError.naoEncontrado("Produto não encontrado.");
  return formato.produto(rows[0]);
}

async function garantirCategoria(cliente, categoriaId) {
  const { rowCount } = await cliente.query("SELECT 1 FROM categorias WHERE id = $1", [categoriaId]);
  if (!rowCount) throw ApiError.dadosInvalidos({ categoriaId: "Categoria não encontrada." });
}

export async function criar(dados, usuarioId) {
  return transacao(async (cliente) => {
    await garantirCategoria(cliente, dados.categoriaId);
    const { rows } = await cliente.query(
      `INSERT INTO produtos (nome, sku, descricao, categoria_id, estoque_minimo, preco)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [dados.nome, dados.sku, dados.descricao || null, dados.categoriaId, dados.estoqueMinimo, dados.preco],
    );
    const id = rows[0].id;
    // RN10: a quantidade inicial vira uma entrada "Estoque inicial" (o trigger atualiza o saldo)
    if (dados.quantidadeInicial > 0) {
      await cliente.query(
        `INSERT INTO movimentacoes (produto_id, tipo, quantidade, usuario_id, observacao)
         VALUES ($1, 'ENTRADA', $2, $3, 'Estoque inicial')`,
        [id, dados.quantidadeInicial, usuarioId],
      );
    }
    return buscarPorId(id, cliente);
  });
}

export async function atualizar(id, dados) {
  return transacao(async (cliente) => {
    const atual = await buscarPorId(id, cliente);
    if (!atual.ativo) throw ApiError.regraDeNegocio("PRODUTO_INATIVO", "Produto inativo não pode ser editado.");
    await garantirCategoria(cliente, dados.categoriaId);
    // RN01: a quantidade NÃO é alterada aqui, só por movimentações
    await cliente.query(
      `UPDATE produtos
          SET nome = $1, sku = $2, descricao = $3, categoria_id = $4,
              estoque_minimo = $5, preco = $6, data_atualizacao = CURRENT_TIMESTAMP
        WHERE id = $7`,
      [dados.nome, dados.sku, dados.descricao || null, dados.categoriaId, dados.estoqueMinimo, dados.preco, id],
    );
    return buscarPorId(id, cliente);
  });
}

/** RN06: com histórico → inativa (preserva as movimentações); sem histórico → exclui. */
export async function excluir(id) {
  return transacao(async (cliente) => {
    const { rows } = await cliente.query("SELECT ativo FROM produtos WHERE id = $1 FOR UPDATE", [id]);
    if (!rows.length || !rows[0].ativo) throw ApiError.naoEncontrado("Produto não encontrado.");
    const { rowCount: temHistorico } = await cliente.query("SELECT 1 FROM movimentacoes WHERE produto_id = $1 LIMIT 1", [id]);
    if (temHistorico) {
      await cliente.query("UPDATE produtos SET ativo = FALSE, data_atualizacao = CURRENT_TIMESTAMP WHERE id = $1", [id]);
      return { id, inativado: true, mensagem: "Produto inativado: ele tem movimentações e o histórico foi preservado." };
    }
    await cliente.query("DELETE FROM produtos WHERE id = $1", [id]);
    return { id, inativado: false, mensagem: "Produto excluído definitivamente." };
  });
}
