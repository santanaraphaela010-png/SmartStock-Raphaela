// Cliente da API REST real (Dia 8): backend/ (Node.js + Express + PostgreSQL).
// Documentação de todas as rotas: http://localhost:3000/api-docs (Swagger).
import { ApiError } from "./erros";
import { lerToken, limparSessao } from "./sessao";

const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function requisicao(caminho, { method = "GET", body } = {}) {
  const token = lerToken();
  let resposta;
  try {
    resposta = await fetch(`${BASE}/api${caminho}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "SEM_CONEXAO", "Não foi possível conectar à API. Verifique se o back-end está rodando.");
  }
  if (resposta.status === 204) return null;
  const json = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    // Token expirado (8 h) ou usuário desativado: encerra a sessão e volta para o login.
    if (resposta.status === 401 && token && caminho !== "/auth/login") {
      limparSessao();
      window.location.reload();
    }
    throw new ApiError(resposta.status, json.erro || "ERRO", json.mensagem || "Erro inesperado na API.");
  }
  return json;
}

export const httpApi = {
  auth: {
    login: (email, senha) => requisicao("/auth/login", { method: "POST", body: { email, senha } }),
  },
  produtos: {
    listar: () => requisicao("/produtos"),
    criar: (dados) => requisicao("/produtos", { method: "POST", body: dados }),
    atualizar: (id, dados) => requisicao(`/produtos/${id}`, { method: "PUT", body: dados }),
    excluir: (id) => requisicao(`/produtos/${id}`, { method: "DELETE" }),
  },
  categorias: {
    listar: () => requisicao("/categorias"),
    criar: (nome) => requisicao("/categorias", { method: "POST", body: { nome } }),
  },
  movimentacoes: {
    listar: () => requisicao("/movimentacoes"),
    criar: (dados) => requisicao("/movimentacoes", { method: "POST", body: dados }),
  },
  usuarios: {
    listar: () => requisicao("/usuarios"),
  },
  dashboard: {
    resumo: () => requisicao("/dashboard"),
  },
  async restaurar() {
    throw new ApiError(400, "INDISPONIVEL", "Restaurar dados de exemplo só existe no modo demonstração.");
  },
};
