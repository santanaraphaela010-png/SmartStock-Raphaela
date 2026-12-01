import * as usuariosService from "../services/usuariosService.js";
import { lerId } from "../validacoes/comum.js";
import { validarUsuario } from "../validacoes/usuarios.js";

export async function listar(_req, res) {
  res.json(await usuariosService.listar());
}

export async function buscar(req, res) {
  res.json(await usuariosService.buscarPorId(lerId(req.params.id)));
}

export async function criar(req, res) {
  const usuario = await usuariosService.criar(validarUsuario(req.body, { novo: true }));
  res.status(201).location(`/api/usuarios/${usuario.id}`).json(usuario);
}

export async function atualizar(req, res) {
  res.json(await usuariosService.atualizar(lerId(req.params.id), validarUsuario(req.body, { novo: false }), req.usuario));
}
