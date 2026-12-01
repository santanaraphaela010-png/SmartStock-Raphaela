import * as produtosService from "../services/produtosService.js";
import { lerId } from "../validacoes/comum.js";
import { validarFiltrosProdutos, validarProduto } from "../validacoes/produtos.js";
import { enviarLista } from "../utils/resposta.js";

export async function listar(req, res) {
  enviarLista(res, await produtosService.listar(validarFiltrosProdutos(req.query)));
}

export async function buscar(req, res) {
  res.json(await produtosService.buscarPorId(lerId(req.params.id)));
}

export async function criar(req, res) {
  const produto = await produtosService.criar(validarProduto(req.body, { novo: true }), req.usuario.id);
  res.status(201).location(`/api/produtos/${produto.id}`).json(produto);
}

export async function atualizar(req, res) {
  res.json(await produtosService.atualizar(lerId(req.params.id), validarProduto(req.body, { novo: false })));
}

export async function excluir(req, res) {
  res.json(await produtosService.excluir(lerId(req.params.id)));
}
