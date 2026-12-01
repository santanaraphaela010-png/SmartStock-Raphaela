// RN02 e RN09 — validações da movimentação.
import { ehData, ehDataHora, ehInteiro, texto, verificar, lerPaginacao } from "./comum.js";

const TIPOS = ["ENTRADA", "SAIDA"];

export function validarMovimentacao(corpo = {}) {
  const erros = {};
  const tipo = texto(corpo.tipo).toUpperCase();
  const observacao = texto(corpo.observacao);
  if (!ehInteiro(corpo.produtoId) || Number(corpo.produtoId) < 1) erros.produtoId = "Selecione um produto.";
  if (!TIPOS.includes(tipo)) erros.tipo = "O tipo deve ser ENTRADA ou SAIDA.";
  if (!ehInteiro(corpo.quantidade) || Number(corpo.quantidade) < 1) erros.quantidade = "Informe uma quantidade inteira maior que zero.";
  else if (Number(corpo.quantidade) > 1000000) erros.quantidade = "Quantidade acima do limite permitido.";
  if (corpo.data !== undefined && corpo.data !== null && corpo.data !== "" && !ehDataHora(corpo.data))
    erros.data = "Informe a data no formato aaaa-mm-dd ou aaaa-mm-ddThh:mm.";
  if (observacao.length > 255) erros.observacao = "A observação pode ter no máximo 255 caracteres.";
  verificar(erros);
  return {
    produtoId: Number(corpo.produtoId),
    tipo,
    quantidade: Number(corpo.quantidade),
    data: corpo.data ? String(corpo.data).replace("T", " ") : null,
    observacao: observacao || null,
  };
}

/** Filtros de GET /movimentacoes: ?tipo=&produto=&usuario=&inicio=&fim=&pagina=&limite= */
export function validarFiltrosMovimentacoes(query = {}) {
  const erros = {};
  const filtros = {};
  if (query.tipo !== undefined) {
    const tipo = texto(query.tipo).toUpperCase();
    if (!TIPOS.includes(tipo)) erros.tipo = "O tipo deve ser ENTRADA ou SAIDA.";
    else filtros.tipo = tipo;
  }
  for (const campo of ["produto", "usuario"]) {
    if (query[campo] === undefined) continue;
    if (!ehInteiro(query[campo])) erros[campo] = `Informe o ID numérico do ${campo}.`;
    else filtros[campo] = Number(query[campo]);
  }
  for (const campo of ["inicio", "fim"]) {
    if (query[campo] === undefined) continue;
    if (!ehData(query[campo])) erros[campo] = "Informe a data no formato aaaa-mm-dd.";
    else filtros[campo] = query[campo];
  }
  if (filtros.inicio && filtros.fim && filtros.inicio > filtros.fim) erros.fim = "A data final deve ser igual ou posterior à inicial.";
  verificar(erros);
  filtros.paginacao = lerPaginacao(query);
  return filtros;
}
