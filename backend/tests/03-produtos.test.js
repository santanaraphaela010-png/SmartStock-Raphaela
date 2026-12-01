import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { api, entrar, pool } from "./ajuda.js";

after(() => pool.end());

const novo = (extra = {}) => ({ nome: "Mouse Sem Fio M350", sku: "per-900", categoriaId: 1, descricao: "Teste", preco: 89.9, estoqueMinimo: 10, quantidadeInicial: 25, ...extra });

describe("Produtos — consulta", () => {
  test("lista os produtos ativos com categoria e situação", async () => {
    const r = await api().get("/api/produtos").set(await entrar("OPERADOR"));
    assert.equal(r.status, 200);
    assert.equal(r.body.length, 12);
    const ssd = r.body.find((p) => p.sku === "ARM-001");
    assert.equal(ssd.categoria, "Armazenamento");
    assert.equal(ssd.situacao, "ESTOQUE_BAIXO");
  });

  test("pesquisa por nome ou SKU, sem diferenciar maiúsculas", async () => {
    const h = await entrar("OPERADOR");
    assert.deepEqual((await api().get("/api/produtos?busca=MONITOR").set(h)).body.map((p) => p.sku), ["MON-001", "MON-002"]);
    assert.deepEqual((await api().get("/api/produtos?busca=cab-00").set(h)).body.length, 2);
  });

  test("filtros por categoria e situação", async () => {
    const h = await entrar("OPERADOR");
    const r = await api().get("/api/produtos?categoria=1").set(h);
    assert.ok(r.body.every((p) => p.categoriaId === 1));
    const sem = await api().get("/api/produtos?situacao=SEM_ESTOQUE").set(h);
    assert.deepEqual(sem.body.map((p) => p.sku), ["CAB-002"]);
    const repor = await api().get("/api/produtos?situacao=REPOR").set(h);
    assert.equal(repor.body.length, 4);
  });

  test("paginação com cabeçalhos X-Total-*", async () => {
    const r = await api().get("/api/produtos?pagina=3&limite=5&ordenar=preco&ordem=desc").set(await entrar("OPERADOR"));
    assert.equal(r.status, 200);
    assert.equal(r.body.length, 2);
    assert.equal(r.headers["x-total-count"], "12");
    assert.equal(r.headers["x-total-paginas"], "3");
  });

  test("filtro inválido → 400", async () => {
    const r = await api().get("/api/produtos?situacao=QUALQUER&ordenar=senha").set(await entrar("OPERADOR"));
    assert.equal(r.status, 400);
    assert.ok(r.body.detalhes.situacao && r.body.detalhes.ordenar);
  });

  test("detalhe por ID; inexistente → 404; ID inválido → 400", async () => {
    const h = await entrar("OPERADOR");
    assert.equal((await api().get("/api/produtos/7").set(h)).body.sku, "ARM-001");
    assert.equal((await api().get("/api/produtos/9999").set(h)).status, 404);
    assert.equal((await api().get("/api/produtos/abc").set(h)).status, 400);
  });
});

describe("Produtos — cadastro, edição e exclusão", () => {
  let id;

  test("operador não pode cadastrar → 403", async () => {
    const r = await api().post("/api/produtos").set(await entrar("OPERADOR")).send(novo());
    assert.equal(r.status, 403);
  });

  test("cadastra com SKU em maiúsculas e quantidade inicial como entrada (RN10)", async () => {
    const h = await entrar("GESTOR");
    const r = await api().post("/api/produtos").set(h).send(novo());
    assert.equal(r.status, 201);
    assert.equal(r.headers.location, `/api/produtos/${r.body.id}`);
    assert.equal(r.body.sku, "PER-900");
    assert.equal(r.body.quantidade, 25);
    assert.match(r.body.dataCadastro, /^\d{4}-\d{2}-\d{2}$/);
    id = r.body.id;
    const movs = await api().get(`/api/movimentacoes?produto=${id}`).set(h);
    assert.equal(movs.body.length, 1);
    assert.equal(movs.body[0].observacao, "Estoque inicial");
  });

  test("validações do produto (RN08) → 400 com todos os campos", async () => {
    const r = await api().post("/api/produtos").set(await entrar("GESTOR")).send({ nome: "ab", preco: -1, estoqueMinimo: 1.5, quantidadeInicial: -2 });
    assert.equal(r.status, 400);
    assert.deepEqual(Object.keys(r.body.detalhes).sort(), ["categoriaId", "estoqueMinimo", "nome", "preco", "quantidadeInicial", "sku"]);
  });

  test("categoria inexistente → 400", async () => {
    const r = await api().post("/api/produtos").set(await entrar("GESTOR")).send(novo({ sku: "X-1", categoriaId: 999 }));
    assert.equal(r.status, 400);
    assert.ok(r.body.detalhes.categoriaId);
  });

  test("SKU duplicado → 409 SKU_DUPLICADO", async () => {
    const r = await api().post("/api/produtos").set(await entrar("GESTOR")).send(novo({ sku: "Per-900" }));
    assert.equal(r.status, 409);
    assert.equal(r.body.erro, "SKU_DUPLICADO");
  });

  test("atualiza os dados, mas nunca a quantidade (RN01)", async () => {
    const h = await entrar("GESTOR");
    const { quantidadeInicial, ...dados } = novo({ nome: "Mouse Sem Fio M350 Preto", preco: 99.5 });
    const r = await api().put(`/api/produtos/${id}`).set(h).send(dados);
    assert.equal(r.status, 200);
    assert.equal(r.body.nome, "Mouse Sem Fio M350 Preto");
    assert.equal(r.body.preco, 99.5);
    assert.equal(r.body.quantidade, quantidadeInicial);
    const comQuantidade = await api().put(`/api/produtos/${id}`).set(h).send({ ...dados, quantidade: 500 });
    assert.equal(comQuantidade.status, 400);
    assert.ok(comQuantidade.body.detalhes.quantidade);
  });

  test("excluir produto COM histórico → inativa (RN06) e some da listagem", async () => {
    const h = await entrar("GESTOR");
    const r = await api().delete(`/api/produtos/${id}`).set(h);
    assert.equal(r.status, 200);
    assert.equal(r.body.inativado, true);
    const lista = await api().get("/api/produtos?busca=PER-900").set(h);
    assert.equal(lista.body.length, 0);
    const comInativos = await api().get("/api/produtos?busca=PER-900&incluirInativos=true").set(h);
    assert.equal(comInativos.body[0].ativo, false);
    // inativo não pode ser editado nem movimentado (RN05)
    const { quantidadeInicial, ...dados } = novo();
    assert.equal((await api().put(`/api/produtos/${id}`).set(h).send(dados)).status, 422);
    const mov = await api().post("/api/movimentacoes").set(h).send({ produtoId: id, tipo: "ENTRADA", quantidade: 1 });
    assert.equal(mov.status, 422);
    assert.equal(mov.body.erro, "PRODUTO_INATIVO");
    assert.equal((await api().delete(`/api/produtos/${id}`).set(h)).status, 404);
  });

  test("excluir produto SEM histórico → exclui definitivamente", async () => {
    const h = await entrar("ADMIN");
    const criado = await api().post("/api/produtos").set(h).send(novo({ sku: "PER-901", quantidadeInicial: 0 }));
    assert.equal(criado.body.quantidade, 0);
    const r = await api().delete(`/api/produtos/${criado.body.id}`).set(h);
    assert.equal(r.status, 200);
    assert.equal(r.body.inativado, false);
    assert.equal((await api().get(`/api/produtos/${criado.body.id}`).set(h)).status, 404);
  });
});
