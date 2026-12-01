# SmartStock — Front-end (Dia 7)

Interface web da plataforma SmartStock, feita em **React 18 + Vite** a partir do protótipo do Dia 6 ([`../prototipo/`](../prototipo/) e [`../docs/04-prototipo.md`](../docs/04-prototipo.md)).

## Como rodar

Requisito: Node.js 18 ou superior.

```bash
npm install        # instala as dependências
npm run dev        # ambiente de desenvolvimento (http://localhost:5173)
npm test           # 38 testes (Vitest + Testing Library)
npm run lint       # verificação de código (ESLint)
npm run build      # gera a versão de produção em dist/
npm run build:pages  # gera a versão publicada no GitHub Pages em ../app/
```

**Contas de demonstração** (senha `SmartStock@2026`), também disponíveis em botões na tela de login:

| Perfil | E-mail | O que vê |
|---|---|---|
| Administrador | `santanaraphaela010@gmail.com` | Todas as telas e todas as abas de Configurações |
| Gestor de estoque | `carlos.lima@smartstock.com` | Tudo, exceto usuários e configurações gerais (em Configurações vê Categorias e Aparência) |
| Operador | `beatriz.rocha@smartstock.com` | Dashboard, consulta de produtos e movimentações |

## Telas

| Rota | Tela | Arquivo |
|---|---|---|
| `#/login` | Login | [`src/pages/Login.jsx`](src/pages/Login.jsx) |
| `#/dashboard` | Dashboard | [`src/pages/Dashboard.jsx`](src/pages/Dashboard.jsx) |
| `#/produtos` | Gestão de Produtos | [`src/pages/Produtos.jsx`](src/pages/Produtos.jsx) |
| `#/movimentacoes` | Movimentação de Estoque | [`src/pages/Movimentacoes.jsx`](src/pages/Movimentacoes.jsx) |
| `#/relatorios` | Relatórios | [`src/pages/Relatorios.jsx`](src/pages/Relatorios.jsx) |
| `#/configuracoes` | Configurações | [`src/pages/Configuracoes.jsx`](src/pages/Configuracoes.jsx) |

O roteamento usa `HashRouter` (`#/rota`) para funcionar em hospedagem estática, como o GitHub Pages, sem configuração de servidor. Cada tela é carregada sob demanda (`React.lazy`).

## Organização do código

```
src/
├── main.jsx                 ← ponto de entrada
├── App.jsx                  ← provedores e rotas (rotas protegidas por login e por perfil)
├── pages/                   ← uma página por tela
├── components/
│   ├── ui/                  ← biblioteca de componentes reutilizáveis (design system)
│   ├── layout/              ← menu lateral, barra superior, layout e rota protegida
│   ├── graficos/            ← gráficos do dashboard (Recharts)
│   ├── FormularioProduto.jsx
│   ├── TabelaMovimentacoes.jsx
│   ├── ListaAlertas.jsx
│   └── AssistenteIA.jsx     ← painel do assistente (base para o Dia 9)
├── context/                 ← estado global: sessão, dados do estoque, avisos e tema
├── hooks/                   ← useAuth, useEstoque, useToast, useTema, usePaginacao, useCoresTema, useContagem, useMovimentoReduzido
├── services/
│   ├── api.js               ← ponto único de acesso aos dados (escolhe demonstração ou API real)
│   ├── mockApi.js           ← API de demonstração (mesmas regras do banco)
│   ├── httpApi.js           ← cliente da API REST real (Dia 8)
│   └── sessao.js            ← token e usuário logado
├── utils/
│   ├── estoque.js           ← regras de negócio (situação, sugestão de compra, indicadores)
│   ├── validacao.js         ← validação dos formulários
│   ├── permissoes.js        ← matriz de permissões por perfil (RN12)
│   ├── formatadores.js      ← moeda, números e datas no padrão brasileiro
│   ├── exportar.js          ← exportação para CSV (Excel)
│   └── ondulacao.js         ← efeito de onda ao clicar
├── data/seed.js             ← dados de exemplo (iguais a database/seed.sql)
└── styles/
    ├── tokens.css           ← cores, tipografia e espaçamentos (temas claro e escuro)
    ├── global.css           ← layout, componentes, responsividade e impressão
    └── animacoes.css        ← animações e micro-interações
```

## Componentes reutilizáveis

Importados de `src/components/ui`:

| Componente | Uso |
|---|---|
| `Botao`, `BotaoIcone` | Ações (primário, secundário, perigo, texto), com estado de carregamento |
| `Campo`, `Entrada`, `Selecao`, `AreaTexto`, `EntradaData` | Formulários com rótulo, ajuda e mensagem de erro acessíveis; data com máscara dd/mm/aaaa |
| `Cartao`, `CartaoKpi` | Blocos de conteúdo e indicadores do dashboard |
| `Selo`, `SeloSituacao` | Etiquetas de status (sempre com ícone + texto) |
| `Tabela` | Tabela genérica por configuração de colunas, com estado vazio e rodapé de totais |
| `Paginacao` + hook `usePaginacao` | Paginação real das listas |
| `Modal`, `DialogoConfirmacao` | Janelas com foco, tecla Esc e confirmação de exclusão |
| `Aviso`, `Alternador`, `Chave`, `CabecalhoPagina`, `Carregando`, `EsqueletoPagina` | Avisos, controle Entrada/Saída com pílula deslizante, interruptor, título de página e carregamento com esqueleto |

## Integração com a API (Dia 8)

As telas nunca acessam dados diretamente: elas usam o contexto `EstoqueProvider`, que chama `services/api.js`.

- Sem configuração, o sistema usa o **modo demonstração** (`mockApi.js`): os dados de exemplo ficam salvos no navegador e as regras do banco são aplicadas (saldo nunca negativo, produto inativo não movimenta, SKU único, inativação na exclusão). Para recomeçar, use **Configurações → Aparência → Restaurar dados de exemplo**.
- Para usar a API real, crie um arquivo `.env` com `VITE_API_URL=http://localhost:3000` (veja `.env.example`). O cliente `httpApi.js` chama os endpoints planejados em [`../docs/03-arquitetura.md`](../docs/03-arquitetura.md) (`/api/auth/login`, `/api/produtos`, `/api/movimentacoes` etc.) e envia o token JWT no cabeçalho `Authorization`.

No modo demonstração, a data de referência é **26/11/2026 16:30**, a mesma dos dados de exemplo e da documentação, para os números serem sempre iguais aos do banco.

## Animações

Ficam em [`src/styles/animacoes.css`](src/styles/animacoes.css), mais três peças em JavaScript:

- `hooks/useContagem.js`: contagem animada dos indicadores, de 0 até o valor;
- `utils/ondulacao.js`: onda no ponto do clique em botões, abas e menus;
- gráficos: o Recharts anima as barras (`isAnimationActive`), e as barras de categoria e os medidores crescem com CSS.

Todas respeitam a preferência **"reduzir movimento"** do sistema operacional, pelo hook `useMovimentoReduzido` e por uma regra `@media (prefers-reduced-motion: reduce)`. Também usam só `transform` e `opacity`, que o navegador anima sem travar a página.

## Acessibilidade e responsividade

- Contraste AA nos dois temas, foco visível, navegação por teclado e rótulos em todos os campos.
- Modais prendem o foco (Tab circula dentro da janela), fecham com Esc e devolvem o foco ao botão que os abriu.
- Números animados têm uma versão fixa para leitores de tela.
- Situações informadas por ícone + texto, nunca só por cor.
- Gráficos com descrição textual para leitores de tela.
- Computador: menu lateral completo. Tablet (até 1024 px): menu recolhido em ícones. Celular (até 640 px): menu inferior, formulários em uma coluna e tabelas com rolagem própria.
