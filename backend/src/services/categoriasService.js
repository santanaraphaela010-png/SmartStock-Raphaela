// Categorias (RF15): uma categoria com produtos não pode ser excluída.
import { query, transacao } from "../config/db.js";
import { ApiError } from "../utils/ApiError.js";
import * as formato from "../utils/formatos.js";

const SELECT_CATEGORIA = `
  SELECT c.id, c.nome, c.descricao, c.data_cadastro,
         (SELECT COUNT(*) FROM produtos p WHERE p.categoria_id = c.id AND p.ativo) AS total_produtos
    FROM categorias c`;

export async function listar() {
  const { rows } = await query(`${SELECT_CATEGORIA} ORDER BY c.nome`);
  return rows.map(formato.categoria);
}

export async function buscarPorId(id, cliente = { query }) {
  const { rows } = await cliente.query(`${SELECT_CATEGORIA} WHERE c.id = $1`, [id]);
  if (!rows.length) throw ApiError.naoEncontrado("Categoria não encontrada.");
  return formato.categoria(rows[0]);
}

async function garantirNomeUnico(cliente, nome, idAtual = 0) {
  const { rowCount } = await cliente.query("SELECT 1 FROM categorias WHERE LOWER(nome) = LOWER($1) AND id <> $2", [nome, idAtual]);
  if (rowCount) throw ApiError.conflito("CATEGORIA_DUPLICADA", "Já existe uma categoria com este nome.");
}

export async function criar(dados) {
  return transacao(async (cliente) => {
    await garantirNomeUnico(cliente, dados.nome);
    const { rows } = await cliente.query("INSERT INTO categorias (nome, descricao) VALUES ($1, $2) RETURNING id", [dados.nome, dados.descricao]);
    return buscarPorId(rows[0].id, cliente);
  });
}

export async function atualizar(id, dados) {
  return transacao(async (cliente) => {
    await buscarPorId(id, cliente);
    await garantirNomeUnico(cliente, dados.nome, id);
    await cliente.query("UPDATE categorias SET nome = $1, descricao = $2 WHERE id = $3", [dados.nome, dados.descricao, id]);
    return buscarPorId(id, cliente);
  });
}

export async function excluir(id) {
  return transacao(async (cliente) => {
    await buscarPorId(id, cliente);
    const { rowCount } = await cliente.query("SELECT 1 FROM produtos WHERE categoria_id = $1 LIMIT 1", [id]);
    if (rowCount) throw ApiError.conflito("CATEGORIA_EM_USO", "A categoria tem produtos vinculados e não pode ser excluída.");
    await cliente.query("DELETE FROM categorias WHERE id = $1", [id]);
  });
}
