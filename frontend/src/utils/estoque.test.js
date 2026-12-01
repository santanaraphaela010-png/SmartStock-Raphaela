import { describe, expect, it } from "vitest";
import { indicadores, produtosParaRepor, resumoMovimentacoes, serieMensal, situacao, sugestaoCompra, valorPorCategoria, rotularSerie } from "./estoque";
import { categoriasIniciais, DATA_REFERENCIA, movimentacoesIniciais, produtosIniciais } from "../data/seed";

const ref = new Date(DATA_REFERENCIA);

describe("regras de estoque", () => {
  it("RN03: classifica a situação do produto", () => {
    expect(situacao({ quantidade: 0, estoqueMinimo: 25 }).chave).toBe("SEM");
    expect(situacao({ quantidade: 5, estoqueMinimo: 5 }).chave).toBe("BAIXO"); // igual ao mínimo
    expect(situacao({ quantidade: 4, estoqueMinimo: 10 }).chave).toBe("BAIXO");
    expect(situacao({ quantidade: 42, estoqueMinimo: 15 }).chave).toBe("NORMAL");
  });

  it("RN07: sugestão de compra = 2 × mínimo − quantidade, nunca negativa", () => {
    expect(sugestaoCompra({ quantidade: 0, estoqueMinimo: 25 })).toBe(50);
    expect(sugestaoCompra({ quantidade: 8, estoqueMinimo: 20 })).toBe(32);
    expect(sugestaoCompra({ quantidade: 100, estoqueMinimo: 20 })).toBe(0);
  });

  it("indicadores do dashboard batem com o banco (database/seed.sql)", () => {
    const k = indicadores(produtosIniciais, movimentacoesIniciais, ref);
    expect(k).toMatchObject({ totalProdutos: 12, totalItens: 318, paraRepor: 4, movimentacoesMes: 42, entradasMes: 6, saidasMes: 36 });
    expect(k.valorTotal).toBeCloseTo(66514, 2);
  });

  it("lista os produtos para repor do mais crítico ao menos crítico", () => {
    expect(produtosParaRepor(produtosIniciais).map((p) => p.sku)).toEqual(["CAB-002", "PER-002", "ARM-001", "MON-002"]);
  });

  it("ignora produtos inativos", () => {
    const lista = produtosIniciais.map((p) => (p.sku === "CAB-002" ? { ...p, ativo: false } : p));
    expect(produtosParaRepor(lista)).toHaveLength(3);
    expect(indicadores(lista, [], ref).totalProdutos).toBe(11);
  });

  it("série mensal tem 6 meses e os mesmos totais da view vw_movimentacoes_mensais", () => {
    const serie = serieMensal(movimentacoesIniciais, ref, 6);
    expect(serie.map((s) => s.mes)).toEqual(["jun", "jul", "ago", "set", "out", "nov"]);
    expect(serie[0]).toMatchObject({ entradas: 816, saidas: 254 });
    expect(serie[5]).toMatchObject({ entradas: 176, saidas: 236 });
  });

  it("valor por categoria soma o valor total do estoque", () => {
    const dados = valorPorCategoria(produtosIniciais, categoriasIniciais);
    expect(dados[0].nome).toBe("Monitores");
    expect(dados.reduce((s, c) => s + c.valor, 0)).toBeCloseTo(66514, 2);
  });

  it("resumo das movimentações de novembro", () => {
    const r = resumoMovimentacoes(movimentacoesIniciais, "2026-11-01", "2026-11-26");
    expect(r).toMatchObject({ total: 42, entradas: 176, saidas: 236, saldo: -60 });
  });
});

describe("rotularSerie (dados da API → gráfico)", () => {
  it("converte 'aaaa-mm' em rótulos de mês", () => {
    expect(rotularSerie([{ mes: "2026-11", entradas: 176, saidas: 236, saldo: -60 }])).toEqual([{ mes: "nov", mesAno: "nov/2026", entradas: 176, saidas: 236 }]);
  });
});
