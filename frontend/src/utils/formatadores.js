// Formatação no padrão brasileiro (RNF09): R$ 1.234,56 e dd/mm/aaaa.

export const moeda = (valor) =>
  Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const numero = (valor) => Number(valor || 0).toLocaleString("pt-BR");

export const percentual = (valor, casas = 1) =>
  `${Number(valor || 0).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })}%`;

const pad = (n) => String(n).padStart(2, "0");

/** Converte "2026-11-26T16:30" (ou Date) em Date local. */
export const paraData = (valor) => (valor instanceof Date ? valor : new Date(valor));

export const dataBR = (valor) => {
  const d = paraData(valor);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const dataHoraBR = (valor) => {
  const d = paraData(valor);
  return `${dataBR(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** Date -> "aaaa-mm-dd" */
export const dataISO = (valor) => {
  const d = paraData(valor);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** Date -> "aaaa-mm-ddThh:mm" (formato usado pela API e pelos dados de exemplo) */
export const dataHoraISO = (valor) => {
  const d = paraData(valor);
  return `${dataISO(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** "aaaa-mm-dd" -> "dd/mm/aaaa" */
export const isoParaBR = (iso) => (iso ? iso.split("-").reverse().join("/") : "");

/** "dd/mm/aaaa" -> "aaaa-mm-dd" ou null se a data não existir (ex.: 31/02). */
export function brParaISO(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto || "");
  if (!m) return null;
  const [, dia, mes, ano] = m.map(Number);
  const d = new Date(ano, mes - 1, dia);
  if (d.getDate() !== dia || d.getMonth() !== mes - 1) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

/** Aplica a máscara dd/mm/aaaa enquanto o usuário digita. */
export function mascaraData(texto) {
  const v = String(texto).replace(/\D/g, "").slice(0, 8);
  return [v.slice(0, 2), v.slice(2, 4), v.slice(4)].filter(Boolean).join("/");
}

/** "189,90", "1.599,00" ou "189.90" -> 189.9 / 1599 / 189.9 (NaN se inválido) */
export function lerPreco(texto) {
  const bruto = String(texto ?? "").trim();
  // Com vírgula: ponto é separador de milhar. Sem vírgula: "189.90" usa ponto como decimal.
  const limpo = bruto.includes(",")
    ? bruto.replace(/\./g, "").replace(",", ".")
    : /^\d+\.\d{1,2}$/.test(bruto) ? bruto : bruto.replace(/\./g, "");
  if (limpo === "" || !/^\d+(\.\d{1,2})?$/.test(limpo)) return NaN;
  return Number(limpo);
}

export const precoParaTexto = (valor) => (valor === "" || valor == null ? "" : Number(valor).toFixed(2).replace(".", ","));

/** Número com sinal: +70, −26 ou 0. */
export const comSinal = (valor) => (valor > 0 ? `+${numero(valor)}` : valor < 0 ? `−${numero(Math.abs(valor))}` : "0");

export const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export const iniciais = (nome = "") =>
  nome.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
