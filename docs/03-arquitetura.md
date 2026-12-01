# 3. Arquitetura da Solução — SmartStock

## 3.1 Visão geral

O SmartStock usa uma **arquitetura em 3 camadas**. Cada camada tem uma responsabilidade e só conversa com a vizinha:

1. **Apresentação (Front-end):** o que o usuário vê e usa no navegador.
2. **Aplicação (Back-end / API REST):** regras de negócio, segurança e acesso aos dados.
3. **Dados (PostgreSQL):** armazenamento e integridade das informações.

A quarta área do diagrama mostra **onde entram a automação (N8N) e o Agente de IA** no Dia 9. Eles se conectam **somente pela API**, nunca direto no banco, o que mantém a segurança e reaproveita as mesmas regras de negócio.

![Fluxograma da arquitetura](img/01-arquitetura.png)

> Arquivo editável: [`diagramas/01-arquitetura.svg`](../diagramas/01-arquitetura.svg), que pode ser aberto no navegador ou importado no Figma.

## 3.2 Componentes e tecnologias

| Camada | Componente | Tecnologia sugerida | Responsabilidade |
|---|---|---|---|
| — | Usuário | Navegador (Chrome, Edge, Firefox ou Safari) | Acessa o sistema por HTTPS |
| 1 · Apresentação | Front-end Web | HTML, CSS e JavaScript (ou React + Vite) | Telas, validações de formulário, chamadas à API com `fetch` e guarda do token JWT |
| 2 · Aplicação | API REST | Node.js + Express | Rotas `/api/...`, autenticação JWT, permissões por perfil, validação e regras de negócio |
| 2 · Aplicação | Segurança | `jsonwebtoken`, `bcrypt`, `helmet`, `cors` | Login, hash de senhas e cabeçalhos de segurança |
| 3 · Dados | Banco relacional | PostgreSQL + biblioteca `pg` | Tabelas, triggers, views e transações |
| 4 · Integração (Dia 9) | N8N | N8N (nuvem ou Docker) | Webhooks, agendamentos, e-mail e WhatsApp, nó *AI Agent* |
| 4 · Integração (Dia 9) | Agente de IA | LLM (ex.: Claude ou GPT) com ferramentas | Responder perguntas sobre o estoque consultando a API |

## 3.3 Como as camadas se comunicam

| De → Para | Protocolo / formato | Exemplo |
|---|---|---|
| Usuário → Front-end | HTTPS | Acessa `https://smartstock.empresa.com` |
| Front-end → API | HTTP + JSON, cabeçalho `Authorization: Bearer <token>` | `POST /api/movimentacoes` |
| API → Banco | SQL parametrizado (biblioteca `pg`) | `INSERT INTO movimentacoes ... VALUES ($1, $2, $3)` |
| API → N8N (Dia 9) | Webhook HTTP POST + JSON | evento `alerta.criado` |
| N8N / Agente de IA → API (Dia 9) | HTTP + JSON com chave de API | `GET /api/alertas?status=ABERTO` |

**Exemplo de requisição e resposta**

```http
POST /api/movimentacoes
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json

{ "produtoId": 7, "tipo": "SAIDA", "quantidade": 3, "data": "2026-11-26", "observacao": "Venda" }
```

Resposta de sucesso (o SSD tinha 4 unidades e ficou com 1):

```http
HTTP/1.1 201 Created
Content-Type: application/json

{ "id": 240, "produtoId": 7, "tipo": "SAIDA", "quantidade": 3, "saldoAtual": 1,
  "situacao": "ESTOQUE BAIXO", "alertaAberto": true }
```

Resposta de erro (se a mesma saída pedisse 6 unidades):

```http
HTTP/1.1 422 Unprocessable Entity
Content-Type: application/json

{ "erro": "ESTOQUE_INSUFICIENTE", "mensagem": "Estoque insuficiente. Saldo disponível: 4 un." }
```

## 3.4 Endpoints da API (planejados no Dia 6, implementados no Dia 8)

> **Dia 8:** a API foi implementada em [`backend/`](../backend/) e a lista completa e atualizada das rotas está no Swagger (`http://localhost:3000/api-docs`) e no [`backend/README.md`](../backend/README.md). Ficaram para o Dia 9: `POST /api/ia/chat`, `GET/PUT /api/configuracoes` e a exportação dos relatórios em PDF/Excel pela API (hoje o front-end já exporta CSV e PDF no navegador). Foram acrescentadas `GET /api/dashboard` (tudo do Dashboard em uma chamada) e as rotas `/api/dashboard/estoque-baixo` e `/api/dashboard/ultimas-movimentacoes`.

| Método | Rota | Descrição | Perfis |
|---|---|---|---|
| POST | `/api/auth/login` | Autentica e devolve o token JWT | público |
| GET | `/api/auth/me` | Dados do usuário logado | todos |
| GET | `/api/produtos?busca=&categoria=&situacao=` | Lista produtos com filtros | todos |
| GET | `/api/produtos/:id` | Detalhe do produto | todos |
| POST | `/api/produtos` | Cadastra produto (+ entrada "Estoque inicial") | Admin, Gestor |
| PUT | `/api/produtos/:id` | Atualiza produto (exceto quantidade) | Admin, Gestor |
| DELETE | `/api/produtos/:id` | Exclui, ou inativa se tiver histórico | Admin, Gestor |
| GET | `/api/categorias` | Lista categorias | todos |
| POST / PUT / DELETE | `/api/categorias[/:id]` | Gerencia categorias | Admin, Gestor |
| GET | `/api/movimentacoes?tipo=&produto=&inicio=&fim=` | Histórico com filtros | todos |
| POST | `/api/movimentacoes` | Registra entrada ou saída | todos |
| GET | `/api/dashboard/indicadores` | Cards do dashboard | todos |
| GET | `/api/dashboard/movimentacoes-mensais?meses=6` | Dados do gráfico | todos |
| GET | `/api/relatorios/posicao-estoque` | Relatório de posição | Admin, Gestor |
| GET | `/api/relatorios/movimentacoes?inicio=&fim=` | Movimentações por período | Admin, Gestor |
| GET | `/api/relatorios/reposicao` | Produtos para repor + sugestão de compra | Admin, Gestor |
| GET | `/api/relatorios/valor-por-categoria` | Valor por categoria | Admin, Gestor |
| GET | as 4 rotas acima com `?formato=pdf` ou `?formato=xlsx` | Exportação do relatório | Admin, Gestor |
| GET | `/api/alertas?status=ABERTO` | Alertas de reposição | todos + N8N |
| PATCH | `/api/alertas/:id/notificado` | N8N marca o alerta como avisado | N8N (chave de API) |
| GET / POST / PUT | `/api/usuarios[/:id]` | Gerencia usuários | Admin |
| GET / PUT | `/api/configuracoes` | Regras de alerta e integrações | Admin |
| POST | `/api/ia/chat` | Pergunta ao assistente de IA (Dia 9) | todos |

**Códigos HTTP usados:** 200 OK · 201 Created · 400 dados inválidos · 401 não autenticado · 403 sem permissão · 404 não encontrado · 409 conflito (ex.: SKU duplicado) · 422 regra de negócio violada (ex.: estoque insuficiente) · 500 erro interno.

## 3.5 Integração futura com IA e N8N (Dia 9)

O diagrama marca com **linhas tracejadas roxas** os pontos de integração. São três fluxos:

**① Assistente de IA (chat)**

1. O usuário digita uma pergunta no painel *Assistente IA* do front-end.
2. O front-end chama `POST /api/ia/chat`.
3. A API repassa a pergunta para um **webhook do N8N**, onde um nó **AI Agent** usa um LLM.
4. O agente tem **ferramentas** (nós *HTTP Request*) que chamam a API, como `GET /api/produtos` e `GET /api/relatorios/reposicao`.
5. A resposta volta pelo mesmo caminho e aparece no chat.

**② Alerta de reposição automático**

1. Uma saída deixa o produto no estoque mínimo e o trigger cria o alerta.
2. A API envia `POST <webhook N8N>` com o evento `alerta.criado` (produto, saldo, mínimo e sugestão de compra).
3. O N8N envia e-mail ou WhatsApp ao gestor e chama `PATCH /api/alertas/:id/notificado`.

**③ Resumo diário**

1. Um nó *Schedule Trigger* do N8N roda todos os dias às 08:00.
2. Chama `GET /api/relatorios/reposicao` e envia o resumo dos alertas abertos aos gestores.

**Eventos que a API envia ao webhook do N8N** (configuráveis na tela Configurações → Integrações):

| Evento | Quando acontece | Uso no N8N |
|---|---|---|
| `alerta.criado` | Um produto fica no estoque mínimo ou abaixo dele | Avisar o gestor por e-mail ou WhatsApp |
| `alerta.resolvido` | Uma entrada normaliza o estoque | Avisar que a reposição chegou |
| `movimentacao.registrada` | Qualquer entrada ou saída | Registros e integrações futuras |
| `produto.criado` | Um novo produto é cadastrado | Avisar a equipe de compras |

**Exemplo do evento enviado ao N8N:**

```json
{
  "evento": "alerta.criado",
  "dataHora": "2026-11-26T16:30:00-03:00",
  "produto": { "id": 7, "sku": "ARM-001", "nome": "SSD 480GB SATA" },
  "quantidadeAtual": 4,
  "estoqueMinimo": 10,
  "sugestaoCompra": 16
}
```

> **Por que pela API e não direto no banco?** Assim o N8N e a IA respeitam as mesmas permissões e regras de negócio, e a chave de API pode ser revogada a qualquer momento sem expor a senha do banco.

## 3.6 Segurança

- Senhas com **bcrypt** e nunca devolvidas pela API.
- **JWT** com validade de 8 horas, enviado no cabeçalho `Authorization`.
- **Middleware de permissão** por perfil em cada rota (RN12).
- **Validação no back-end**, sem confiar só no front-end.
- **Consultas parametrizadas** contra SQL injection.
- **HTTPS**, CORS restrito ao domínio do front-end e cabeçalhos de segurança (`helmet`).
- **Chave de API** separada para o N8N e o agente de IA.
- Variáveis sensíveis (senha do banco, segredo do JWT) em arquivo `.env`, **fora do GitHub**.

## 3.7 Estrutura de pastas (front-end feito no Dia 7; back-end feito no Dia 8)

```
smartstock/
├── frontend/                # Dia 7 — React + Vite (detalhes em frontend/README.md)
│   ├── src/pages/           # login, dashboard, produtos, movimentacoes, relatorios, configuracoes
│   ├── src/components/      # biblioteca de componentes (ui/), layout, gráficos
│   ├── src/services/api.js  # acesso aos dados: demonstração ou API real (VITE_API_URL)
│   ├── src/context/         # sessão, dados do estoque, avisos e tema
│   └── src/styles/          # design tokens, componentes e animações
├── backend/                 # Dia 8
│   ├── src/
│   │   ├── app.js           # Express + middlewares
│   │   ├── config/db.js     # conexão PostgreSQL (pg)
│   │   ├── middlewares/     # autenticacao.js, permissao.js, erros.js
│   │   ├── rotas/index.js   # todas as rotas e a permissão de cada uma
│   │   ├── controllers/     # auth, produtos, categorias, movimentacoes, dashboard, relatorios, alertas, usuarios
│   │   ├── services/        # regras de negócio e SQL
│   │   ├── validacoes/      # validação dos dados de entrada
│   │   └── docs/openapi.js  # documentação Swagger
│   ├── tests/               # testes automatizados da API
│   ├── .env.example
│   └── package.json
├── database/                # Dia 6 (este repositório)
├── docs/                    # Dia 6 (este repositório)
├── prototipo/               # Dia 6: referência visual para o front-end
└── n8n/                     # Dia 9: workflows exportados em JSON
```

## 3.8 Fluxo de navegação entre as telas

![Fluxo de navegação](img/06-fluxo-navegacao.png)
