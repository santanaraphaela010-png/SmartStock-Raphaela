import { query } from "../config/db.js";

/**
 * Executa a consulta com ou sem paginação.
 * Sem paginação → todos os registros. Com paginação → LIMIT/OFFSET + total (vai para os cabeçalhos X-Total-*).
 */
export async function paginar({ sql, sqlTotal, valores, paginacao, mapear }) {
  if (!paginacao) {
    const { rows } = await query(sql, valores);
    return { dados: rows.map(mapear), total: rows.length };
  }
  const n = valores.length;
  const [lista, contagem] = await Promise.all([
    query(`${sql} LIMIT $${n + 1} OFFSET $${n + 2}`, [...valores, paginacao.limite, paginacao.offset]),
    query(sqlTotal, valores),
  ]);
  return { dados: lista.rows.map(mapear), total: contagem.rows[0].total, paginacao };
}
