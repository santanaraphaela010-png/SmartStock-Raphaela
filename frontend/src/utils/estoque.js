// Regras de negócio do estoque (espelham docs/01-requisitos.md).
import { MESES } from "./formatadores";

export const SITUACAO = {
  NORMAL: { chave: "NORMAL", rotulo: "Normal", tom: "ok" },
  BAIXO: { chave: "BAIXO", rotulo: "Estoque baixo", tom: "alerta" },
  SEM: { chave: "SEM", rotulo: "Sem estoque", tom: "critico" },
};

/** RN03 — situação do produto. */
export function situacao(produto) {
  if (produto.quantidade === 0) return SITUACAO.SEM;
  if (produto.quantidade <= produto.estoqueMinimo) return SITUACAO.BAIXO;
  return SITUACAO.NORMAL;
}

/** RN04 — precisa de reposição quando a quantidade está no mínimo ou abaixo. */
export const precisaRepor = (produto) => produto.quantidade <= produto.estoqueMinimo;

/** RN07 — sugestão de compra = multiplicador × mínimo − quantidade atual. */
export const sugestaoCompra = (produto, multiplicador = 2) =>
  Math.max(produto.estoqueMinimo * multiplicador - produto.quantidade, 0);

/** RN11 — valor em estoque. */
export const valorEmEstoque = (produto) => produto.quantidade * produto.preco;

export const ativos = (produtos) => produtos.filter((p) => p.ativo !== false);

/** Produtos que precisam de reposição, do mais crítico para o menos crítico. */
export function produtosParaRepor(produtos) {
  const proporcao = (p) => p.quantidade / Math.max(p.estoqueMinimo, 1);
  return ativos(produtos)
    .filter(precisaRepor)
    .sort((a, b) => proporcao(a) - proporcao(b) || a.nome.localeCompare(b.nome));
}

const chaveMes = (data) => `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`;

/** Indicadores do dashboard (RF10). */
export function indicadores(produtos, movimentacoes, referencia) {
  const lista = ativos(produtos);
  const mes = chaveMes(referencia);
  const doMes = movimentacoes.filter((m) => m.data.startsWith(mes));
  return {
    totalProdutos: lista.length,
    totalItens: lista.reduce((s, p) => s + p.quantidade, 0),
    valorTotal: lista.reduce((s, p) => s + valorEmEstoque(p), 0),
    paraRepor: lista.filter(precisaRepor).length,
    movimentacoesMes: doMes.length,
    entradasMes: doMes.filter((m) => m.tipo === "ENTRADA").length,
    saidasMes: doMes.filter((m) => m.tipo === "SAIDA").length,
  };
}

/** Unidades de entrada e saída por mês, nos últimos `meses` meses até a referência. */
export function serieMensal(movimentacoes, referencia, meses = 6) {
  const serie = [];
  for (let i = meses - 1; i >= 0; i--) {
    const d = new Date(referencia.getFullYear(), referencia.getMonth() - i, 1);
    const chave = chaveMes(d);
    const doMes = movimentacoes.filter((m) => m.data.startsWith(chave));
    const soma = (tipo) => doMes.filter((m) => m.tipo === tipo).reduce((s, m) => s + m.quantidade, 0);
    serie.push({ mes: MESES[d.getMonth()], mesAno: `${MESES[d.getMonth()]}/${d.getFullYear()}`, entradas: soma("ENTRADA"), saidas: soma("SAIDA") });
  }
  return serie;
}

/** Série no formato da API ({ mes: "2026-11", entradas, saidas }) → rótulos do gráfico ("nov", "nov/2026"). */
export const rotularSerie = (serie) =>
  serie.map(({ mes, entradas, saidas }) => {
    const [ano, numeroMes] = mes.split("-").map(Number);
    const rotulo = MESES[numeroMes - 1];
    return { mes: rotulo, mesAno: `${rotulo}/${ano}`, entradas, saidas };
  });

/** Valor em estoque por categoria, do maior para o menor. */
export function valorPorCategoria(produtos, categorias) {
  const lista = ativos(produtos);
  return categorias
    .map((c) => {
      const daCategoria = lista.filter((p) => p.categoriaId === c.id);
      return {
        id: c.id,
        nome: c.nome,
        produtos: daCategoria.length,
        itens: daCategoria.reduce((s, p) => s + p.quantidade, 0),
        valor: daCategoria.reduce((s, p) => s + valorEmEstoque(p), 0),
      };
    })
    .sort((a, b) => b.valor - a.valor);
}

/** Resumo das movimentações de um período (datas "aaaa-mm-dd", inclusivas). */
export function resumoMovimentacoes(movimentacoes, inicio, fim) {
  const doPeriodo = movimentacoes.filter((m) => m.data.slice(0, 10) >= inicio && m.data.slice(0, 10) <= fim);
  const entradas = doPeriodo.filter((m) => m.tipo === "ENTRADA").reduce((s, m) => s + m.quantidade, 0);
  const saidas = doPeriodo.filter((m) => m.tipo === "SAIDA").reduce((s, m) => s + m.quantidade, 0);
  return { movimentacoes: doPeriodo, total: doPeriodo.length, entradas, saidas, saldo: entradas - saidas };
}

/** Movimentações da mais recente para a mais antiga. */
export const ordenarRecentes = (movimentacoes) =>
  [...movimentacoes].sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);
