import * as movimentacoesService from "../services/movimentacoesService.js";
import { lerId } from "../validacoes/comum.js";
import { validarFiltrosMovimentacoes, validarMovimentacao } from "../validacoes/movimentacoes.js";
import { enviarLista } from "../utils/resposta.js";

export async function listar(req, res) {
  enviarLista(res, await movimentacoesService.listar(validarFiltrosMovimentacoes(req.query)));
}

export async function buscar(req, res) {
  res.json(await movimentacoesService.buscarPorId(lerId(req.params.id)));
}

export async function registrar(req, res) {
  const mov = await movimentacoesService.registrar(validarMovimentacao(req.body), req.usuario.id);
  res.status(201).location(`/api/movimentacoes/${mov.id}`).json(mov);
}
