import "./configurar.js";
import request from "supertest";
import { criarApp } from "../src/app.js";
import { pool } from "../src/config/db.js";

export const app = criarApp();
export const api = () => request(app);
export { pool };

export const SENHA = "SmartStock@2026";
export const EMAILS = {
  ADMIN: "santanaraphaela010@gmail.com",
  GESTOR: "carlos.lima@smartstock.com",
  OPERADOR: "beatriz.rocha@smartstock.com",
};

const cache = {};
/** Faz login e devolve o cabeçalho Authorization pronto. */
export async function entrar(perfil) {
  if (!cache[perfil]) {
    const r = await api().post("/api/auth/login").send({ email: EMAILS[perfil], senha: SENHA });
    if (r.status !== 200) throw new Error(`Login de ${perfil} falhou: ${JSON.stringify(r.body)}`);
    cache[perfil] = { Authorization: `Bearer ${r.body.token}` };
  }
  return cache[perfil];
}
