import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { api, entrar, EMAILS, pool, SENHA } from "./ajuda.js";

after(() => pool.end());

describe("Autenticação", () => {
  test("login válido devolve token JWT e o usuário sem a senha", async () => {
    const r = await api().post("/api/auth/login").send({ email: EMAILS.GESTOR.toUpperCase(), senha: SENHA });
    assert.equal(r.status, 200);
    assert.ok(r.body.token);
    assert.equal(r.body.usuario.perfil, "GESTOR");
    assert.equal(r.body.usuario.senha_hash, undefined);
  });

  test("senha errada → 401 CREDENCIAIS_INVALIDAS", async () => {
    const r = await api().post("/api/auth/login").send({ email: EMAILS.GESTOR, senha: "errada123" });
    assert.equal(r.status, 401);
    assert.equal(r.body.erro, "CREDENCIAIS_INVALIDAS");
  });

  test("e-mail inválido → 400 com detalhes por campo", async () => {
    const r = await api().post("/api/auth/login").send({ email: "abc", senha: "" });
    assert.equal(r.status, 400);
    assert.ok(r.body.detalhes.email);
    assert.ok(r.body.detalhes.senha);
  });

  test("rota protegida sem token → 401", async () => {
    const r = await api().get("/api/produtos");
    assert.equal(r.status, 401);
    assert.equal(r.body.erro, "NAO_AUTENTICADO");
  });

  test("token expirado → 401 com mensagem de sessão expirada", async () => {
    const token = jwt.sign({ sub: "1", perfil: "ADMIN" }, process.env.JWT_SEGREDO, { expiresIn: -10 });
    const r = await api().get("/api/produtos").set("Authorization", `Bearer ${token}`);
    assert.equal(r.status, 401);
    assert.match(r.body.mensagem, /expirou/);
  });

  test("GET /auth/me devolve o usuário logado", async () => {
    const r = await api().get("/api/auth/me").set(await entrar("OPERADOR"));
    assert.equal(r.status, 200);
    assert.equal(r.body.email, EMAILS.OPERADOR);
  });

  test("chave de API inválida → 401; válida lê os alertas", async () => {
    assert.equal((await api().get("/api/alertas").set("X-API-Key", "errada")).status, 401);
    const r = await api().get("/api/alertas?status=ABERTO").set("X-API-Key", "chave-de-teste");
    assert.equal(r.status, 200);
    assert.ok(r.body.every((a) => a.status === "ABERTO"));
  });

  test("chave de API não pode cadastrar produtos (só leitura) → 403", async () => {
    const r = await api().post("/api/produtos").set("X-API-Key", "chave-de-teste").send({});
    assert.equal(r.status, 403);
  });
});
