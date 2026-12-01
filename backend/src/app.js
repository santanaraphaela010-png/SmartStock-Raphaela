// Monta a aplicação Express: segurança, CORS, JSON, documentação Swagger, rotas e erros.
import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { config } from "./config/env.js";
import { especificacao } from "./docs/openapi.js";
import { cssSwagger } from "./docs/tema-swagger.js";
import { rotaNaoEncontrada, tratarErros } from "./middlewares/erros.js";
import rotas from "./rotas/index.js";

export function criarApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(
    cors({
      origin: config.corsOrigem,
      exposedHeaders: ["Location", "X-Total-Count", "X-Pagina", "X-Limite", "X-Total-Paginas"],
    }),
  );
  app.use(express.json({ limit: "100kb" }));

  // Documentação interativa (Swagger UI) e especificação OpenAPI em JSON
  app.get("/api-docs.json", (_req, res) => res.json(especificacao));
  app.use(
    "/api-docs",
    helmet({ contentSecurityPolicy: false }),
    swaggerUi.serve,
    swaggerUi.setup(especificacao, {
      customSiteTitle: "SmartStock API — Documentação",
      customCss: cssSwagger,
      swaggerOptions: { persistAuthorization: true, docExpansion: "list", tagsSorter: "alpha" },
    }),
  );
  app.get("/", (_req, res) => res.redirect("/api-docs"));

  app.use("/api", helmet(), rotas);

  app.use(rotaNaoEncontrada);
  app.use(tratarErros);
  return app;
}
