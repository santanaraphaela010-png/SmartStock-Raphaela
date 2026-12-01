import * as relatoriosService from "../services/relatoriosService.js";
import { ehNumero, verificar } from "../validacoes/comum.js";
import { validarFiltrosMovimentacoes } from "../validacoes/movimentacoes.js";
import { validarFiltrosProdutos } from "../validacoes/produtos.js";

export async function posicaoEstoque(req, res) {
  // Relatório completo: ignora paginação
  const filtros = validarFiltrosProdutos({ ...req.query, pagina: undefined, limite: undefined });
  res.json(await relatoriosService.posicaoEstoque(filtros));
}

export async function movimentacoes(req, res) {
  const { inicio, fim, tipo } = validarFiltrosMovimentacoes({ ...req.query, pagina: undefined, limite: undefined });
  res.json(await relatoriosService.movimentacoesPorPeriodo({ inicio, fim, tipo }));
}

export async function reposicao(req, res) {
  const { multiplicador = "2" } = req.query;
  if (!ehNumero(multiplicador) || Number(multiplicador) < 1 || Number(multiplicador) > 10)
    verificar({ multiplicador: "O multiplicador deve ser um número entre 1 e 10." });
  res.json(await relatoriosService.reposicao(Number(multiplicador)));
}

export async function valorPorCategoria(_req, res) {
  res.json(await relatoriosService.valorPorCategoria());
}
