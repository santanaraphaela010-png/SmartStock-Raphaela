import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { api, entrar, pool } from "./ajuda.js";

after(() => pool.end());

describe("Categorias", () => {
  let id;

  test("lista com total de produtos ativos", async () => {
    const r = await api().get("/api/categorias").set(await entrar("OPERADOR"));
    assert.equal(r.status, 200);
    assert.ok(r.body.length >= 6);
    assert.ok(r.body.find((c) => c.nome === "Monitores").totalProdutos >= 2);
  });

  test("cria, impede nome duplicado (sem diferenciar maiúsculas) e atualiza", async () => {
    const h = await entrar("GESTOR");
    const r = await api().post("/api/categorias").set(h).send({ nome: "  Impressoras  ", descricao: "Impressoras e suprimentos" });
    assert.equal(r.status, 201);
    assert.equal(r.body.nome, "Impressoras");
    id = r.body.id;
    const dup = await api().post("/api/categorias").set(h).send({ nome: "IMPRESSORAS" });
    assert.equal(dup.status, 409);
    assert.equal(dup.body.erro, "CATEGORIA_DUPLICADA");
    const upd = await api().put(`/api/categorias/${id}`).set(h).send({ nome: "Impressoras e Scanners" });
    assert.equal(upd.status, 200);
    assert.equal(upd.body.nome, "Impressoras e Scanners");
  });

  test("operador não gerencia categorias → 403", async () => {
    const r = await api().post("/api/categorias").set(await entrar("OPERADOR")).send({ nome: "Nova" });
    assert.equal(r.status, 403);
  });

  test("categoria com produtos não pode ser excluída → 409 CATEGORIA_EM_USO", async () => {
    const r = await api().delete("/api/categorias/1").set(await entrar("GESTOR"));
    assert.equal(r.status, 409);
    assert.equal(r.body.erro, "CATEGORIA_EM_USO");
  });

  test("categoria sem produtos é excluída → 204", async () => {
    const h = await entrar("GESTOR");
    assert.equal((await api().delete(`/api/categorias/${id}`).set(h)).status, 204);
    assert.equal((await api().get(`/api/categorias/${id}`).set(h)).status, 404);
  });
});
