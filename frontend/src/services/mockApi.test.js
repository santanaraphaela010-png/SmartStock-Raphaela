import { beforeEach, describe, expect, it } from "vitest";
import { mockApi, SENHA_DEMO, _reiniciarParaTestes } from "./mockApi";

beforeEach(() => _reiniciarParaTestes());

describe("API de demonstração (mesmas regras do banco)", () => {
  it("login só aceita usuário cadastrado com a senha correta", async () => {
    const { usuario } = await mockApi.auth.login("santanaraphaela010@gmail.com", SENHA_DEMO);
    expect(usuario).toMatchObject({ nome: "Raphaela Santana", perfil: "ADMIN" });
    await expect(mockApi.auth.login("santanaraphaela010@gmail.com", "errada")).rejects.toMatchObject({ status: 401 });
  });

  it("RN02: saída maior que o saldo retorna 422 e não altera o estoque", async () => {
    await expect(mockApi.movimentacoes.criar({ produtoId: 7, tipo: "SAIDA", quantidade: 5 }, 3)).rejects.toMatchObject({ status: 422, codigo: "ESTOQUE_INSUFICIENTE" });
    const ssd = (await mockApi.produtos.listar()).find((p) => p.id === 7);
    expect(ssd.quantidade).toBe(4);
  });

  it("RN01: entrada e saída atualizam o saldo", async () => {
    const entrada = await mockApi.movimentacoes.criar({ produtoId: 7, tipo: "ENTRADA", quantidade: 30 }, 2);
    expect(entrada.saldoAtual).toBe(34);
    const saida = await mockApi.movimentacoes.criar({ produtoId: 7, tipo: "SAIDA", quantidade: 4 }, 3);
    expect(saida.saldoAtual).toBe(30);
  });

  it("RN10: quantidade inicial vira entrada 'Estoque inicial'", async () => {
    const novo = await mockApi.produtos.criar({ nome: "Mousepad", sku: "ace-002", categoriaId: 6, preco: 79.9, estoqueMinimo: 5, quantidadeInicial: 30 }, 1);
    expect(novo.sku).toBe("ACE-002");
    const movs = await mockApi.movimentacoes.listar();
    expect(movs.at(-1)).toMatchObject({ produtoId: novo.id, tipo: "ENTRADA", quantidade: 30, observacao: "Estoque inicial" });
    expect((await mockApi.produtos.listar()).find((p) => p.id === novo.id).quantidade).toBe(30);
  });

  it("bloqueia SKU duplicado (409)", async () => {
    await expect(mockApi.produtos.criar({ nome: "X", sku: "PER-001", categoriaId: 1, preco: 1, estoqueMinimo: 0, quantidadeInicial: 0 }, 1)).rejects.toMatchObject({ status: 409 });
  });

  it("RN06: produto com histórico é inativado; sem histórico é excluído", async () => {
    expect(await mockApi.produtos.excluir(10)).toEqual({ inativado: true });
    expect((await mockApi.produtos.listar()).some((p) => p.id === 10)).toBe(false);
    await expect(mockApi.movimentacoes.criar({ produtoId: 10, tipo: "ENTRADA", quantidade: 1 }, 1)).rejects.toMatchObject({ codigo: "PRODUTO_INATIVO" });

    const novo = await mockApi.produtos.criar({ nome: "Sem histórico", sku: "TST-1", categoriaId: 1, preco: 1, estoqueMinimo: 0, quantidadeInicial: 0 }, 1);
    expect(await mockApi.produtos.excluir(novo.id)).toEqual({ inativado: false });
  });

  it("RN01: editar o produto não altera a quantidade", async () => {
    const editado = await mockApi.produtos.atualizar(1, { nome: "Teclado K120", sku: "PER-001", categoriaId: 1, preco: 199.9, estoqueMinimo: 15, quantidade: 999 });
    expect(editado.quantidade).toBe(42);
    expect(editado.preco).toBe(199.9);
  });
});

describe("Dashboard da demonstração (mesmo formato de GET /api/dashboard)", () => {
  it("resumo com indicadores, série mensal 'aaaa-mm', estoque baixo e últimas movimentações", async () => {
    const r = await mockApi.dashboard.resumo();
    expect(r.indicadores).toMatchObject({ totalProdutos: 12, totalItens: 318, paraRepor: 4, movimentacoesMes: 42 });
    expect(r.movimentacoesMensais.at(-1)).toEqual({ mes: "2026-11", entradas: 176, saidas: 236, saldo: -60 });
    expect(r.estoqueBaixo.map((p) => p.sku)).toEqual(["CAB-002", "PER-002", "ARM-001", "MON-002"]);
    expect(r.estoqueBaixo.find((p) => p.sku === "ARM-001").sugestaoCompra).toBe(16);
    expect(r.ultimasMovimentacoes).toHaveLength(6);
  });
});
