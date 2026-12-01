import * as categoriasService from "../services/categoriasService.js";
import { lerId } from "../validacoes/comum.js";
import { validarCategoria } from "../validacoes/categorias.js";

export async function listar(_req, res) {
  res.json(await categoriasService.listar());
}

export async function buscar(req, res) {
  res.json(await categoriasService.buscarPorId(lerId(req.params.id)));
}

export async function criar(req, res) {
  const categoria = await categoriasService.criar(validarCategoria(req.body));
  res.status(201).location(`/api/categorias/${categoria.id}`).json(categoria);
}

export async function atualizar(req, res) {
  res.json(await categoriasService.atualizar(lerId(req.params.id), validarCategoria(req.body)));
}

export async function excluir(req, res) {
  await categoriasService.excluir(lerId(req.params.id));
  res.status(204).end();
}
