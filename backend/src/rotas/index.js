// Todas as rotas da API, montadas em /api. Cada rota declara quem pode usá-la (RN12).
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { config } from "../config/env.js";
import { query } from "../config/db.js";
import { autenticar } from "../middlewares/autenticacao.js";
import { permitir, PERFIS } from "../middlewares/permissao.js";
import { ApiError } from "../utils/ApiError.js";
import * as auth from "../controllers/authController.js";
import * as produtos from "../controllers/produtosController.js";
import * as categorias from "../controllers/categoriasController.js";
import * as movimentacoes from "../controllers/movimentacoesController.js";
import * as dashboard from "../controllers/dashboardController.js";
import * as relatorios from "../controllers/relatoriosController.js";
import * as alertas from "../controllers/alertasController.js";
import * as usuarios from "../controllers/usuariosController.js";

const rotas = Router();

// ---------- Públicas ----------
rotas.get("/saude", async (_req, res) => {
  await query("SELECT 1");
  res.json({ status: "ok", banco: "conectado", horario: new Date().toISOString() });
});

const limiteLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.limiteLogin,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(new ApiError(429, "MUITAS_TENTATIVAS", "Muitas tentativas de login. Tente novamente em 15 minutos.")),
});
rotas.post("/auth/login", limiteLogin, auth.login);

// ---------- A partir daqui, só com login (JWT) ou chave de API ----------
rotas.use(autenticar);

rotas.get("/auth/me", permitir(PERFIS.TODOS), auth.eu);

rotas.get("/produtos", permitir(PERFIS.LEITURA), produtos.listar);
rotas.get("/produtos/:id", permitir(PERFIS.LEITURA), produtos.buscar);
rotas.post("/produtos", permitir(PERFIS.GESTAO), produtos.criar);
rotas.put("/produtos/:id", permitir(PERFIS.GESTAO), produtos.atualizar);
rotas.delete("/produtos/:id", permitir(PERFIS.GESTAO), produtos.excluir);

rotas.get("/categorias", permitir(PERFIS.LEITURA), categorias.listar);
rotas.get("/categorias/:id", permitir(PERFIS.LEITURA), categorias.buscar);
rotas.post("/categorias", permitir(PERFIS.GESTAO), categorias.criar);
rotas.put("/categorias/:id", permitir(PERFIS.GESTAO), categorias.atualizar);
rotas.delete("/categorias/:id", permitir(PERFIS.GESTAO), categorias.excluir);

rotas.get("/movimentacoes", permitir(PERFIS.LEITURA), movimentacoes.listar);
rotas.get("/movimentacoes/:id", permitir(PERFIS.LEITURA), movimentacoes.buscar);
rotas.post("/movimentacoes", permitir(PERFIS.TODOS), movimentacoes.registrar);

rotas.get("/dashboard", permitir(PERFIS.LEITURA), dashboard.resumo);
rotas.get("/dashboard/indicadores", permitir(PERFIS.LEITURA), dashboard.indicadores);
rotas.get("/dashboard/movimentacoes-mensais", permitir(PERFIS.LEITURA), dashboard.movimentacoesMensais);
rotas.get("/dashboard/valor-por-categoria", permitir(PERFIS.LEITURA), dashboard.valorPorCategoria);
rotas.get("/dashboard/estoque-baixo", permitir(PERFIS.LEITURA), dashboard.estoqueBaixo);
rotas.get("/dashboard/ultimas-movimentacoes", permitir(PERFIS.LEITURA), dashboard.ultimasMovimentacoes);

rotas.get("/relatorios/posicao-estoque", permitir(PERFIS.RELATORIOS), relatorios.posicaoEstoque);
rotas.get("/relatorios/movimentacoes", permitir(PERFIS.RELATORIOS), relatorios.movimentacoes);
rotas.get("/relatorios/reposicao", permitir(PERFIS.RELATORIOS), relatorios.reposicao);
rotas.get("/relatorios/valor-por-categoria", permitir(PERFIS.RELATORIOS), relatorios.valorPorCategoria);

rotas.get("/alertas", permitir(PERFIS.LEITURA), alertas.listar);
rotas.patch("/alertas/:id/notificado", permitir(["ADMIN", "GESTOR", "INTEGRACAO"]), alertas.marcarNotificado);

// A lista de usuários é lida por todos: o histórico mostra quem registrou cada movimentação.
rotas.get("/usuarios", permitir(PERFIS.TODOS), usuarios.listar);
rotas.get("/usuarios/:id", permitir(PERFIS.ADMIN), usuarios.buscar);
rotas.post("/usuarios", permitir(PERFIS.ADMIN), usuarios.criar);
rotas.put("/usuarios/:id", permitir(PERFIS.ADMIN), usuarios.atualizar);

export default rotas;
