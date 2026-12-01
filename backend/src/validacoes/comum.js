// Funções de validação reutilizadas pelas rotas. A API valida tudo de novo,
// sem confiar só no front-end (docs/03-arquitetura.md, seção 3.6).
import { ApiError } from "../utils/ApiError.js";

export const texto = (v) => (typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim());

export const ehInteiro = (v) => v !== "" && v !== null && typeof v !== "boolean" && Number.isInteger(Number(v));

export const ehNumero = (v) => v !== "" && v !== null && typeof v !== "boolean" && Number.isFinite(Number(v));

const RE_DATA = /^\d{4}-\d{2}-\d{2}$/;
const RE_DATA_HORA = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(:\d{2}(\.\d+)?)?$/;

/** Data no formato aaaa-mm-dd que existe no calendário. */
export function ehData(v) {
  if (typeof v !== "string" || !RE_DATA.test(v)) return false;
  const [a, m, d] = v.split("-").map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d));
  return dt.getUTCFullYear() === a && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** Aceita "aaaa-mm-dd" ou "aaaa-mm-ddThh:mm[:ss]". */
export function ehDataHora(v) {
  if (typeof v !== "string") return false;
  if (ehData(v)) return true;
  const m = RE_DATA_HORA.exec(v);
  return Boolean(m && ehData(m[1]) && Number(m[2]) < 24 && Number(m[3]) < 60);
}

export const ehEmail = (v) => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/** Lança 400 com todos os campos inválidos, se houver algum. */
export function verificar(erros) {
  if (Object.keys(erros).length) throw ApiError.dadosInvalidos(erros);
}

/** ID numérico vindo da URL (/produtos/:id). */
export function lerId(valor, nome = "id") {
  if (!ehInteiro(valor) || Number(valor) < 1) throw ApiError.dadosInvalidos({ [nome]: "O ID deve ser um número inteiro positivo." });
  return Number(valor);
}

/**
 * Paginação opcional (?pagina=1&limite=20). Sem `pagina` e sem `limite`,
 * devolve todos os registros (é assim que o front-end carrega os dados).
 */
export function lerPaginacao(query, limitePadrao = 20) {
  const { pagina, limite } = query;
  if (pagina === undefined && limite === undefined) return null;
  const erros = {};
  if (pagina !== undefined && (!ehInteiro(pagina) || Number(pagina) < 1)) erros.pagina = "A página deve ser um inteiro maior ou igual a 1.";
  if (limite !== undefined && (!ehInteiro(limite) || Number(limite) < 1 || Number(limite) > 100))
    erros.limite = "O limite deve ser um inteiro entre 1 e 100.";
  verificar(erros);
  const p = Number(pagina || 1);
  const l = Number(limite || limitePadrao);
  return { pagina: p, limite: l, offset: (p - 1) * l };
}

/** Escapa % e _ para usar o texto da busca com ILIKE. */
export const paraLike = (v) => `%${v.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
