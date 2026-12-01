import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { api, entrar, pool } from "./ajuda.js";

after(() => pool.end());

describe("Usuários", () => {
  let id;

  test("todos listam usuários (nomes no histórico), sem expor senha", async () => {
    const r = await api().get("/api/usuarios").set(await entrar("OPERADOR"));
    assert.equal(r.status, 200);
    assert.ok(r.body.length >= 3);
    assert.ok(r.body.every((u) => !("senha_hash" in u) && !("senha" in u)));
  });

  test("só o administrador cria usuários", async () => {
    const dados = { nome: "Ana Souza", email: "Ana.Souza@smartstock.com", senha: "Senha2026", perfil: "OPERADOR" };
    assert.equal((await api().post("/api/usuarios").set(await entrar("GESTOR")).send(dados)).status, 403);
    const r = await api().post("/api/usuarios").set(await entrar("ADMIN")).send(dados);
    assert.equal(r.status, 201);
    assert.equal(r.body.email, "ana.souza@smartstock.com");
    id = r.body.id;
    const dup = await api().post("/api/usuarios").set(await entrar("ADMIN")).send(dados);
    assert.equal(dup.status, 409);
    assert.equal(dup.body.erro, "EMAIL_DUPLICADO");
  });

  test("senha fraca → 400", async () => {
    const r = await api().post("/api/usuarios").set(await entrar("ADMIN")).send({ nome: "Teste", email: "t@t.com", senha: "123" });
    assert.equal(r.status, 400);
    assert.ok(r.body.detalhes.senha);
  });

  test("novo usuário faz login; ao ser desativado perde o acesso na hora", async () => {
    const login = await api().post("/api/auth/login").send({ email: "ana.souza@smartstock.com", senha: "Senha2026" });
    assert.equal(login.status, 200);
    const token = { Authorization: `Bearer ${login.body.token}` };
    assert.equal((await api().get("/api/produtos").set(token)).status, 200);

    const r = await api().put(`/api/usuarios/${id}`).set(await entrar("ADMIN")).send({ nome: "Ana Souza", email: "ana.souza@smartstock.com", perfil: "OPERADOR", ativo: false });
    assert.equal(r.status, 200);
    assert.equal(r.body.ativo, false);
    assert.equal((await api().get("/api/produtos").set(token)).status, 401);
    assert.equal((await api().post("/api/auth/login").send({ email: "ana.souza@smartstock.com", senha: "Senha2026" })).status, 401);
  });

  test("administrador não pode se desativar nem se rebaixar → 422", async () => {
    const h = await entrar("ADMIN");
    const eu = (await api().get("/api/auth/me").set(h)).body;
    const r = await api().put(`/api/usuarios/${eu.id}`).set(h).send({ nome: eu.nome, email: eu.email, perfil: "OPERADOR" });
    assert.equal(r.status, 422);
  });
});
