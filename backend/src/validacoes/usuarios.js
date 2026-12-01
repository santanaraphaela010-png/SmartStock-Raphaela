import { ehEmail, texto, verificar } from "./comum.js";

export const PERFIS = ["ADMIN", "GESTOR", "OPERADOR"];

/** Senha forte: 8+ caracteres com letra e número. */
const senhaValida = (s) => typeof s === "string" && s.length >= 8 && s.length <= 72 && /[A-Za-z]/.test(s) && /\d/.test(s);

export function validarUsuario(corpo = {}, { novo }) {
  const erros = {};
  const nome = texto(corpo.nome);
  const email = texto(corpo.email).toLowerCase();
  const perfil = texto(corpo.perfil || (novo ? "OPERADOR" : "")).toUpperCase();
  if (nome.length < 3 || nome.length > 100) erros.nome = "Informe o nome (3 a 100 caracteres).";
  if (!ehEmail(email) || email.length > 150) erros.email = "Informe um e-mail válido.";
  if (!PERFIS.includes(perfil)) erros.perfil = "O perfil deve ser ADMIN, GESTOR ou OPERADOR.";
  if (novo || corpo.senha !== undefined) {
    if (!senhaValida(corpo.senha)) erros.senha = "A senha deve ter de 8 a 72 caracteres, com letras e números.";
  }
  if (corpo.ativo !== undefined && typeof corpo.ativo !== "boolean") erros.ativo = "O campo ativo deve ser true ou false.";
  verificar(erros);
  return {
    nome,
    email,
    perfil,
    ...(corpo.senha !== undefined && { senha: corpo.senha }),
    ...(corpo.ativo !== undefined && { ativo: corpo.ativo }),
  };
}

export function validarLogin(corpo = {}) {
  const erros = {};
  if (!ehEmail(texto(corpo.email))) erros.email = "Informe um e-mail válido.";
  if (typeof corpo.senha !== "string" || !corpo.senha) erros.senha = "Informe a senha.";
  verificar(erros);
  return { email: texto(corpo.email).toLowerCase(), senha: corpo.senha };
}
