import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { api, entrar, pool } from "./ajuda.js";

after(() => pool.end());

const saldo = async (h, id) => (await api().get(`/api/produtos/${id}`).set(h)).body.quantidade;
const alertaAberto = async (h, produtoId) =>
  (await api().get("/api/alertas?status=ABERTO").set(h)).body.some((a) => a.produtoId === produtoId);

describe("Movimentações", () => {
  test("histórico com filtros por tipo, produto e período", async () => {
    const h = await entrar("OPERADOR");
    const todas = await api().get("/api/movimentacoes").set(h);
    assert.ok(todas.body.length >= 239);
    assert.ok(todas.body[0].data >= todas.body.at(-1).data, "mais recentes primeiro");
    const saidas = await api().get("/api/movimentacoes?tipo=SAIDA&produto=7&inicio=2026-11-01&fim=2026-11-30").set(h);
    assert.ok(saidas.body.length > 0);
    assert.ok(saidas.body.every((m) => m.tipo === "SAIDA" && m.produtoId === 7 && m.data.startsWith("2026-11")));
    assert.ok(saidas.body[0].produto && saidas.body[0].usuario);
  });

  test("período invertido → 400", async () => {
    const r = await api().get("/api/movimentacoes?inicio=2026-11-30&fim=2026-11-01").set(await entrar("OPERADOR"));
    assert.equal(r.status, 400);
  });

  test("entrada soma ao saldo e saída subtrai (RN01); registra quem fez", async () => {
    const h = await entrar("OPERADOR");
    const antes = await saldo(h, 1);
    const entrada = await api().post("/api/movimentacoes").set(h).send({ produtoId: 1, tipo: "ENTRADA", quantidade: 10, observacao: "Compra" });
    assert.equal(entrada.status, 201);
    assert.equal(entrada.body.saldoAnterior, antes);
    assert.equal(entrada.body.saldoAtual, antes + 10);
    assert.equal(entrada.body.usuario, "Beatriz Rocha");
    const saida = await api().post("/api/movimentacoes").set(h).send({ produtoId: 1, tipo: "saida", quantidade: 4 });
    assert.equal(saida.status, 201);
    assert.equal(await saldo(h, 1), antes + 6);
  });

  test("saída maior que o saldo → 422 ESTOQUE_INSUFICIENTE e o saldo não muda (RN02)", async () => {
    const h = await entrar("OPERADOR");
    const antes = await saldo(h, 7);
    const r = await api().post("/api/movimentacoes").set(h).send({ produtoId: 7, tipo: "SAIDA", quantidade: antes + 1 });
    assert.equal(r.status, 422);
    assert.equal(r.body.erro, "ESTOQUE_INSUFICIENTE");
    assert.equal(r.body.mensagem, `Estoque insuficiente. Saldo disponível: ${antes} un.`);
    assert.equal(await saldo(h, 7), antes);
  });

  test("validações (RN09): quantidade inteira > 0, tipo válido e data não futura", async () => {
    const h = await entrar("OPERADOR");
    const r = await api().post("/api/movimentacoes").set(h).send({ produtoId: 1, tipo: "TROCA", quantidade: 0 });
    assert.equal(r.status, 400);
    assert.ok(r.body.detalhes.tipo && r.body.detalhes.quantidade);
    const futura = await api().post("/api/movimentacoes").set(h).send({ produtoId: 1, tipo: "ENTRADA", quantidade: 1, data: "2999-01-01" });
    assert.equal(futura.status, 400);
    assert.match(futura.body.mensagem, /futura/);
    const invalida = await api().post("/api/movimentacoes").set(h).send({ produtoId: 1, tipo: "ENTRADA", quantidade: 1, data: "2026-02-30" });
    assert.equal(invalida.status, 400);
  });

  test("aceita data retroativa no formato do front-end (aaaa-mm-ddThh:mm)", async () => {
    const h = await entrar("OPERADOR");
    const r = await api().post("/api/movimentacoes").set(h).send({ produtoId: 9, tipo: "ENTRADA", quantidade: 2, data: "2026-11-20T09:15" });
    assert.equal(r.status, 201);
    assert.equal(r.body.data, "2026-11-20T09:15");
  });

  test("movimentação com a data de hoje usa o horário exato (ordem correta no histórico)", async () => {
    const h = await entrar("OPERADOR");
    const hoje = (await api().get("/api/dashboard/indicadores").set(h)).body.mesReferencia; // aaaa-mm
    const primeira = await api().post("/api/movimentacoes").set(h).send({ produtoId: 9, tipo: "ENTRADA", quantidade: 1 });
    const { rows } = await pool.query("SELECT to_char(CURRENT_DATE, 'YYYY-MM-DD') AS d");
    const segunda = await api().post("/api/movimentacoes").set(h).send({ produtoId: 9, tipo: "SAIDA", quantidade: 1, data: `${rows[0].d}T00:00` });
    assert.ok(segunda.body.data.startsWith(hoje));
    const [maisRecente] = (await api().get("/api/movimentacoes?produto=9&limite=1&pagina=1").set(h)).body;
    assert.equal(maisRecente.id, segunda.body.id);
    assert.ok(segunda.body.data >= primeira.body.data);
  });

  test("produto inexistente → 404", async () => {
    const r = await api().post("/api/movimentacoes").set(await entrar("OPERADOR")).send({ produtoId: 9999, tipo: "ENTRADA", quantidade: 1 });
    assert.equal(r.status, 404);
  });

  test("saída até o mínimo abre alerta; entrada acima do mínimo resolve (RN04)", async () => {
    const h = await entrar("GESTOR");
    // Headset (id 3): mínimo 10
    const atual = await saldo(h, 3);
    const produto = (await api().get("/api/produtos/3").set(h)).body;
    if (atual > produto.estoqueMinimo) {
      const r = await api().post("/api/movimentacoes").set(h).send({ produtoId: 3, tipo: "SAIDA", quantidade: atual - produto.estoqueMinimo });
      assert.equal(r.body.situacao, "ESTOQUE_BAIXO");
      assert.equal(r.body.alertaAberto, true);
    }
    assert.equal(await alertaAberto(h, 3), true);
    const entrada = await api().post("/api/movimentacoes").set(h).send({ produtoId: 3, tipo: "ENTRADA", quantidade: 30 });
    assert.equal(entrada.body.situacao, "NORMAL");
    assert.equal(entrada.body.alertaAberto, false);
    assert.equal(await alertaAberto(h, 3), false);
  });

  test("N8N marca alerta como notificado com a chave de API", async () => {
    const chave = { "X-API-Key": "chave-de-teste" };
    const [alerta] = (await api().get("/api/alertas?status=ABERTO&notificado=false").set(chave)).body;
    const r = await api().patch(`/api/alertas/${alerta.id}/notificado`).set(chave);
    assert.equal(r.status, 200);
    assert.equal(r.body.notificado, true);
    assert.equal((await api().patch("/api/alertas/99999/notificado").set(chave)).status, 404);
  });

  test("movimentações simultâneas não deixam o estoque negativo", async () => {
    const h = await entrar("GESTOR");
    const disponivel = await saldo(h, 12);
    // 5 saídas ao mesmo tempo, cada uma de metade do saldo: no máximo 2 podem passar
    const metade = Math.ceil(disponivel / 2);
    const respostas = await Promise.all(
      Array.from({ length: 5 }, () => api().post("/api/movimentacoes").set(h).send({ produtoId: 12, tipo: "SAIDA", quantidade: metade })),
    );
    const aceitas = respostas.filter((r) => r.status === 201).length;
    assert.ok(aceitas <= 2);
    assert.ok(respostas.every((r) => [201, 422].includes(r.status)));
    assert.equal(await saldo(h, 12), disponivel - aceitas * metade);
    assert.ok((await saldo(h, 12)) >= 0);
  });
});
