// Confere quem está chamando a API:
//  - usuários do front-end: cabeçalho "Authorization: Bearer <token JWT>"
//  - integrações (N8N e agente de IA, Dia 9): cabeçalho "X-API-Key: <chave>"
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { query } from "../config/db.js";
import { config } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const naoAutenticado = (mensagem = "Faça login para acessar este recurso.") => new ApiError(401, "NAO_AUTENTICADO", mensagem);

function chaveConfere(recebida) {
  if (!config.apiKeyIntegracao || !recebida) return false;
  const a = Buffer.from(String(recebida));
  const b = Buffer.from(config.apiKeyIntegracao);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function autenticar(req, _res, next) {
  const chave = req.get("X-API-Key");
  if (chave) {
    if (!chaveConfere(chave)) throw naoAutenticado("Chave de API inválida.");
    req.usuario = { id: null, nome: "Integração", perfil: "INTEGRACAO" };
    return next();
  }

  const [esquema, token] = (req.get("Authorization") || "").split(" ");
  if (esquema !== "Bearer" || !token) throw naoAutenticado();

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSegredo);
  } catch (erro) {
    throw naoAutenticado(erro.name === "TokenExpiredError" ? "Sua sessão expirou. Faça login novamente." : "Token inválido.");
  }

  // Confere no banco se o usuário ainda existe e está ativo (um usuário desativado perde o acesso na hora).
  const { rows } = await query("SELECT id, nome, email, perfil, ativo FROM usuarios WHERE id = $1", [Number(payload.sub)]);
  if (!rows.length || !rows[0].ativo) throw naoAutenticado("Usuário inativo ou removido.");
  req.usuario = rows[0];
  next();
}
