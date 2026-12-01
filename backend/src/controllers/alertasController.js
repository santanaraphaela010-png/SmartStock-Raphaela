import * as alertasService from "../services/alertasService.js";
import { lerId, texto, verificar } from "../validacoes/comum.js";

export async function listar(req, res) {
  const erros = {};
  const filtros = {};
  if (req.query.status !== undefined) {
    filtros.status = texto(req.query.status).toUpperCase();
    if (!["ABERTO", "RESOLVIDO"].includes(filtros.status)) erros.status = "O status deve ser ABERTO ou RESOLVIDO.";
  }
  if (req.query.notificado !== undefined) {
    if (!["true", "false"].includes(req.query.notificado)) erros.notificado = "Use true ou false.";
    filtros.notificado = req.query.notificado === "true";
  }
  verificar(erros);
  res.json(await alertasService.listar(filtros));
}

export async function marcarNotificado(req, res) {
  res.json(await alertasService.marcarNotificado(lerId(req.params.id)));
}
