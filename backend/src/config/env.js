// Lê e valida as variáveis de ambiente (arquivo .env, fora do GitHub).
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const emTeste = process.env.NODE_ENV === "test";

function obrigatoria(nome) {
  const valor = process.env[nome];
  if (!valor) throw new Error(`Variável de ambiente ${nome} não definida. Copie .env.example para .env e preencha os valores.`);
  return valor;
}

export const config = {
  emTeste,
  porta: Number(process.env.PORTA || process.env.PORT || 3000),
  databaseUrl: emTeste ? process.env.DATABASE_URL_TESTE || obrigatoria("DATABASE_URL") : obrigatoria("DATABASE_URL"),
  dbSsl: process.env.DB_SSL === "true",
  fusoHorario: process.env.FUSO_HORARIO || "America/Sao_Paulo",
  jwtSegredo: obrigatoria("JWT_SEGREDO"),
  jwtExpiracao: process.env.JWT_EXPIRACAO || "8h",
  corsOrigem: (process.env.CORS_ORIGEM || "http://localhost:5173")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  apiKeyIntegracao: process.env.API_KEY_INTEGRACAO || "",
  limiteLogin: Number(process.env.LIMITE_LOGIN || 20),
};
