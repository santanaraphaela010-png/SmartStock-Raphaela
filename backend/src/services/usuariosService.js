// Usuários, login e perfis de acesso (RF01, RF02, RF16).
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { query } from "../config/db.js";
import { config } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import * as formato from "../utils/formatos.js";

const CAMPOS = "id, nome, email, perfil, ativo, data_cadastro";
const RODADAS_BCRYPT = 10;

export async function listar() {
  const { rows } = await query(`SELECT ${CAMPOS} FROM usuarios ORDER BY nome`);
  return rows.map(formato.usuario);
}

export async function buscarPorId(id) {
  const { rows } = await query(`SELECT ${CAMPOS} FROM usuarios WHERE id = $1`, [id]);
  if (!rows.length) throw ApiError.naoEncontrado("Usuário não encontrado.");
  return formato.usuario(rows[0]);
}

export async function criar(dados) {
  const hash = await bcrypt.hash(dados.senha, RODADAS_BCRYPT);
  const { rows } = await query(
    `INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES ($1, $2, $3, $4) RETURNING ${CAMPOS}`,
    [dados.nome, dados.email, hash, dados.perfil],
  );
  return formato.usuario(rows[0]);
}

export async function atualizar(id, dados, usuarioLogado) {
  const atual = await buscarPorId(id);
  // O administrador não pode se desativar nem tirar o próprio acesso de administrador.
  if (id === usuarioLogado.id && (dados.ativo === false || dados.perfil !== "ADMIN"))
    throw ApiError.regraDeNegocio("OPERACAO_NAO_PERMITIDA", "Você não pode desativar nem rebaixar o seu próprio usuário.");

  const hash = dados.senha ? await bcrypt.hash(dados.senha, RODADAS_BCRYPT) : null;
  const { rows } = await query(
    `UPDATE usuarios
        SET nome = $1, email = $2, perfil = $3, ativo = $4, senha_hash = COALESCE($5, senha_hash)
      WHERE id = $6
      RETURNING ${CAMPOS}`,
    [dados.nome, dados.email, dados.perfil, dados.ativo ?? atual.ativo, hash, id],
  );
  return formato.usuario(rows[0]);
}

/** Confere e-mail e senha (hash bcrypt) e devolve o token JWT, no formato que o front-end salva na sessão. */
export async function autenticar(email, senha) {
  const { rows } = await query(`SELECT ${CAMPOS}, senha_hash FROM usuarios WHERE LOWER(email) = $1`, [email]);
  const linha = rows[0];
  // Mesma mensagem para e-mail inexistente e senha errada: não revela quais e-mails existem.
  const senhaConfere = linha ? await bcrypt.compare(senha, linha.senha_hash) : false;
  if (!linha || !senhaConfere || !linha.ativo) throw new ApiError(401, "CREDENCIAIS_INVALIDAS", "E-mail ou senha inválidos.");

  const usuario = formato.usuario(linha);
  const token = jwt.sign({ sub: String(usuario.id), perfil: usuario.perfil, nome: usuario.nome }, config.jwtSegredo, {
    expiresIn: config.jwtExpiracao,
  });
  return { token, tipo: "Bearer", expiraEm: config.jwtExpiracao, usuario };
}
