// Conexão com o PostgreSQL (biblioteca pg) e utilitário de transação.
import pg from "pg";
import { config } from "./env.js";

// Datas: TIMESTAMP e DATE voltam como texto, sem conversão de fuso pelo Node.
pg.types.setTypeParser(1114, (v) => v); // timestamp
pg.types.setTypeParser(1082, (v) => v); // date
// Números: NUMERIC (preço, valor) e BIGINT (COUNT, SUM) viram number do JavaScript.
pg.types.setTypeParser(1700, (v) => (v === null ? null : Number(v)));
pg.types.setTypeParser(20, (v) => (v === null ? null : Number(v)));

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: config.dbSsl ? { rejectUnauthorized: false } : undefined,
  // Todas as conexões usam o fuso do Brasil: CURRENT_TIMESTAMP e "mês atual" ficam corretos.
  options: `-c timezone=${config.fusoHorario}`,
  max: 10,
});

/** Executa uma consulta parametrizada ($1, $2...) — nunca concatene valores no SQL. */
export const query = (texto, parametros) => pool.query(texto, parametros);

/** Executa `fn(cliente)` dentro de BEGIN/COMMIT; qualquer erro desfaz tudo (ROLLBACK). */
export async function transacao(fn) {
  const cliente = await pool.connect();
  try {
    await cliente.query("BEGIN");
    const resultado = await fn(cliente);
    await cliente.query("COMMIT");
    return resultado;
  } catch (erro) {
    await cliente.query("ROLLBACK");
    throw erro;
  } finally {
    cliente.release();
  }
}
