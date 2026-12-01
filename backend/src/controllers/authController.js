import * as usuariosService from "../services/usuariosService.js";
import { validarLogin } from "../validacoes/usuarios.js";

export async function login(req, res) {
  const { email, senha } = validarLogin(req.body);
  res.json(await usuariosService.autenticar(email, senha));
}

export async function eu(req, res) {
  res.json(await usuariosService.buscarPorId(req.usuario.id));
}
