// Garante que TODAS as rotas da API estão documentadas no Swagger.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { api, pool } from "./ajuda.js";
import rotas from "../src/rotas/index.js";
import { especificacao } from "../src/docs/openapi.js";

after(() => pool.end());

describe("Documentação Swagger", () => {
  test("toda rota do Express está na especificação OpenAPI", () => {
    const faltando = [];
    for (const camada of rotas.stack) {
      if (!camada.route) continue;
      const caminho = `/api${camada.route.path}`.replace(/:(\w+)/g, "{$1}");
      for (const metodo of Object.keys(camada.route.methods)) {
        if (!especificacao.paths[caminho]?.[metodo]) faltando.push(`${metodo.toUpperCase()} ${caminho}`);
      }
    }
    assert.deepEqual(faltando, []);
  });

  test("toda rota documentada existe no Express", () => {
    const existentes = new Set(
      rotas.stack.filter((c) => c.route).flatMap((c) => Object.keys(c.route.methods).map((m) => `${m} /api${c.route.path}`.replace(/:(\w+)/g, "{$1}"))),
    );
    for (const [caminho, operacoes] of Object.entries(especificacao.paths))
      for (const metodo of Object.keys(operacoes).filter((m) => m !== "parameters")) assert.ok(existentes.has(`${metodo} ${caminho}`), `${metodo} ${caminho}`);
  });

  test("Swagger UI e JSON são servidos", async () => {
    const ui = await api().get("/api-docs/");
    assert.equal(ui.status, 200);
    assert.match(ui.text, /swagger/i);
    const spec = await api().get("/api-docs.json");
    assert.equal(spec.body.info.title, "SmartStock API");
  });

  test("rota inexistente → 404 no formato padrão; saúde → 200", async () => {
    assert.equal((await api().get("/nao-existe")).body.erro, "ROTA_NAO_ENCONTRADA");
    assert.equal((await api().get("/api/saude")).body.status, "ok");
  });
});
