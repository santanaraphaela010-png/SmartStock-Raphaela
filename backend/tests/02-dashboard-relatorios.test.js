// Roda logo após o reset do banco: confere os números com os dados de exemplo (database/seed.sql),
// os mesmos que o front-end mostrava no modo demonstração (README: 12 produtos, 318 itens, R$ 66.514,00...).
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { api, entrar, pool } from "./ajuda.js";

after(() => pool.end());

describe("Dashboard", () => {
  test("indicadores batem com os dados de exemplo (referência 26/11/2026)", async () => {
    const r = await api().get("/api/dashboard/indicadores?referencia=2026-11-26").set(await entrar("OPERADOR"));
    assert.equal(r.status, 200);
    assert.equal(r.body.totalProdutos, 12);
    assert.equal(r.body.totalItens, 318);
    assert.equal(r.body.valorTotal, 66514);
    assert.equal(r.body.paraRepor, 4);
    assert.equal(r.body.movimentacoesMes, 42);
    assert.equal(r.body.mesReferencia, "2026-11");
  });

  test("resumo traz gráfico, valor por categoria, estoque baixo e últimas movimentações", async () => {
    const r = await api().get("/api/dashboard?referencia=2026-11-26&meses=6&limite=5").set(await entrar("OPERADOR"));
    assert.equal(r.status, 200);
    assert.equal(r.body.movimentacoesMensais.length, 6);
    assert.deepEqual(r.body.movimentacoesMensais.at(-1), { mes: "2026-11", entradas: 176, saidas: 236, saldo: -60 });
    assert.equal(r.body.valorPorCategoria.length, 6);
    assert.equal(r.body.ultimasMovimentacoes.length, 5);
    // do mais crítico (sem estoque) para o menos crítico
    assert.deepEqual(r.body.estoqueBaixo.map((p) => p.sku), ["CAB-002", "PER-002", "ARM-001", "MON-002"]);
    const ssd = r.body.estoqueBaixo.find((p) => p.sku === "ARM-001");
    assert.equal(ssd.sugestaoCompra, 16); // 2 × 10 − 4 (RN07)
  });

  test("parâmetro inválido → 400", async () => {
    const r = await api().get("/api/dashboard?meses=99").set(await entrar("OPERADOR"));
    assert.equal(r.status, 400);
    assert.ok(r.body.detalhes.meses);
  });
});

describe("Relatórios", () => {
  test("operador não acessa relatórios → 403", async () => {
    const r = await api().get("/api/relatorios/posicao-estoque").set(await entrar("OPERADOR"));
    assert.equal(r.status, 403);
    assert.equal(r.body.erro, "SEM_PERMISSAO");
  });

  test("posição de estoque com totais", async () => {
    const r = await api().get("/api/relatorios/posicao-estoque").set(await entrar("GESTOR"));
    assert.equal(r.status, 200);
    assert.equal(r.body.totais.produtos, 12);
    assert.equal(r.body.totais.valor, 66514);
  });

  test("movimentações por período", async () => {
    const r = await api().get("/api/relatorios/movimentacoes?inicio=2026-11-01&fim=2026-11-30").set(await entrar("GESTOR"));
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.totais, { movimentacoes: 42, entradas: 176, saidas: 236, saldo: -60 });
    assert.ok(r.body.porProduto.length > 0);
  });

  test("reposição com multiplicador configurável", async () => {
    const r = await api().get("/api/relatorios/reposicao?multiplicador=3").set(await entrar("ADMIN"));
    assert.equal(r.status, 200);
    assert.equal(r.body.totais.produtos, 4);
    assert.equal(r.body.produtos.find((p) => p.sku === "ARM-001").sugestaoCompra, 26); // 3 × 10 − 4
  });

  test("valor por categoria soma o valor total do estoque", async () => {
    const r = await api().get("/api/relatorios/valor-por-categoria").set(await entrar("GESTOR"));
    assert.equal(r.status, 200);
    assert.equal(r.body.totais.valor, 66514);
    assert.equal(Math.round(r.body.categorias.reduce((s, c) => s + c.percentual, 0)), 100);
  });
});
