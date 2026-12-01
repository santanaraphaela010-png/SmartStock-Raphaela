// API de demonstração: simula o back-end do Dia 8 no próprio navegador.
// Aplica as mesmas regras do banco (database/schema.sql) e guarda as alterações
// no localStorage, para a demonstração continuar após recarregar a página.
import { categoriasIniciais, movimentacoesIniciais, produtosIniciais, usuariosIniciais, DATA_REFERENCIA } from "../data/seed";
import { ApiError } from "./erros";
import { dataHoraISO } from "../utils/formatadores";
import { indicadores, ordenarRecentes, produtosParaRepor, sugestaoCompra, valorPorCategoria } from "../utils/estoque";

const CHAVE = "smartstock:demo:raphaela-v1";
export const SENHA_DEMO = "SmartStock@2026";

const copia = (v) => JSON.parse(JSON.stringify(v));
const espera = (ms = 120) => new Promise((r) => setTimeout(r, ms));

function estadoInicial() {
  return {
    categorias: copia(categoriasIniciais),
    usuarios: copia(usuariosIniciais).map((u) => ({ ...u, ativo: true })),
    produtos: copia(produtosIniciais),
    movimentacoes: copia(movimentacoesIniciais),
  };
}

function carregar() {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (salvo) return JSON.parse(salvo);
  } catch {
    /* armazenamento indisponível: usa os dados de exemplo */
  }
  return estadoInicial();
}

let db = carregar();

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(db));
  } catch {
    /* sem armazenamento: as alterações valem só até recarregar a página */
  }
}

const proximoId = (lista) => lista.reduce((m, i) => Math.max(m, i.id), 0) + 1;

/** "Agora" da demonstração: a data de referência dos dados de exemplo (26/11/2026 16:30). */
export const agora = () => new Date(DATA_REFERENCIA);

function buscarProduto(id) {
  const p = db.produtos.find((x) => x.id === Number(id));
  if (!p) throw new ApiError(404, "NAO_ENCONTRADO", "Produto não encontrado.");
  return p;
}

// RN01, RN02, RN05: grava a movimentação e atualiza o saldo
function aplicarMovimentacao({ produtoId, tipo, quantidade, data, observacao }, usuarioId) {
  const produto = buscarProduto(produtoId);
  if (!produto.ativo) throw new ApiError(422, "PRODUTO_INATIVO", "Produto inativo não pode ser movimentado.");
  if (!["ENTRADA", "SAIDA"].includes(tipo)) throw new ApiError(400, "DADOS_INVALIDOS", "Tipo de movimentação inválido.");
  const qtd = Number(quantidade);
  if (!Number.isInteger(qtd) || qtd < 1) throw new ApiError(400, "DADOS_INVALIDOS", "A quantidade deve ser um inteiro maior que zero.");
  if (tipo === "SAIDA" && qtd > produto.quantidade)
    throw new ApiError(422, "ESTOQUE_INSUFICIENTE", `Estoque insuficiente. Saldo disponível: ${produto.quantidade} un.`);
  produto.quantidade += tipo === "ENTRADA" ? qtd : -qtd;
  const mov = { id: proximoId(db.movimentacoes), produtoId: produto.id, tipo, quantidade: qtd, data: data || dataHoraISO(agora()), usuarioId, observacao: observacao || "" };
  db.movimentacoes.push(mov);
  return mov;
}

export const mockApi = {
  auth: {
    async login(email, senha) {
      await espera(300);
      const usuario = db.usuarios.find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.ativo);
      if (!usuario || senha !== SENHA_DEMO) throw new ApiError(401, "CREDENCIAIS_INVALIDAS", "E-mail ou senha inválidos.");
      return { token: `demo-${usuario.id}`, usuario: copia(usuario) };
    },
  },

  produtos: {
    async listar() {
      await espera();
      return copia(db.produtos.filter((p) => p.ativo !== false));
    },
    async criar(dados, usuarioId) {
      await espera();
      if (db.produtos.some((p) => p.sku.toUpperCase() === dados.sku.toUpperCase()))
        throw new ApiError(409, "SKU_DUPLICADO", "Já existe um produto com este SKU.");
      const produto = {
        id: proximoId(db.produtos), nome: dados.nome, sku: dados.sku.toUpperCase(), descricao: dados.descricao || "",
        categoriaId: Number(dados.categoriaId), quantidade: 0, estoqueMinimo: Number(dados.estoqueMinimo),
        preco: Number(dados.preco), dataCadastro: dataHoraISO(agora()).slice(0, 10), ativo: true,
      };
      db.produtos.push(produto);
      // RN10: a quantidade inicial vira uma entrada "Estoque inicial"
      if (Number(dados.quantidadeInicial) > 0)
        aplicarMovimentacao({ produtoId: produto.id, tipo: "ENTRADA", quantidade: Number(dados.quantidadeInicial), observacao: "Estoque inicial" }, usuarioId);
      salvar();
      return copia(produto);
    },
    async atualizar(id, dados) {
      await espera();
      const produto = buscarProduto(id);
      if (db.produtos.some((p) => p.id !== produto.id && p.sku.toUpperCase() === dados.sku.toUpperCase()))
        throw new ApiError(409, "SKU_DUPLICADO", "Já existe um produto com este SKU.");
      // RN01: a quantidade não é alterada aqui
      Object.assign(produto, {
        nome: dados.nome, sku: dados.sku.toUpperCase(), descricao: dados.descricao || "",
        categoriaId: Number(dados.categoriaId), estoqueMinimo: Number(dados.estoqueMinimo), preco: Number(dados.preco),
      });
      salvar();
      return copia(produto);
    },
    async excluir(id) {
      await espera();
      const produto = buscarProduto(id);
      // RN06: com histórico → inativa; sem histórico → exclui
      const temHistorico = db.movimentacoes.some((m) => m.produtoId === produto.id);
      if (temHistorico) produto.ativo = false;
      else db.produtos = db.produtos.filter((p) => p.id !== produto.id);
      salvar();
      return { inativado: temHistorico };
    },
  },

  categorias: {
    async listar() {
      await espera();
      return copia(db.categorias);
    },
    async criar(nome) {
      await espera();
      if (db.categorias.some((c) => c.nome.toLowerCase() === nome.trim().toLowerCase()))
        throw new ApiError(409, "CATEGORIA_DUPLICADA", "Já existe uma categoria com este nome.");
      const categoria = { id: proximoId(db.categorias), nome: nome.trim() };
      db.categorias.push(categoria);
      salvar();
      return copia(categoria);
    },
  },

  movimentacoes: {
    async listar() {
      await espera();
      return copia(db.movimentacoes);
    },
    async criar(dados, usuarioId) {
      await espera();
      const mov = aplicarMovimentacao(dados, usuarioId);
      salvar();
      return { ...copia(mov), saldoAtual: buscarProduto(mov.produtoId).quantidade };
    },
  },

  usuarios: {
    async listar() {
      await espera();
      return copia(db.usuarios);
    },
  },

  /** Mesmo formato de GET /api/dashboard do back-end. */
  dashboard: {
    async resumo() {
      await espera();
      const referencia = agora();
      const produtos = db.produtos.filter((p) => p.ativo !== false);
      const mensais = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(referencia.getFullYear(), referencia.getMonth() - i, 1);
        const mes = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        const doMes = db.movimentacoes.filter((m) => m.data.startsWith(mes));
        const soma = (tipo) => doMes.filter((m) => m.tipo === tipo).reduce((s, m) => s + m.quantidade, 0);
        mensais.push({ mes, entradas: soma("ENTRADA"), saidas: soma("SAIDA"), saldo: soma("ENTRADA") - soma("SAIDA") });
      }
      return copia({
        indicadores: indicadores(produtos, db.movimentacoes, referencia),
        movimentacoesMensais: mensais,
        valorPorCategoria: valorPorCategoria(produtos, db.categorias),
        estoqueBaixo: produtosParaRepor(produtos).map((p) => ({ ...p, sugestaoCompra: sugestaoCompra(p) })),
        ultimasMovimentacoes: ordenarRecentes(db.movimentacoes).slice(0, 6),
      });
    },
  },

  /** Volta aos dados de exemplo originais. */
  async restaurar() {
    db = estadoInicial();
    salvar();
  },
};

/** Usado nos testes automatizados. */
export function _reiniciarParaTestes() {
  db = estadoInicial();
}
