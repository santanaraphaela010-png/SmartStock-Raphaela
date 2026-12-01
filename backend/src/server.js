// Ponto de entrada: sobe o servidor HTTP.
import { criarApp } from "./app.js";
import { config } from "./config/env.js";
import { pool } from "./config/db.js";

const app = criarApp();

const servidor = app.listen(config.porta, async () => {
  console.log(`SmartStock API rodando em http://localhost:${config.porta}`);
  console.log(`Documentação Swagger: http://localhost:${config.porta}/api-docs`);
  try {
    await pool.query("SELECT 1");
    console.log("Banco de dados PostgreSQL conectado.");
  } catch (erro) {
    console.error(`Não foi possível conectar ao PostgreSQL: ${erro.message}`);
  }
});

function encerrar() {
  servidor.close(() => pool.end().then(() => process.exit(0)));
}
process.on("SIGINT", encerrar);
process.on("SIGTERM", encerrar);
