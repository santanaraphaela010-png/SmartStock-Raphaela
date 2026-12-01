// Converte as linhas do banco (snake_case) no formato JSON da API (camelCase),
// o mesmo usado pelo front-end e pelos dados de exemplo.

/** "2026-11-26 16:30:00.123" -> "2026-11-26T16:30" */
export const dataHora = (valor) => (valor ? String(valor).slice(0, 16).replace(" ", "T") : null);

/** "2026-11-26 16:30:00" -> "2026-11-26" */
export const data = (valor) => (valor ? String(valor).slice(0, 10) : null);

/** RN03 — situação do produto. */
export function situacao(quantidade, estoqueMinimo) {
  if (quantidade === 0) return "SEM_ESTOQUE";
  if (quantidade <= estoqueMinimo) return "ESTOQUE_BAIXO";
  return "NORMAL";
}

/** RN07 — sugestão de compra = multiplicador × mínimo − quantidade atual (nunca negativa). */
export const sugestaoCompra = (quantidade, estoqueMinimo, multiplicador = 2) =>
  Math.max(Math.ceil(estoqueMinimo * multiplicador) - quantidade, 0);

const arredondar = (valor) => Math.round(Number(valor) * 100) / 100;

export function produto(linha) {
  return {
    id: linha.id,
    nome: linha.nome,
    sku: linha.sku,
    descricao: linha.descricao || "",
    categoriaId: linha.categoria_id,
    categoria: linha.categoria,
    quantidade: linha.quantidade,
    estoqueMinimo: linha.estoque_minimo,
    preco: linha.preco,
    valorEmEstoque: arredondar(linha.quantidade * linha.preco),
    situacao: situacao(linha.quantidade, linha.estoque_minimo),
    ativo: linha.ativo,
    dataCadastro: data(linha.data_cadastro),
    dataAtualizacao: dataHora(linha.data_atualizacao),
  };
}

export function movimentacao(linha) {
  return {
    id: linha.id,
    produtoId: linha.produto_id,
    produto: linha.produto_nome,
    sku: linha.produto_sku,
    tipo: linha.tipo,
    quantidade: linha.quantidade,
    data: dataHora(linha.data_movimentacao),
    usuarioId: linha.usuario_id,
    usuario: linha.usuario_nome,
    observacao: linha.observacao || "",
  };
}

export function categoria(linha) {
  return {
    id: linha.id,
    nome: linha.nome,
    descricao: linha.descricao || "",
    totalProdutos: linha.total_produtos ?? 0,
    dataCadastro: data(linha.data_cadastro),
  };
}

/** Usuário SEM a senha: o hash nunca sai da API. */
export function usuario(linha) {
  return {
    id: linha.id,
    nome: linha.nome,
    email: linha.email,
    perfil: linha.perfil,
    ativo: linha.ativo,
    dataCadastro: data(linha.data_cadastro),
  };
}

export function alerta(linha) {
  return {
    id: linha.id,
    produtoId: linha.produto_id,
    produto: linha.produto_nome,
    sku: linha.produto_sku,
    quantidadeAtual: linha.quantidade_atual,
    estoqueMinimo: linha.estoque_minimo,
    sugestaoCompra: sugestaoCompra(linha.quantidade_atual, linha.estoque_minimo),
    status: linha.status,
    notificado: linha.notificado,
    dataCriacao: dataHora(linha.data_criacao),
    dataResolucao: dataHora(linha.data_resolucao),
  };
}

export { arredondar };
