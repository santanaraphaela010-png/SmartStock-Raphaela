import * as dashboardService from "../services/dashboardService.js";
import { ehData, ehInteiro, verificar } from "../validacoes/comum.js";

/** ?referencia=aaaa-mm-dd (mês dos indicadores) · ?meses=6 (gráfico) · ?limite=6 (últimas movimentações) */
function lerParametros(query) {
  const erros = {};
  if (query.referencia !== undefined && !ehData(query.referencia)) erros.referencia = "Informe a data no formato aaaa-mm-dd.";
  if (query.meses !== undefined && (!ehInteiro(query.meses) || query.meses < 1 || query.meses > 24)) erros.meses = "Os meses devem ser um inteiro entre 1 e 24.";
  if (query.limite !== undefined && (!ehInteiro(query.limite) || query.limite < 1 || query.limite > 50)) erros.limite = "O limite deve ser um inteiro entre 1 e 50.";
  verificar(erros);
  return { referencia: query.referencia || null, meses: Number(query.meses || 6), limite: Number(query.limite || 6) };
}

export async function resumo(req, res) {
  res.json(await dashboardService.resumo(lerParametros(req.query)));
}

export async function indicadores(req, res) {
  res.json(await dashboardService.indicadores(lerParametros(req.query).referencia));
}

export async function movimentacoesMensais(req, res) {
  const { meses, referencia } = lerParametros(req.query);
  res.json(await dashboardService.movimentacoesMensais(meses, referencia));
}

export async function valorPorCategoria(_req, res) {
  res.json(await dashboardService.valorPorCategoria());
}

export async function estoqueBaixo(_req, res) {
  res.json(await dashboardService.estoqueBaixo());
}

export async function ultimasMovimentacoes(req, res) {
  res.json(await dashboardService.ultimasMovimentacoes(lerParametros(req.query).limite));
}
