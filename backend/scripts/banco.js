// Cria as tabelas e carrega os dados de exemplo usando os scripts de database/.
//   npm run db:setup  → cria o banco (se não existir), as tabelas e os dados (só se ainda não existirem)
//   npm run db:reset  → APAGA tudo e recria do zero (cuidado!)
//   --teste           → usa DATABASE_URL_TESTE (usado pelo npm test)
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import dotenv from "dotenv";
import pg from "pg";

dotenv.config({ quiet: true });

const args = process.argv.slice(2);
const resetar = args.includes("--reset");
const teste = args.includes("--teste");
const url = teste ? process.env.DATABASE_URL_TESTE : process.env.DATABASE_URL;
if (!url) {
  console.error(`Defina ${teste ? "DATABASE_URL_TESTE" : "DATABASE_URL"} no arquivo .env (veja .env.example).`);
  process.exit(1);
}

const pastaDatabase = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../database");
const lerSql = (arquivo) => readFile(path.join(pastaDatabase, arquivo), "utf8");
const ssl = process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined;
// Mesmo fuso da API: datas automáticas (CURRENT_TIMESTAMP) no horário do Brasil.
const options = `-c timezone=${process.env.FUSO_HORARIO || "America/Sao_Paulo"}`;

/** Cria o banco se ele ainda não existir (conectando no banco "postgres"). */
async function garantirBanco() {
  const alvo = new URL(url);
  const nome = decodeURIComponent(alvo.pathname.slice(1));
  const admin = new URL(url);
  admin.pathname = "/postgres";
  const cliente = new pg.Client({ connectionString: admin.toString(), ssl });
  try {
    await cliente.connect();
    const { rowCount } = await cliente.query("SELECT 1 FROM pg_database WHERE datname = $1", [nome]);
    if (!rowCount) {
      await cliente.query(`CREATE DATABASE "${nome.replace(/"/g, '""')}"`);
      console.log(`Banco "${nome}" criado.`);
    }
  } catch (erro) {
    // Em serviços na nuvem o banco já existe e o usuário pode não ter acesso ao banco "postgres".
    if (!teste) console.log(`Aviso: não foi possível verificar/criar o banco automaticamente (${erro.message}).`);
  } finally {
    await cliente.end().catch(() => {});
  }
}

async function main() {
  await garantirBanco();
  const cliente = new pg.Client({ connectionString: url, ssl, options });
  await cliente.connect();
  try {
    if (resetar) {
      await cliente.query("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
      console.log("Tabelas antigas removidas.");
    }
    const { rows } = await cliente.query("SELECT to_regclass('public.produtos') IS NOT NULL AS existe");
    if (rows[0].existe) {
      console.log("As tabelas já existem. Use npm run db:reset para recriar do zero.");
      return;
    }
    await cliente.query(await lerSql("schema.sql"));
    console.log("Tabelas, triggers e views criadas (database/schema.sql).");
    await cliente.query(await lerSql("seed.sql"));
    const { rows: r } = await cliente.query("SELECT (SELECT COUNT(*) FROM produtos) AS produtos, (SELECT COUNT(*) FROM movimentacoes) AS movimentacoes");
    console.log(`Dados de exemplo carregados: ${r[0].produtos} produtos e ${r[0].movimentacoes} movimentações (database/seed.sql).`);
  } finally {
    await cliente.end();
  }
}

main().catch((erro) => {
  console.error(`Erro ao preparar o banco: ${erro.message}`);
  process.exit(1);
});
