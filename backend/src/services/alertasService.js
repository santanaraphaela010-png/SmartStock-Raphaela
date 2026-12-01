// Alertas de reposição (RN04): criados e resolvidos automaticamente pelo trigger do banco.
// No Dia 9, o N8N lê os alertas abertos e marca como notificado depois de avisar o gestor.
import { query } from "../config/db.js";
import { ApiError } from "../utils/ApiError.js";
import * as formato from "../utils/formatos.js";

const SELECT_ALERTA = `
  SELECT a.id, a.produto_id, p.nome AS produto_nome, p.sku AS produto_sku, a.quantidade_atual,
         a.estoque_minimo, a.status, a.notificado, a.data_criacao, a.data_resolucao
    FROM alertas_reposicao a
    JOIN produtos p ON p.id = a.produto_id`;

export async function listar({ status, notificado } = {}) {
  const condicoes = [];
  const valores = [];
  if (status) {
    valores.push(status);
    condicoes.push(`a.status = $${valores.length}`);
  }
  if (notificado !== undefined) {
    valores.push(notificado);
    condicoes.push(`a.notificado = $${valores.length}`);
  }
  const { rows } = await query(
    `${SELECT_ALERTA} ${condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : ""} ORDER BY a.data_criacao DESC, a.id DESC`,
    valores,
  );
  return rows.map(formato.alerta);
}

export async function marcarNotificado(id) {
  const { rowCount } = await query("UPDATE alertas_reposicao SET notificado = TRUE WHERE id = $1", [id]);
  if (!rowCount) throw ApiError.naoEncontrado("Alerta não encontrado.");
  const { rows } = await query(`${SELECT_ALERTA} WHERE a.id = $1`, [id]);
  return formato.alerta(rows[0]);
}
