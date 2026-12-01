// Especificação OpenAPI 3 (Swagger) de TODAS as rotas da API.
// Vista em http://localhost:3000/api-docs · JSON em http://localhost:3000/api-docs.json

const ref = (nome) => ({ $ref: `#/components/schemas/${nome}` });
const lista = (nome) => ({ type: "array", items: ref(nome) });
const json = (schema, exemplo) => ({ "application/json": { schema, ...(exemplo && { example: exemplo }) } });
const ok = (descricao, schema, exemplo) => ({ description: descricao, content: json(schema, exemplo) });
const erro = (nome) => ({ $ref: `#/components/responses/${nome}` });
const caminhoId = (descricao = "ID do registro") => ({ name: "id", in: "path", required: true, description: descricao, schema: { type: "integer", minimum: 1 } });
const consulta = (name, description, schema, example) => ({ name, in: "query", required: false, description, schema, ...(example !== undefined && { example }) });

const paginacao = [
  consulta("pagina", "Número da página (ativa a paginação). Sem `pagina` e `limite`, devolve todos os registros.", { type: "integer", minimum: 1 }),
  consulta("limite", "Registros por página (padrão 20, máximo 100).", { type: "integer", minimum: 1, maximum: 100 }),
];
const cabecalhosPaginacao = {
  "X-Total-Count": { description: "Total de registros (só com paginação)", schema: { type: "integer" } },
  "X-Pagina": { description: "Página atual", schema: { type: "integer" } },
  "X-Limite": { description: "Registros por página", schema: { type: "integer" } },
  "X-Total-Paginas": { description: "Total de páginas", schema: { type: "integer" } },
};

const comuns = { 401: erro("NaoAutenticado"), 500: erro("ErroInterno") };
const escrita = { ...comuns, 400: erro("DadosInvalidos"), 403: erro("SemPermissao") };

const exemploProduto = {
  id: 7, nome: "SSD 480GB SATA", sku: "ARM-001", descricao: "", categoriaId: 3, categoria: "Armazenamento",
  quantidade: 4, estoqueMinimo: 10, preco: 219.9, valorEmEstoque: 879.6, situacao: "ESTOQUE_BAIXO",
  ativo: true, dataCadastro: "2026-06-01", dataAtualizacao: "2026-11-26T15:10",
};
const exemploMovimentacao = {
  id: 240, produtoId: 7, produto: "SSD 480GB SATA", sku: "ARM-001", tipo: "SAIDA", quantidade: 3,
  data: "2026-11-26T16:30", usuarioId: 3, usuario: "Beatriz Rocha", observacao: "Venda",
};

export const especificacao = {
  openapi: "3.0.3",
  info: {
    title: "SmartStock API",
    version: "1.0.0",
    description: [
      "API REST da plataforma **SmartStock — Gestão Inteligente de Estoque** (Projeto Integrador, Dia 8).",
      "",
      "**Como testar aqui:** abra `POST /api/auth/login`, clique em *Try it out* e envie o exemplo. Copie o `token` da resposta,",
      "clique em **Authorize** (cadeado, no topo) e cole o token. A partir daí todas as rotas podem ser testadas.",
      "",
      "Usuários de teste (senha `SmartStock@2026`): `santanaraphaela010@gmail.com` (Administrador), `carlos.lima@smartstock.com` (Gestor) e `beatriz.rocha@smartstock.com` (Operador).",
      "",
      "**Erros** seguem sempre o formato `{ \"erro\": \"CODIGO\", \"mensagem\": \"texto\", \"detalhes\": { campo: mensagem } }`.",
      "Códigos HTTP: 200 OK · 201 Criado · 204 Sem conteúdo · 400 Dados inválidos · 401 Não autenticado · 403 Sem permissão · 404 Não encontrado · 409 Conflito · 422 Regra de negócio · 429 Muitas tentativas · 500 Erro interno.",
    ].join("\n"),
    contact: { name: "SmartStock", url: "https://github.com/santanaraphaela010-png/SmartStock-Raphaela" },
  },
  servers: [{ url: "http://localhost:3000", description: "Ambiente local" }],
  tags: [
    { name: "Autenticação", description: "Login e dados do usuário logado (JWT)" },
    { name: "Produtos", description: "Gestão de produtos (CRUD + pesquisa)" },
    { name: "Categorias", description: "Categorias de produtos" },
    { name: "Movimentações", description: "Entradas e saídas de estoque (atualizam o saldo automaticamente)" },
    { name: "Dashboard", description: "Indicadores para a tela de Dashboard" },
    { name: "Relatórios", description: "Relatórios gerenciais (Administrador e Gestor)" },
    { name: "Alertas", description: "Alertas de reposição gerados pelo banco (usados pelo N8N no Dia 9)" },
    { name: "Usuários", description: "Usuários e perfis de acesso" },
    { name: "Sistema", description: "Saúde da API" },
  ],
  security: [{ bearerAuth: [] }],
  paths: {
    // ------------------------------------------------------------------ Sistema
    "/api/saude": {
      get: {
        tags: ["Sistema"], summary: "Verifica se a API e o banco estão no ar", security: [],
        responses: {
          200: ok("API e banco funcionando", { type: "object", properties: { status: { type: "string" }, banco: { type: "string" }, horario: { type: "string", format: "date-time" } } }, { status: "ok", banco: "conectado", horario: "2026-12-01T18:00:00.000Z" }),
          503: erro("BancoIndisponivel"),
        },
      },
    },
    // ------------------------------------------------------------------ Autenticação
    "/api/auth/login": {
      post: {
        tags: ["Autenticação"], summary: "Faz login e devolve o token JWT (validade de 8 horas)", security: [],
        requestBody: { required: true, content: json(ref("LoginEntrada"), { email: "carlos.lima@smartstock.com", senha: "SmartStock@2026" }) },
        responses: {
          200: ok("Login realizado", ref("LoginResposta")),
          400: erro("DadosInvalidos"),
          401: { description: "E-mail ou senha inválidos", content: json(ref("Erro"), { erro: "CREDENCIAIS_INVALIDAS", mensagem: "E-mail ou senha inválidos." }) },
          429: { description: "Muitas tentativas de login (limite por IP a cada 15 minutos)", content: json(ref("Erro"), { erro: "MUITAS_TENTATIVAS", mensagem: "Muitas tentativas de login. Tente novamente em 15 minutos." }) },
        },
      },
    },
    "/api/auth/me": {
      get: { tags: ["Autenticação"], summary: "Dados do usuário logado", responses: { 200: ok("Usuário logado", ref("Usuario")), ...comuns } },
    },
    // ------------------------------------------------------------------ Produtos
    "/api/produtos": {
      get: {
        tags: ["Produtos"], summary: "Lista e pesquisa produtos ativos",
        description: "Pesquisa por nome ou SKU, filtros por categoria e situação, ordenação e paginação opcional. Perfis: todos (e chave de API).",
        parameters: [
          consulta("busca", "Texto contido no nome ou no SKU", { type: "string" }, "monitor"),
          consulta("categoria", "ID da categoria", { type: "integer" }),
          consulta("situacao", "Situação do estoque (REPOR = estoque baixo + sem estoque)", { type: "string", enum: ["NORMAL", "ESTOQUE_BAIXO", "SEM_ESTOQUE", "REPOR"] }),
          consulta("ordenar", "Campo de ordenação (padrão: nome)", { type: "string", enum: ["nome", "sku", "quantidade", "preco", "dataCadastro", "categoria"] }),
          consulta("ordem", "Direção da ordenação", { type: "string", enum: ["asc", "desc"] }),
          consulta("incluirInativos", "Inclui produtos inativados (excluídos com histórico)", { type: "boolean" }),
          ...paginacao,
        ],
        responses: { 200: { description: "Lista de produtos", headers: cabecalhosPaginacao, content: json(lista("Produto")) }, 400: erro("DadosInvalidos"), ...comuns },
      },
      post: {
        tags: ["Produtos"], summary: "Cadastra um produto",
        description: "A quantidade inicial é registrada automaticamente como uma entrada \"Estoque inicial\" (RN10). Perfis: Administrador e Gestor.",
        requestBody: { required: true, content: json(ref("ProdutoEntrada"), { nome: "Mouse Sem Fio M350", sku: "PER-005", categoriaId: 1, descricao: "Mouse sem fio 2.4 GHz", preco: 89.9, estoqueMinimo: 10, quantidadeInicial: 25 }) },
        responses: { 201: ok("Produto cadastrado", ref("Produto")), 409: erro("SkuDuplicado"), ...escrita },
      },
    },
    "/api/produtos/{id}": {
      parameters: [caminhoId("ID do produto")],
      get: { tags: ["Produtos"], summary: "Detalhe de um produto", responses: { 200: ok("Produto", ref("Produto"), exemploProduto), 404: erro("NaoEncontrado"), ...comuns } },
      put: {
        tags: ["Produtos"], summary: "Atualiza um produto (exceto a quantidade)",
        description: "A quantidade só muda por movimentações (RN01); enviar `quantidade` gera erro 400. Perfis: Administrador e Gestor.",
        requestBody: { required: true, content: json(ref("ProdutoAtualizacao"), { nome: "SSD 480GB SATA III", sku: "ARM-001", categoriaId: 3, descricao: "", preco: 229.9, estoqueMinimo: 10 }) },
        responses: { 200: ok("Produto atualizado", ref("Produto")), 404: erro("NaoEncontrado"), 409: erro("SkuDuplicado"), 422: erro("RegraDeNegocio"), ...escrita },
      },
      delete: {
        tags: ["Produtos"], summary: "Exclui um produto (ou inativa, se tiver histórico)",
        description: "Produto com movimentações é **inativado** para preservar o histórico; sem movimentações é excluído definitivamente (RN06). Perfis: Administrador e Gestor.",
        responses: {
          200: ok("Resultado da exclusão", ref("ResultadoExclusao"), { id: 7, inativado: true, mensagem: "Produto inativado: ele tem movimentações e o histórico foi preservado." }),
          404: erro("NaoEncontrado"), 403: erro("SemPermissao"), ...comuns,
        },
      },
    },
    // ------------------------------------------------------------------ Categorias
    "/api/categorias": {
      get: { tags: ["Categorias"], summary: "Lista as categorias", responses: { 200: ok("Categorias", lista("Categoria")), ...comuns } },
      post: {
        tags: ["Categorias"], summary: "Cadastra uma categoria (Administrador e Gestor)",
        requestBody: { required: true, content: json(ref("CategoriaEntrada"), { nome: "Impressoras", descricao: "Impressoras e suprimentos" }) },
        responses: { 201: ok("Categoria criada", ref("Categoria")), 409: erro("Conflito"), ...escrita },
      },
    },
    "/api/categorias/{id}": {
      parameters: [caminhoId("ID da categoria")],
      get: { tags: ["Categorias"], summary: "Detalhe de uma categoria", responses: { 200: ok("Categoria", ref("Categoria")), 404: erro("NaoEncontrado"), ...comuns } },
      put: {
        tags: ["Categorias"], summary: "Atualiza uma categoria (Administrador e Gestor)",
        requestBody: { required: true, content: json(ref("CategoriaEntrada"), { nome: "Periféricos", descricao: "Teclados, mouses, headsets e webcams" }) },
        responses: { 200: ok("Categoria atualizada", ref("Categoria")), 404: erro("NaoEncontrado"), 409: erro("Conflito"), ...escrita },
      },
      delete: {
        tags: ["Categorias"], summary: "Exclui uma categoria sem produtos (Administrador e Gestor)",
        responses: { 204: { description: "Categoria excluída" }, 404: erro("NaoEncontrado"), 409: erro("Conflito"), 403: erro("SemPermissao"), ...comuns },
      },
    },
    // ------------------------------------------------------------------ Movimentações
    "/api/movimentacoes": {
      get: {
        tags: ["Movimentações"], summary: "Histórico de movimentações (mais recentes primeiro)",
        parameters: [
          consulta("tipo", "ENTRADA ou SAIDA", { type: "string", enum: ["ENTRADA", "SAIDA"] }),
          consulta("produto", "ID do produto", { type: "integer" }),
          consulta("usuario", "ID do usuário que registrou", { type: "integer" }),
          consulta("inicio", "Data inicial (aaaa-mm-dd)", { type: "string", format: "date" }, "2026-11-01"),
          consulta("fim", "Data final, inclusiva (aaaa-mm-dd)", { type: "string", format: "date" }, "2026-11-30"),
          ...paginacao,
        ],
        responses: { 200: { description: "Movimentações", headers: cabecalhosPaginacao, content: json(lista("Movimentacao")) }, 400: erro("DadosInvalidos"), ...comuns },
      },
      post: {
        tags: ["Movimentações"], summary: "Registra uma entrada ou saída de estoque",
        description: [
          "Atualiza automaticamente a quantidade do produto (RN01). Uma saída nunca pode deixar o estoque negativo (RN02).",
          "Se o saldo ficar no estoque mínimo ou abaixo, um alerta de reposição é aberto (RN04). Data opcional (padrão: agora), não pode ser futura (RN09).",
          "Perfis: todos.",
        ].join(" "),
        requestBody: { required: true, content: json(ref("MovimentacaoEntrada"), { produtoId: 7, tipo: "SAIDA", quantidade: 1, observacao: "Venda balcão" }) },
        responses: {
          201: ok("Movimentação registrada", ref("MovimentacaoRegistrada"), { ...exemploMovimentacao, saldoAnterior: 4, saldoAtual: 1, situacao: "ESTOQUE_BAIXO", alertaAberto: true }),
          404: erro("NaoEncontrado"),
          422: { description: "Regra de negócio violada (estoque insuficiente ou produto inativo)", content: json(ref("Erro"), { erro: "ESTOQUE_INSUFICIENTE", mensagem: "Estoque insuficiente. Saldo disponível: 4 un." }) },
          ...escrita,
        },
      },
    },
    "/api/movimentacoes/{id}": {
      parameters: [caminhoId("ID da movimentação")],
      get: { tags: ["Movimentações"], summary: "Detalhe de uma movimentação", responses: { 200: ok("Movimentação", ref("Movimentacao"), exemploMovimentacao), 404: erro("NaoEncontrado"), ...comuns } },
    },
    // ------------------------------------------------------------------ Dashboard
    "/api/dashboard": {
      get: {
        tags: ["Dashboard"], summary: "Tudo o que o Dashboard precisa em uma requisição",
        description: "Total de produtos, quantidade em estoque, produtos com estoque baixo, últimas movimentações, gráfico mensal e valor por categoria.",
        parameters: [
          consulta("referencia", "Data que define o \"mês atual\" dos indicadores (padrão: hoje)", { type: "string", format: "date" }, "2026-11-26"),
          consulta("meses", "Meses do gráfico de entradas x saídas (1 a 24, padrão 6)", { type: "integer" }),
          consulta("limite", "Quantidade de últimas movimentações (1 a 50, padrão 6)", { type: "integer" }),
        ],
        responses: { 200: ok("Resumo do Dashboard", ref("DashboardResumo")), 400: erro("DadosInvalidos"), ...comuns },
      },
    },
    "/api/dashboard/indicadores": {
      get: {
        tags: ["Dashboard"], summary: "Indicadores (cards do Dashboard)",
        parameters: [consulta("referencia", "Data que define o mês atual (padrão: hoje)", { type: "string", format: "date" })],
        responses: { 200: ok("Indicadores", ref("Indicadores")), ...comuns },
      },
    },
    "/api/dashboard/movimentacoes-mensais": {
      get: {
        tags: ["Dashboard"], summary: "Unidades de entrada e saída por mês (gráfico)",
        parameters: [consulta("meses", "Quantidade de meses (1 a 24, padrão 6)", { type: "integer" }, 6), consulta("referencia", "Último mês da série (padrão: hoje)", { type: "string", format: "date" })],
        responses: { 200: ok("Série mensal", lista("SerieMensal")), ...comuns },
      },
    },
    "/api/dashboard/valor-por-categoria": {
      get: { tags: ["Dashboard"], summary: "Valor em estoque por categoria", responses: { 200: ok("Valor por categoria", lista("ValorCategoria")), ...comuns } },
    },
    "/api/dashboard/estoque-baixo": {
      get: { tags: ["Dashboard"], summary: "Produtos com estoque baixo (no mínimo ou abaixo), com sugestão de compra", responses: { 200: ok("Produtos para repor", lista("ProdutoReposicao")), ...comuns } },
    },
    "/api/dashboard/ultimas-movimentacoes": {
      get: {
        tags: ["Dashboard"], summary: "Últimas movimentações",
        parameters: [consulta("limite", "Quantidade (1 a 50, padrão 6)", { type: "integer" }, 6)],
        responses: { 200: ok("Movimentações recentes", lista("Movimentacao")), ...comuns },
      },
    },
    // ------------------------------------------------------------------ Relatórios
    "/api/relatorios/posicao-estoque": {
      get: {
        tags: ["Relatórios"], summary: "Posição de estoque (produtos, quantidades, valor e situação)",
        parameters: [
          consulta("categoria", "ID da categoria", { type: "integer" }),
          consulta("situacao", "Situação", { type: "string", enum: ["NORMAL", "ESTOQUE_BAIXO", "SEM_ESTOQUE", "REPOR"] }),
          consulta("busca", "Nome ou SKU", { type: "string" }),
        ],
        responses: { 200: ok("Relatório", { type: "object", properties: { totais: { type: "object" }, produtos: lista("Produto") } }), 403: erro("SemPermissao"), ...comuns },
      },
    },
    "/api/relatorios/movimentacoes": {
      get: {
        tags: ["Relatórios"], summary: "Movimentações por período (padrão: mês atual)",
        parameters: [
          consulta("inicio", "Data inicial", { type: "string", format: "date" }, "2026-11-01"),
          consulta("fim", "Data final", { type: "string", format: "date" }, "2026-11-30"),
          consulta("tipo", "ENTRADA ou SAIDA", { type: "string", enum: ["ENTRADA", "SAIDA"] }),
        ],
        responses: { 200: ok("Relatório", ref("RelatorioMovimentacoes")), 403: erro("SemPermissao"), ...comuns },
      },
    },
    "/api/relatorios/reposicao": {
      get: {
        tags: ["Relatórios"], summary: "Produtos para repor, com sugestão de compra e custo estimado",
        description: "Sugestão de compra = multiplicador × estoque mínimo − quantidade atual (RN07).",
        parameters: [consulta("multiplicador", "Multiplicador da sugestão (1 a 10, padrão 2)", { type: "number" }, 2)],
        responses: { 200: ok("Relatório", { type: "object", properties: { multiplicador: { type: "number" }, totais: { type: "object" }, produtos: lista("ProdutoReposicao") } }), 403: erro("SemPermissao"), ...comuns },
      },
    },
    "/api/relatorios/valor-por-categoria": {
      get: {
        tags: ["Relatórios"], summary: "Valor em estoque por categoria, com percentual",
        responses: { 200: ok("Relatório", { type: "object", properties: { totais: { type: "object" }, categorias: lista("ValorCategoria") } }), 403: erro("SemPermissao"), ...comuns },
      },
    },
    // ------------------------------------------------------------------ Alertas
    "/api/alertas": {
      get: {
        tags: ["Alertas"], summary: "Alertas de reposição",
        security: [{ bearerAuth: [] }, { apiKey: [] }],
        parameters: [
          consulta("status", "ABERTO ou RESOLVIDO", { type: "string", enum: ["ABERTO", "RESOLVIDO"] }, "ABERTO"),
          consulta("notificado", "Filtra pelos já avisados pelo N8N", { type: "boolean" }),
        ],
        responses: { 200: ok("Alertas", lista("Alerta")), ...comuns },
      },
    },
    "/api/alertas/{id}/notificado": {
      patch: {
        tags: ["Alertas"], summary: "Marca o alerta como notificado (usado pelo N8N)",
        security: [{ bearerAuth: [] }, { apiKey: [] }],
        parameters: [caminhoId("ID do alerta")],
        responses: { 200: ok("Alerta atualizado", ref("Alerta")), 404: erro("NaoEncontrado"), 403: erro("SemPermissao"), ...comuns },
      },
    },
    // ------------------------------------------------------------------ Usuários
    "/api/usuarios": {
      get: { tags: ["Usuários"], summary: "Lista os usuários (sem senha)", responses: { 200: ok("Usuários", lista("Usuario")), ...comuns } },
      post: {
        tags: ["Usuários"], summary: "Cadastra um usuário (Administrador)",
        requestBody: { required: true, content: json(ref("UsuarioEntrada"), { nome: "Ana Souza", email: "ana.souza@smartstock.com", senha: "Senha@2026", perfil: "OPERADOR" }) },
        responses: { 201: ok("Usuário criado", ref("Usuario")), 409: erro("Conflito"), ...escrita },
      },
    },
    "/api/usuarios/{id}": {
      parameters: [caminhoId("ID do usuário")],
      get: { tags: ["Usuários"], summary: "Detalhe de um usuário (Administrador)", responses: { 200: ok("Usuário", ref("Usuario")), 404: erro("NaoEncontrado"), 403: erro("SemPermissao"), ...comuns } },
      put: {
        tags: ["Usuários"], summary: "Atualiza um usuário: perfil, ativo e senha opcional (Administrador)",
        requestBody: { required: true, content: json(ref("UsuarioAtualizacao"), { nome: "Beatriz Rocha", email: "beatriz.rocha@smartstock.com", perfil: "GESTOR", ativo: true }) },
        responses: { 200: ok("Usuário atualizado", ref("Usuario")), 404: erro("NaoEncontrado"), 409: erro("Conflito"), 422: erro("RegraDeNegocio"), ...escrita },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT", description: "Token recebido em POST /api/auth/login" },
      apiKey: { type: "apiKey", in: "header", name: "X-API-Key", description: "Chave para integrações (N8N / agente de IA). Só leitura e alertas." },
    },
    schemas: {
      Erro: {
        type: "object", required: ["erro", "mensagem"],
        properties: {
          erro: { type: "string", description: "Código do erro", example: "DADOS_INVALIDOS" },
          mensagem: { type: "string", example: "Informe o nome (mínimo 3 caracteres)." },
          detalhes: { type: "object", additionalProperties: { type: "string" }, description: "Mensagem por campo inválido", example: { nome: "Informe o nome (mínimo 3 caracteres)." } },
        },
      },
      LoginEntrada: { type: "object", required: ["email", "senha"], properties: { email: { type: "string", format: "email" }, senha: { type: "string", format: "password" } } },
      LoginResposta: {
        type: "object",
        properties: { token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }, tipo: { type: "string", example: "Bearer" }, expiraEm: { type: "string", example: "8h" }, usuario: ref("Usuario") },
      },
      Usuario: {
        type: "object",
        properties: {
          id: { type: "integer", example: 2 }, nome: { type: "string", example: "Carlos Lima" }, email: { type: "string", example: "carlos.lima@smartstock.com" },
          perfil: { type: "string", enum: ["ADMIN", "GESTOR", "OPERADOR"] }, ativo: { type: "boolean" }, dataCadastro: { type: "string", format: "date" },
        },
      },
      UsuarioEntrada: {
        type: "object", required: ["nome", "email", "senha"],
        properties: {
          nome: { type: "string", minLength: 3, maxLength: 100 }, email: { type: "string", format: "email" },
          senha: { type: "string", minLength: 8, description: "8 a 72 caracteres, com letras e números" },
          perfil: { type: "string", enum: ["ADMIN", "GESTOR", "OPERADOR"], default: "OPERADOR" },
        },
      },
      UsuarioAtualizacao: {
        type: "object", required: ["nome", "email", "perfil"],
        properties: {
          nome: { type: "string" }, email: { type: "string", format: "email" }, perfil: { type: "string", enum: ["ADMIN", "GESTOR", "OPERADOR"] },
          ativo: { type: "boolean" }, senha: { type: "string", description: "Opcional: só se for trocar a senha" },
        },
      },
      Produto: {
        type: "object",
        properties: {
          id: { type: "integer" }, nome: { type: "string" }, sku: { type: "string" }, descricao: { type: "string" },
          categoriaId: { type: "integer" }, categoria: { type: "string" },
          quantidade: { type: "integer", description: "Saldo atual (muda só por movimentações)" },
          estoqueMinimo: { type: "integer" }, preco: { type: "number" }, valorEmEstoque: { type: "number", description: "quantidade × preço" },
          situacao: { type: "string", enum: ["NORMAL", "ESTOQUE_BAIXO", "SEM_ESTOQUE"] }, ativo: { type: "boolean" },
          dataCadastro: { type: "string", format: "date" }, dataAtualizacao: { type: "string", example: "2026-11-26T15:10" },
        },
        example: exemploProduto,
      },
      ProdutoEntrada: {
        type: "object", required: ["nome", "sku", "categoriaId", "preco", "estoqueMinimo"],
        properties: {
          nome: { type: "string", minLength: 3, maxLength: 120 }, sku: { type: "string", maxLength: 30, description: "Único; gravado em maiúsculas" },
          categoriaId: { type: "integer" }, descricao: { type: "string" }, preco: { type: "number", minimum: 0 },
          estoqueMinimo: { type: "integer", minimum: 0 }, quantidadeInicial: { type: "integer", minimum: 0, default: 0, description: "Vira uma entrada \"Estoque inicial\"" },
        },
      },
      ProdutoAtualizacao: {
        type: "object", required: ["nome", "sku", "categoriaId", "preco", "estoqueMinimo"],
        properties: {
          nome: { type: "string", minLength: 3, maxLength: 120 }, sku: { type: "string", maxLength: 30 }, categoriaId: { type: "integer" },
          descricao: { type: "string" }, preco: { type: "number", minimum: 0 }, estoqueMinimo: { type: "integer", minimum: 0 },
        },
      },
      ProdutoReposicao: {
        allOf: [ref("Produto"), { type: "object", properties: { sugestaoCompra: { type: "integer", example: 16 }, custoReposicao: { type: "number", example: 3518.4 } } }],
      },
      ResultadoExclusao: { type: "object", properties: { id: { type: "integer" }, inativado: { type: "boolean" }, mensagem: { type: "string" } } },
      Categoria: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 }, nome: { type: "string", example: "Periféricos" }, descricao: { type: "string" },
          totalProdutos: { type: "integer", description: "Produtos ativos na categoria" }, dataCadastro: { type: "string", format: "date" },
        },
      },
      CategoriaEntrada: { type: "object", required: ["nome"], properties: { nome: { type: "string", minLength: 3, maxLength: 60 }, descricao: { type: "string", maxLength: 255 } } },
      Movimentacao: {
        type: "object",
        properties: {
          id: { type: "integer" }, produtoId: { type: "integer" }, produto: { type: "string" }, sku: { type: "string" },
          tipo: { type: "string", enum: ["ENTRADA", "SAIDA"] }, quantidade: { type: "integer" }, data: { type: "string", example: "2026-11-26T16:30" },
          usuarioId: { type: "integer" }, usuario: { type: "string" }, observacao: { type: "string" },
        },
        example: exemploMovimentacao,
      },
      MovimentacaoEntrada: {
        type: "object", required: ["produtoId", "tipo", "quantidade"],
        properties: {
          produtoId: { type: "integer" }, tipo: { type: "string", enum: ["ENTRADA", "SAIDA"] }, quantidade: { type: "integer", minimum: 1 },
          data: { type: "string", description: "Opcional (padrão: agora). aaaa-mm-dd ou aaaa-mm-ddThh:mm; não pode ser futura", example: "2026-11-26T16:30" },
          observacao: { type: "string", maxLength: 255 },
        },
      },
      MovimentacaoRegistrada: {
        allOf: [
          ref("Movimentacao"),
          {
            type: "object",
            properties: {
              saldoAnterior: { type: "integer" }, saldoAtual: { type: "integer" },
              situacao: { type: "string", enum: ["NORMAL", "ESTOQUE_BAIXO", "SEM_ESTOQUE"] },
              alertaAberto: { type: "boolean", description: "Se o produto ficou com alerta de reposição aberto" },
            },
          },
        ],
      },
      Indicadores: {
        type: "object",
        properties: {
          mesReferencia: { type: "string", example: "2026-11" }, totalProdutos: { type: "integer", example: 12 }, totalCategorias: { type: "integer", example: 6 },
          totalItens: { type: "integer", example: 318 }, valorTotal: { type: "number", example: 66514 }, paraRepor: { type: "integer", example: 4 },
          semEstoque: { type: "integer" }, alertasAbertos: { type: "integer" }, movimentacoesMes: { type: "integer", example: 42 },
          entradasMes: { type: "integer" }, saidasMes: { type: "integer" }, unidadesEntradaMes: { type: "integer" }, unidadesSaidaMes: { type: "integer" },
        },
      },
      SerieMensal: { type: "object", properties: { mes: { type: "string", example: "2026-11" }, entradas: { type: "integer" }, saidas: { type: "integer" }, saldo: { type: "integer" } } },
      ValorCategoria: {
        type: "object",
        properties: { id: { type: "integer" }, nome: { type: "string" }, produtos: { type: "integer" }, itens: { type: "integer" }, valor: { type: "number" }, percentual: { type: "number" } },
      },
      DashboardResumo: {
        type: "object",
        properties: {
          indicadores: ref("Indicadores"), movimentacoesMensais: lista("SerieMensal"), valorPorCategoria: lista("ValorCategoria"),
          estoqueBaixo: lista("ProdutoReposicao"), ultimasMovimentacoes: lista("Movimentacao"),
        },
      },
      RelatorioMovimentacoes: {
        type: "object",
        properties: {
          periodo: { type: "object", properties: { inicio: { type: "string", format: "date" }, fim: { type: "string", format: "date" } } },
          totais: { type: "object", properties: { movimentacoes: { type: "integer" }, entradas: { type: "integer" }, saidas: { type: "integer" }, saldo: { type: "integer" } } },
          porProduto: { type: "array", items: { type: "object", properties: { produtoId: { type: "integer" }, produto: { type: "string" }, sku: { type: "string" }, entradas: { type: "integer" }, saidas: { type: "integer" }, saldo: { type: "integer" } } } },
          movimentacoes: lista("Movimentacao"),
        },
      },
      Alerta: {
        type: "object",
        properties: {
          id: { type: "integer" }, produtoId: { type: "integer" }, produto: { type: "string" }, sku: { type: "string" },
          quantidadeAtual: { type: "integer" }, estoqueMinimo: { type: "integer" }, sugestaoCompra: { type: "integer" },
          status: { type: "string", enum: ["ABERTO", "RESOLVIDO"] }, notificado: { type: "boolean" },
          dataCriacao: { type: "string" }, dataResolucao: { type: "string", nullable: true },
        },
      },
    },
    responses: {
      DadosInvalidos: { description: "Dados inválidos", content: json(ref("Erro"), { erro: "DADOS_INVALIDOS", mensagem: "Informe uma quantidade inteira maior que zero.", detalhes: { quantidade: "Informe uma quantidade inteira maior que zero." } }) },
      NaoAutenticado: { description: "Sem token, token inválido ou expirado", content: json(ref("Erro"), { erro: "NAO_AUTENTICADO", mensagem: "Faça login para acessar este recurso." }) },
      SemPermissao: { description: "O perfil do usuário não pode fazer esta ação", content: json(ref("Erro"), { erro: "SEM_PERMISSAO", mensagem: "Seu perfil não tem permissão para esta ação." }) },
      NaoEncontrado: { description: "Registro não encontrado", content: json(ref("Erro"), { erro: "NAO_ENCONTRADO", mensagem: "Produto não encontrado." }) },
      SkuDuplicado: { description: "SKU já usado por outro produto", content: json(ref("Erro"), { erro: "SKU_DUPLICADO", mensagem: "Já existe um produto com este SKU." }) },
      Conflito: { description: "Conflito (nome/e-mail duplicado ou registro em uso)", content: json(ref("Erro"), { erro: "CATEGORIA_EM_USO", mensagem: "A categoria tem produtos vinculados e não pode ser excluída." }) },
      RegraDeNegocio: { description: "Regra de negócio violada", content: json(ref("Erro"), { erro: "PRODUTO_INATIVO", mensagem: "Produto inativo não pode ser editado." }) },
      BancoIndisponivel: { description: "Banco de dados fora do ar", content: json(ref("Erro"), { erro: "BANCO_INDISPONIVEL", mensagem: "Banco de dados indisponível. Tente novamente em instantes." }) },
      ErroInterno: { description: "Erro inesperado no servidor", content: json(ref("Erro"), { erro: "ERRO_INTERNO", mensagem: "Erro interno no servidor." }) },
    },
  },
};
