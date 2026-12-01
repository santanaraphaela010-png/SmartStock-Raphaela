// Validações dos formulários (RN08 e RN09). Retornam um objeto { campo: "mensagem" }.
import { brParaISO, lerPreco } from "./formatadores";

const inteiroNaoNegativo = (v) => v !== "" && Number.isInteger(Number(v)) && Number(v) >= 0;

/** RN08 — validações do produto. */
export function validarProduto(dados, produtos, idAtual = null) {
  const erros = {};
  const nome = (dados.nome || "").trim();
  const sku = (dados.sku || "").trim().toUpperCase();
  if (nome.length < 3) erros.nome = "Informe o nome (mínimo 3 caracteres).";
  else if (nome.length > 120) erros.nome = "O nome pode ter no máximo 120 caracteres.";
  if (!sku) erros.sku = "Informe o SKU.";
  else if (produtos.some((p) => p.sku.toUpperCase() === sku && p.id !== idAtual)) erros.sku = "Já existe um produto com este SKU.";
  if (!dados.categoriaId) erros.categoriaId = "Selecione uma categoria.";
  const preco = lerPreco(dados.preco);
  if (Number.isNaN(preco)) erros.preco = "Informe um preço válido (ex.: 189,90).";
  if (!inteiroNaoNegativo(dados.estoqueMinimo)) erros.estoqueMinimo = "Informe um número inteiro maior ou igual a 0.";
  if (idAtual == null && !inteiroNaoNegativo(dados.quantidadeInicial)) erros.quantidadeInicial = "Informe um número inteiro maior ou igual a 0.";
  return erros;
}

/** RN02 e RN09 — validações da movimentação. `hojeISO` = "aaaa-mm-dd". */
export function validarMovimentacao(dados, produto, hojeISO) {
  const erros = {};
  const quantidade = Number(dados.quantidade);
  if (!produto) erros.produtoId = "Selecione um produto.";
  if (dados.quantidade === "" || !Number.isInteger(quantidade) || quantidade < 1) erros.quantidade = "Informe uma quantidade inteira maior que zero.";
  else if (produto && dados.tipo === "SAIDA" && quantidade > produto.quantidade)
    erros.quantidade = `Estoque insuficiente. Saldo disponível: ${produto.quantidade} un.`;
  const data = brParaISO(dados.data);
  if (!data) erros.data = "Informe uma data válida (dd/mm/aaaa).";
  else if (data > hojeISO) erros.data = "A data não pode ser futura.";
  return erros;
}

export function validarCategoria(nome, categorias) {
  const valor = (nome || "").trim();
  if (valor.length < 3) return "Informe o nome (mínimo 3 caracteres).";
  if (categorias.some((c) => c.nome.toLowerCase() === valor.toLowerCase())) return "Já existe uma categoria com este nome.";
  return "";
}

export const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "");
