import { texto, verificar } from "./comum.js";

export function validarCategoria(corpo = {}) {
  const erros = {};
  const nome = texto(corpo.nome);
  const descricao = texto(corpo.descricao);
  if (nome.length < 3) erros.nome = "Informe o nome (mínimo 3 caracteres).";
  else if (nome.length > 60) erros.nome = "O nome pode ter no máximo 60 caracteres.";
  if (descricao.length > 255) erros.descricao = "A descrição pode ter no máximo 255 caracteres.";
  verificar(erros);
  return { nome, descricao: descricao || null };
}
