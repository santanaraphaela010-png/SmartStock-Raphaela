# SmartStock — API REST (Dia 8)

API REST da plataforma **SmartStock**, feita com **Node.js + Express** e integrada a um banco **PostgreSQL**. Ela implementa toda a lógica de negócio do estoque (produtos, movimentações, alertas, dashboard e relatórios) e é consumida pelo front-end React do Dia 7.

```
Usuário → Front-end (React) → HTTP/JSON + JWT → API REST (Express) → SQL parametrizado → PostgreSQL
```

![Swagger da API](capturas/01-swagger-visao-geral.png)

## Como rodar

Requisitos: [Node.js](https://nodejs.org) 18+ e [PostgreSQL](https://www.postgresql.org/download/) 14+.

```bash
cd backend
npm install
cp .env.example .env        # no Windows: copy .env.example .env
```

Abra o `.env` e ajuste `DATABASE_URL` (usuário e senha do seu PostgreSQL) e `JWT_SEGREDO` (um texto longo e aleatório). Depois:

```bash
npm run db:setup            # cria o banco "smartstock", as tabelas e carrega os dados de exemplo
npm run dev                 # sobe a API em http://localhost:3000 (reinicia ao salvar arquivos)
```

- **API:** `http://localhost:3000/api`
- **Documentação Swagger:** `http://localhost:3000/api-docs` (JSON em `/api-docs.json`)
- **Saúde:** `http://localhost:3000/api/saude`

Usuários de teste (senha `SmartStock@2026`): `santanaraphaela010@gmail.com` (Administrador), `carlos.lima@smartstock.com` (Gestor) e `beatriz.rocha@smartstock.com` (Operador).

### Ligar o front-end na API

Em outro terminal:

```bash
cd frontend
echo "VITE_API_URL=http://localhost:3000" > .env
npm install
npm run dev
```

Abra `http://localhost:5173`. Sem `VITE_API_URL` o front-end continua no modo demonstração (dados no navegador).

### Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | API com recarga automática |
| `npm start` | API em modo normal (produção) |
| `npm run db:setup` | Cria banco, tabelas e dados de exemplo (só se ainda não existirem) |
| `npm run db:reset` | **Apaga tudo** e recria as tabelas e os dados de exemplo |
| `npm test` | Recria o banco de **teste** (`DATABASE_URL_TESTE`) e roda os 55 testes automatizados |
| `npm run docs:exportar` | Gera a cópia estática do Swagger em `../swagger/` (publicada no GitHub Pages) |

## Estrutura

```
backend/
├── src/
│   ├── server.js            # sobe o servidor HTTP
│   ├── app.js               # Express: CORS, helmet, JSON, Swagger, rotas e erros
│   ├── config/              # env.js (variáveis do .env) · db.js (pool do PostgreSQL e transações)
│   ├── rotas/index.js       # todas as rotas + permissão de cada uma (RN12)
│   ├── controllers/         # recebem a requisição, validam e respondem
│   ├── services/            # regras de negócio e SQL (produtos, movimentações, dashboard...)
│   ├── validacoes/          # validação dos dados de entrada (RN08, RN09...)
│   ├── middlewares/         # autenticacao.js (JWT / chave de API) · permissao.js · erros.js
│   ├── utils/               # ApiError, conversão banco → JSON, paginação
│   └── docs/openapi.js      # especificação Swagger (OpenAPI 3) de todas as rotas
├── scripts/                 # banco.js (setup/reset) · exportar-swagger.js
├── tests/                   # testes automatizados (node:test + supertest)
├── capturas/                # capturas de tela da documentação Swagger
└── .env.example             # modelo das variáveis de ambiente
```

O banco usa os scripts de [`../database/`](../database/) (feitos no Dia 6): `schema.sql` (tabelas, triggers e views) e `seed.sql` (dados de exemplo).

## Rotas

Todas as rotas estão documentadas no Swagger, com exemplos e botão *Try it out*. Um teste automatizado garante que **nenhuma rota fica sem documentação**.

| Método | Rota | Descrição | Perfis |
|---|---|---|---|
| GET | `/api/saude` | API e banco no ar | público |
| POST | `/api/auth/login` | Login → token JWT (8 h) | público |
| GET | `/api/auth/me` | Usuário logado | todos |
| GET | `/api/produtos?busca=&categoria=&situacao=&ordenar=&ordem=&pagina=&limite=` | Lista e **pesquisa** produtos | todos |
| GET | `/api/produtos/:id` | Detalhe | todos |
| POST | `/api/produtos` | **Cadastra** (quantidade inicial vira entrada "Estoque inicial") | Admin, Gestor |
| PUT | `/api/produtos/:id` | **Atualiza** (a quantidade só muda por movimentação) | Admin, Gestor |
| DELETE | `/api/produtos/:id` | **Exclui** (ou inativa, se tiver histórico) | Admin, Gestor |
| GET | `/api/categorias` · `/api/categorias/:id` | Lista / detalhe | todos |
| POST · PUT · DELETE | `/api/categorias[/:id]` | Gerencia categorias (não exclui com produtos) | Admin, Gestor |
| GET | `/api/movimentacoes?tipo=&produto=&usuario=&inicio=&fim=&pagina=&limite=` | **Histórico** de movimentações | todos |
| GET | `/api/movimentacoes/:id` | Detalhe | todos |
| POST | `/api/movimentacoes` | Registra **entrada ou saída** e atualiza o saldo | todos |
| GET | `/api/dashboard` | Tudo do Dashboard em uma chamada | todos |
| GET | `/api/dashboard/indicadores` | Total de produtos, quantidade em estoque, valor, estoque baixo, movimentações do mês | todos |
| GET | `/api/dashboard/movimentacoes-mensais?meses=6` | Gráfico entradas x saídas | todos |
| GET | `/api/dashboard/valor-por-categoria` | Valor por categoria | todos |
| GET | `/api/dashboard/estoque-baixo` | **Produtos com estoque baixo** + sugestão de compra | todos |
| GET | `/api/dashboard/ultimas-movimentacoes?limite=6` | **Últimas movimentações** | todos |
| GET | `/api/relatorios/posicao-estoque` | Posição de estoque | Admin, Gestor |
| GET | `/api/relatorios/movimentacoes?inicio=&fim=` | Movimentações por período | Admin, Gestor |
| GET | `/api/relatorios/reposicao?multiplicador=2` | Reposição com custo estimado | Admin, Gestor |
| GET | `/api/relatorios/valor-por-categoria` | Valor por categoria com percentual | Admin, Gestor |
| GET | `/api/alertas?status=ABERTO&notificado=false` | Alertas de reposição | todos + N8N |
| PATCH | `/api/alertas/:id/notificado` | N8N marca o alerta como avisado | Admin, Gestor, N8N |
| GET | `/api/usuarios` | Lista usuários (sem senha) | todos |
| GET · POST · PUT | `/api/usuarios[/:id]` | Gerencia usuários | Admin |

**Paginação (opcional):** com `?pagina=` ou `?limite=` a resposta continua sendo uma lista, e o total vem nos cabeçalhos `X-Total-Count`, `X-Pagina`, `X-Limite` e `X-Total-Paginas`. Sem esses parâmetros, a API devolve todos os registros (é assim que o front-end carrega os dados).

**Exemplo:**

```http
POST /api/movimentacoes
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json

{ "produtoId": 7, "tipo": "SAIDA", "quantidade": 1, "observacao": "Venda balcão" }
```

```json
201 Created
{ "id": 240, "produtoId": 7, "produto": "SSD 480GB SATA", "tipo": "SAIDA", "quantidade": 1,
  "data": "2026-12-01T15:34", "usuario": "Carlos Lima", "saldoAnterior": 4, "saldoAtual": 3,
  "situacao": "ESTOQUE_BAIXO", "alertaAberto": true }
```

## Regras de negócio implementadas

| Regra | Onde |
|---|---|
| RN01 — quantidade só muda por movimentação (PUT com `quantidade` → 400) | `services/produtosService.js` + trigger `fn_aplicar_movimentacao` |
| RN02 — saída maior que o saldo → **422 ESTOQUE_INSUFICIENTE**; o produto é travado (`FOR UPDATE`) para evitar saldo negativo em requisições simultâneas | `services/movimentacoesService.js` + trigger |
| RN03 — situação NORMAL / ESTOQUE_BAIXO / SEM_ESTOQUE | `utils/formatos.js` |
| RN04 — alerta de reposição aberto/resolvido automaticamente | trigger `fn_verificar_estoque_minimo` |
| RN05 — produto inativo não aparece nas listagens nem pode ser movimentado | services |
| RN06 — excluir produto com histórico → inativa; sem histórico → exclui | `produtosService.excluir` |
| RN07 — sugestão de compra = multiplicador × mínimo − quantidade | `dashboardService.estoqueBaixo` |
| RN08 — nome 3–120, SKU único (em maiúsculas), categoria existente, preço ≥ 0, mínimo inteiro ≥ 0 | `validacoes/produtos.js` |
| RN09 — quantidade inteira > 0, data válida e não futura; movimentações não podem ser alteradas | `validacoes/movimentacoes.js` + trigger |
| RN10 — quantidade inicial vira entrada "Estoque inicial" (na mesma transação) | `produtosService.criar` |
| RN11 — valor em estoque = quantidade × preço | services |
| RN12 — permissões por perfil em cada rota | `rotas/index.js` + `middlewares/permissao.js` |

## Tratamento de erros

Todo erro sai no mesmo formato, que o front-end já sabe exibir:

```json
{ "erro": "DADOS_INVALIDOS", "mensagem": "Informe o nome (mínimo 3 caracteres).",
  "detalhes": { "nome": "Informe o nome (mínimo 3 caracteres).", "preco": "Informe um preço maior ou igual a 0." } }
```

| Código HTTP | Quando | Exemplos de `erro` |
|---|---|---|
| 400 | Dados inválidos, JSON malformado, ID inválido | `DADOS_INVALIDOS`, `JSON_INVALIDO` |
| 401 | Sem token, token inválido/expirado, login errado | `NAO_AUTENTICADO`, `CREDENCIAIS_INVALIDAS` |
| 403 | Perfil sem permissão | `SEM_PERMISSAO` |
| 404 | Registro ou rota inexistente | `NAO_ENCONTRADO`, `ROTA_NAO_ENCONTRADA` |
| 409 | Duplicidade ou registro em uso | `SKU_DUPLICADO`, `CATEGORIA_DUPLICADA`, `EMAIL_DUPLICADO`, `CATEGORIA_EM_USO` |
| 422 | Regra de negócio | `ESTOQUE_INSUFICIENTE`, `PRODUTO_INATIVO` |
| 429 | Muitas tentativas de login | `MUITAS_TENTATIVAS` |
| 500 / 503 | Erro inesperado / banco fora do ar | `ERRO_INTERNO`, `BANCO_INDISPONIVEL` |

Erros do PostgreSQL também são traduzidos (ex.: violação de `UNIQUE` → 409, exceção de trigger → 422), então a regra vale mesmo se duas requisições chegarem ao mesmo tempo.

## Segurança

- Senhas com **bcrypt**; o hash nunca sai da API.
- **JWT** (8 h) no cabeçalho `Authorization`; a cada requisição a API confere se o usuário continua ativo.
- **Chave de API** (`X-API-Key`) separada para o N8N e o agente de IA do Dia 9, só com leitura e alertas.
- **Consultas parametrizadas** (`$1, $2...`) em todo o SQL; filtros de ordenação só por lista permitida.
- `helmet` (cabeçalhos de segurança), **CORS** restrito ao front-end, limite de tentativas de login e corpo JSON limitado a 100 KB.
- `.env` fora do GitHub (veja `.env.example`).

## Testes

```bash
npm test
```

55 testes (node:test + supertest) rodando contra um PostgreSQL de verdade: login e token expirado, permissões por perfil, CRUD e pesquisa de produtos, paginação, entradas e saídas, estoque insuficiente, movimentações simultâneas, alertas, categorias, usuários, indicadores do Dashboard conferidos com os dados de exemplo e a garantia de que **toda rota está no Swagger**.

## Capturas da documentação

| | |
|---|---|
| ![](capturas/01-swagger-visao-geral.png) Visão geral | ![](capturas/03-swagger-login-token-jwt.png) Login devolvendo o token JWT |
| ![](capturas/06-swagger-movimentacao-201.png) Saída registrada (201) | ![](capturas/07-swagger-estoque-insuficiente-422.png) Estoque insuficiente (422) |
| ![](capturas/05-swagger-produtos-pesquisa.png) Pesquisa de produtos | ![](capturas/08-swagger-dashboard-indicadores.png) Indicadores do Dashboard |

Todas as rotas: [`capturas/02-swagger-todas-as-rotas.png`](capturas/02-swagger-todas-as-rotas.png) · Autorização: [`04`](capturas/04-swagger-autorizado.png) · Schemas: [`09`](capturas/09-swagger-schemas.png).
