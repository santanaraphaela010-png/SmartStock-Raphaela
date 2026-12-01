// Gera uma cópia estática da documentação Swagger em ../swagger/ (publicada no GitHub Pages).
// Assim a documentação pode ser vista por um link, mesmo sem a API estar rodando.
//   npm run docs:exportar
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { especificacao } from "../src/docs/openapi.js";
import { cssSwagger } from "../src/docs/tema-swagger.js";

const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../swagger");
await mkdir(pasta, { recursive: true });
await writeFile(path.join(pasta, "openapi.json"), `${JSON.stringify(especificacao, null, 2)}\n`);
await writeFile(
  path.join(pasta, "index.html"),
  `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>SmartStock API — Documentação Swagger</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui.css" />
  <style>
    body { margin: 0; background: #fafafa; }
    .aviso { font: 14px/1.5 system-ui, sans-serif; background: #f4eefc; color: #1f1233; padding: 10px 16px; border-bottom: 1px solid #ddd0f0; }
    ${cssSwagger}
    .aviso code { background: #fff; padding: 1px 5px; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="aviso">
    Documentação estática da <b>SmartStock API</b>. Para usar o botão <i>Try it out</i>, rode a API localmente
    (<code>cd backend &amp;&amp; npm install &amp;&amp; npm run dev</code>) — as requisições vão para <code>http://localhost:3000</code>.
  </div>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-bundle.js"></script>
  <script>
    window.ui = SwaggerUIBundle({
      url: "openapi.json",
      dom_id: "#swagger-ui",
      docExpansion: "list",
      tagsSorter: "alpha",
      persistAuthorization: true,
    });
  </script>
</body>
</html>
`,
);
console.log(`Documentação exportada para ${path.relative(process.cwd(), pasta)}/ (index.html + openapi.json).`);
