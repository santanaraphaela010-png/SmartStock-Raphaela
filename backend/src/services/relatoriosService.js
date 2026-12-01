// Relatórios gerenciais (RF13): posição de estoque, movimentações por período,
// reposição (com sugestão de compra) e valor por categoria.
import { query } from "../config/db.js";
import * as formato from "../utils/formatos.js";
import * as dashboardService from "./dashboardService.js";
import * as movimentacoesService from "./movimentacoesService.js";
import * as produtosService from "./produtosService.js";

export async function posicaoEstoque(filtros) {
  const { dados } = await produtosService.listar(filtros);
  return {
    totais: {
      produtos: dados.length,
      itens: dados.reduce((s, p) => s + p.quantidade, 0),
      valor: formato.arredondar(dados.reduce((s, p) => s + p.valorEmEstoque, 0)),
      estoqueBaixo: dados.filter((p) => p.situacao === "ESTOQUE_BAIXO").length,
      semEstoque: dados.filter((p) => p.situacao === "SEM_ESTOQUE").length,
    },
    produtos: dados,
  };
}

/** Período padrão: do primeiro dia do mês atual até hoje. */
export async function movimentacoesPorPeriodo({ inicio, fim, tipo }) {
  if (!inicio || !fim) {
    const { rows } = await query("SELECT to_char(date_trunc('month', CURRENT_DATE), 'YYYY-MM-DD') AS inicio, to_char(CURRENT_DATE, 'YYYY-MM-DD') AS fim");
    inicio ||= rows[0].inicio;
    fim ||= rows[0].fim;
  }
  const { dados } = await movimentacoesService.listar({ inicio, fim, tipo });
  const soma = (t) => dados.filter((m) => m.tipo === t).reduce((s, m) => s + m.quantidade, 0);
  const entradas = soma("ENTRADA");
  const saidas = soma("SAIDA");

  const porProduto = new Map();
  for (const m of dados) {
    const item = porProduto.get(m.produtoId) || { produtoId: m.produtoId, produto: m.produto, sku: m.sku, entradas: 0, saidas: 0 };
    item[m.tipo === "ENTRADA" ? "entradas" : "saidas"] += m.quantidade;
    porProduto.set(m.produtoId, item);
  }

  return {
    periodo: { inicio, fim },
    totais: { movimentacoes: dados.length, entradas, saidas, saldo: entradas - saidas },
    porProduto: [...porProduto.values()]
      .map((p) => ({ ...p, saldo: p.entradas - p.saidas }))
      .sort((a, b) => b.entradas + b.saidas - (a.entradas + a.saidas) || a.produto.localeCompare(b.produto)),
    movimentacoes: dados,
  };
}

export async function reposicao(multiplicador = 2) {
  const produtos = await dashboardService.estoqueBaixo(multiplicador);
  return {
    multiplicador,
    totais: {
      produtos: produtos.length,
      unidadesSugeridas: produtos.reduce((s, p) => s + p.sugestaoCompra, 0),
      custoEstimado: formato.arredondar(produtos.reduce((s, p) => s + p.custoReposicao, 0)),
    },
    produtos,
  };
}

export async function valorPorCategoria() {
  const categorias = await dashboardService.valorPorCategoria();
  return {
    totais: {
      categorias: categorias.length,
      produtos: categorias.reduce((s, c) => s + c.produtos, 0),
      itens: categorias.reduce((s, c) => s + c.itens, 0),
      valor: formato.arredondar(categorias.reduce((s, c) => s + c.valor, 0)),
    },
    categorias,
  };
}
