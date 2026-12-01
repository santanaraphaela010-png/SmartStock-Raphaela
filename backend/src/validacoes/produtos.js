// RN08 — validações do produto.
import { ehInteiro, ehNumero, texto, verificar, lerPaginacao, paraLike } from "./comum.js";

export const SITUACOES = {
  NORMAL: "p.quantidade > p.estoque_minimo",
  ESTOQUE_BAIXO: "p.quantidade > 0 AND p.quantidade <= p.estoque_minimo",
  SEM_ESTOQUE: "p.quantidade = 0",
  REPOR: "p.quantidade <= p.estoque_minimo", // estoque baixo + sem estoque
};
const APELIDOS = { BAIXO: "ESTOQUE_BAIXO", SEM: "SEM_ESTOQUE" };

const ORDENACAO = {
  nome: "p.nome",
  sku: "p.sku",
  quantidade: "p.quantidade",
  preco: "p.preco",
  dataCadastro: "p.data_cadastro",
  categoria: "c.nome",
};

/** Corpo de POST (novo = true) e PUT /produtos. */
export function validarProduto(corpo = {}, { novo }) {
  const erros = {};
  const nome = texto(corpo.nome);
  const sku = texto(corpo.sku).toUpperCase();
  const descricao = texto(corpo.descricao);

  if (nome.length < 3) erros.nome = "Informe o nome (mínimo 3 caracteres).";
  else if (nome.length > 120) erros.nome = "O nome pode ter no máximo 120 caracteres.";
  if (!sku) erros.sku = "Informe o SKU.";
  else if (sku.length > 30) erros.sku = "O SKU pode ter no máximo 30 caracteres.";
  if (!ehInteiro(corpo.categoriaId) || Number(corpo.categoriaId) < 1) erros.categoriaId = "Selecione uma categoria.";
  if (!ehNumero(corpo.preco) || Number(corpo.preco) < 0) erros.preco = "Informe um preço maior ou igual a 0.";
  else if (Number(corpo.preco) > 99999999.99) erros.preco = "Preço acima do limite permitido.";
  if (!ehInteiro(corpo.estoqueMinimo) || Number(corpo.estoqueMinimo) < 0)
    erros.estoqueMinimo = "Informe um estoque mínimo inteiro maior ou igual a 0.";
  if (novo) {
    const inicial = corpo.quantidadeInicial ?? 0;
    if (!ehInteiro(inicial) || Number(inicial) < 0) erros.quantidadeInicial = "Informe uma quantidade inicial inteira maior ou igual a 0.";
  } else if (corpo.quantidade !== undefined) {
    // RN01: a quantidade só muda por movimentações
    erros.quantidade = "A quantidade não pode ser editada: registre uma entrada ou saída em /api/movimentacoes.";
  }
  verificar(erros);

  return {
    nome,
    sku,
    descricao,
    categoriaId: Number(corpo.categoriaId),
    preco: Math.round(Number(corpo.preco) * 100) / 100,
    estoqueMinimo: Number(corpo.estoqueMinimo),
    ...(novo && { quantidadeInicial: Number(corpo.quantidadeInicial ?? 0) }),
  };
}

/** Filtros de GET /produtos: ?busca=&categoria=&situacao=&ordenar=&ordem=&pagina=&limite=&incluirInativos= */
export function validarFiltrosProdutos(query = {}) {
  const erros = {};
  const filtros = {};
  if (query.busca !== undefined && texto(query.busca)) filtros.busca = paraLike(texto(query.busca));
  if (query.categoria !== undefined) {
    if (!ehInteiro(query.categoria)) erros.categoria = "Informe o ID numérico da categoria.";
    else filtros.categoria = Number(query.categoria);
  }
  if (query.situacao !== undefined) {
    const s = texto(query.situacao).toUpperCase();
    const chave = APELIDOS[s] || s;
    if (!SITUACOES[chave]) erros.situacao = "Situação inválida. Use NORMAL, ESTOQUE_BAIXO, SEM_ESTOQUE ou REPOR.";
    else filtros.situacao = chave;
  }
  if (query.ordenar !== undefined) {
    if (!ORDENACAO[query.ordenar]) erros.ordenar = `Ordenação inválida. Use: ${Object.keys(ORDENACAO).join(", ")}.`;
    else filtros.ordenarPor = ORDENACAO[query.ordenar];
  }
  if (query.ordem !== undefined && !["asc", "desc"].includes(String(query.ordem).toLowerCase())) erros.ordem = "A ordem deve ser asc ou desc.";
  verificar(erros);
  filtros.ordem = String(query.ordem || "asc").toLowerCase() === "desc" ? "DESC" : "ASC";
  filtros.ordenarPor ||= "p.nome";
  filtros.incluirInativos = query.incluirInativos === "true";
  filtros.paginacao = lerPaginacao(query);
  return filtros;
}
