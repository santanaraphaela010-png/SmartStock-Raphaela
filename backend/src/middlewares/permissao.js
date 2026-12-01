// RN12 — permissões por perfil (mesma matriz de frontend/src/utils/permissoes.js).
import { ApiError } from "../utils/ApiError.js";

export const PERFIS = {
  TODOS: ["ADMIN", "GESTOR", "OPERADOR"],
  LEITURA: ["ADMIN", "GESTOR", "OPERADOR", "INTEGRACAO"], // integrações só leem
  GESTAO: ["ADMIN", "GESTOR"],
  RELATORIOS: ["ADMIN", "GESTOR", "INTEGRACAO"],
  ADMIN: ["ADMIN"],
};

/** Uso: router.post("/", permitir(PERFIS.GESTAO), controller.criar) */
export const permitir = (perfis) => (req, _res, next) => {
  if (!perfis.includes(req.usuario?.perfil))
    throw new ApiError(403, "SEM_PERMISSAO", "Seu perfil não tem permissão para esta ação.");
  next();
};
