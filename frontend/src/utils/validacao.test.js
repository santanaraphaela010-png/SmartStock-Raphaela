import { describe, expect, it } from "vitest";
import { emailValido, validarCategoria, validarMovimentacao, validarProduto } from "./validacao";
import { brParaISO, comSinal, lerPreco, mascaraData, moeda } from "./formatadores";
import { produtosIniciais, categoriasIniciais } from "../data/seed";

const produtoValido = { nome: "Mousepad Gamer XL", sku: "ACE-002", categoriaId: "6", preco: "79,90", estoqueMinimo: "5", quantidadeInicial: "30" };

describe("RN08 — validação do produto", () => {
  it("aceita um produto válido", () => {
    expect(validarProduto(produtoValido, produtosIniciais)).toEqual({});
  });
  it("aponta campos obrigatórios", () => {
    const erros = validarProduto({ nome: "Mo", sku: "", categoriaId: "", preco: "abc", estoqueMinimo: "-1", quantidadeInicial: "" }, produtosIniciais);
    expect(Object.keys(erros).sort()).toEqual(["categoriaId", "estoqueMinimo", "nome", "preco", "quantidadeInicial", "sku"]);
  });
  it("bloqueia SKU duplicado, exceto o do próprio produto na edição", () => {
    expect(validarProduto({ ...produtoValido, sku: "per-001" }, produtosIniciais).sku).toMatch(/Já existe/);
    expect(validarProduto({ ...produtoValido, sku: "PER-001" }, produtosIniciais, 1).sku).toBeUndefined();
  });
});

describe("RN02/RN09 — validação da movimentação", () => {
  const ssd = produtosIniciais.find((p) => p.sku === "ARM-001"); // 4 unidades
  it("bloqueia saída maior que o saldo", () => {
    expect(validarMovimentacao({ tipo: "SAIDA", quantidade: "6", data: "26/11/2026" }, ssd, "2026-11-26").quantidade).toMatch(/Estoque insuficiente/);
    expect(validarMovimentacao({ tipo: "SAIDA", quantidade: "4", data: "26/11/2026" }, ssd, "2026-11-26")).toEqual({});
  });
  it("bloqueia data futura, data inexistente e quantidade inválida", () => {
    expect(validarMovimentacao({ tipo: "ENTRADA", quantidade: "1", data: "01/12/2026" }, ssd, "2026-11-26").data).toMatch(/futura/);
    expect(validarMovimentacao({ tipo: "ENTRADA", quantidade: "1", data: "31/02/2026" }, ssd, "2026-11-26").data).toMatch(/válida/);
    expect(validarMovimentacao({ tipo: "ENTRADA", quantidade: "0", data: "26/11/2026" }, ssd, "2026-11-26").quantidade).toBeDefined();
    expect(validarMovimentacao({ tipo: "ENTRADA", quantidade: "1.5", data: "26/11/2026" }, ssd, "2026-11-26").quantidade).toBeDefined();
  });
});

describe("outras validações e formatação", () => {
  it("categoria", () => {
    expect(validarCategoria("Periféricos", categoriasIniciais)).toMatch(/Já existe/);
    expect(validarCategoria("Impressoras", categoriasIniciais)).toBe("");
  });
  it("e-mail", () => {
    expect(emailValido("santanaraphaela010@gmail.com")).toBe(true);
    expect(emailValido("eduardo@")).toBe(false);
  });
  it("preço em formato brasileiro", () => {
    expect(lerPreco("189,90")).toBe(189.9);
    expect(lerPreco("1.599,00")).toBe(1599);
    expect(lerPreco("189.90")).toBe(189.9);
    expect(lerPreco("")).toBeNaN();
    expect(moeda(66514).replace(/\s/g, " ")).toBe("R$ 66.514,00");
  });
  it("números com sinal", () => {
    expect(comSinal(70)).toBe("+70");
    expect(comSinal(-26)).toBe("−26");
    expect(comSinal(0)).toBe("0");
  });
  it("datas dd/mm/aaaa", () => {
    expect(mascaraData("26112026")).toBe("26/11/2026");
    expect(brParaISO("26/11/2026")).toBe("2026-11-26");
    expect(brParaISO("31/02/2026")).toBeNull();
  });
});
