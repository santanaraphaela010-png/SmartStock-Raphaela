# 4. Protótipo das Telas — SmartStock

## 4.1 Sobre o protótipo

O protótipo foi feito em **alta fidelidade** e é **navegável**: os botões, filtros, formulários e validações funcionam com dados fictícios em memória. Ele serve de referência visual para o Figma e de **base para o front-end do Dia 7**.

- **Abrir:** dê um duplo clique em [`prototipo/index.html`](../prototipo/index.html). Funciona direto no navegador, sem instalar nada.
- **Login de demonstração:** qualquer e-mail válido e qualquer senha.
- **Dados:** os mesmos do banco (`database/seed.sql`): 12 produtos, 318 itens, R$ 66.514,00 em estoque e 4 produtos para repor.
- **Capturas de tela:** pasta [`prototipo/capturas/`](../prototipo/capturas/), com 22 imagens em resolução 2x.

> **Link do Figma:** `<cole aqui o link do arquivo no Figma>` (veja o passo a passo na seção 4.6).

## 4.2 Telas exigidas

| # | Tela | O que tem | Captura |
|---|---|---|---|
| 1 | **Login** | E-mail, senha com botão de mostrar, "manter conectado", "esqueci minha senha", mensagens de erro e painel com a proposta de valor | `01-login.png`, `01b-login-erro.png` |
| 2 | **Dashboard** | 5 indicadores, gráfico de entradas x saídas (6 meses), valor por categoria, alertas de reposição com botão **Repor** e últimas movimentações | `02-dashboard.png`, `02b-dashboard-assistente-ia.png` |
| 3 | **Gestão de Produtos** | Tabela com busca e filtros (categoria e situação), selo de situação, modais de cadastro, edição e exclusão com validações | `03-produtos.png` a `03e-produtos-excluir.png` |
| 4 | **Movimentação de Estoque** | Formulário de entrada ou saída com prévia do saldo, avisos (estoque insuficiente, alerta gerado ou resolvido) e histórico com filtros | `04-movimentacoes.png`, `04b-movimentacoes-saida-bloqueada.png` |
| 5 | **Relatórios** | 4 relatórios (posição, movimentações por período, reposição e valor por categoria), resumo, tabela e exportação PDF, Excel e impressão | `05-relatorios.png` a `05d-relatorios-categorias.png` |
| 6 | **Configurações** | Dados da empresa, categorias, regras de estoque e alertas, usuários e permissões por perfil, integrações com IA e N8N | `06-configuracoes.png` a `06e-configuracoes-integracoes.png` |
| + | **Celular** | Layout responsivo com menu inferior | `07-mobile-dashboard.png`, `07b-mobile-movimentacoes.png` |

### Login
![Login](../prototipo/capturas/01-login.png)

### Dashboard
![Dashboard](../prototipo/capturas/02-dashboard.png)

### Gestão de Produtos
![Produtos](../prototipo/capturas/03-produtos.png)
![Novo produto](../prototipo/capturas/03b-produtos-novo.png)

### Movimentação de Estoque
![Movimentações](../prototipo/capturas/04-movimentacoes.png)

### Relatórios
![Relatórios](../prototipo/capturas/05-relatorios.png)

### Configurações
![Configurações](../prototipo/capturas/06-configuracoes.png)

### Assistente de IA (integração do Dia 9)
![Assistente de IA](../prototipo/capturas/02b-dashboard-assistente-ia.png)

## 4.3 Design system

| Elemento | Definição |
|---|---|
| **Cor primária** | Verde-escuro `#166534` (botões e item ativo do menu) · hover `#14532D` |
| **Cor de destaque** | Roxo-escuro `#6B21A8` (links, abas ativas e textos em destaque) |
| **Menu lateral** | Roxo profundo `#1F1233` |
| **Fundo / superfície** | `#F5F3F8` / `#FFFFFF` · bordas `#E2DCEA` |
| **Texto** | Principal `#1C1626` · secundário `#564E63` |
| **Situação (sempre com ícone + texto)** | Normal: verde `#0F7B3F` · Estoque baixo: âmbar `#9A5B00` · Sem estoque: vermelho `#C0262D` |
| **Gráficos** | Entradas: verde `#16A34A` · Saídas: roxo `#7C3AED` (contraste ≥ 3:1 conferido, legenda sempre com texto) |
| **IA (futuro)** | Gradiente verde-escuro → roxo-escuro `#166534 → #6B21A8` e bordas tracejadas para o que chega no Dia 9 |
| **Tipografia** | Manrope (alternativas: Inter, Segoe UI e Roboto) · títulos 26 px · texto 14 px · legendas 12 px · números tabulares |
| **Espaçamento** | Grade de 4 px (4, 8, 12, 16, 20, 24 e 32) |
| **Cantos e sombras** | Raio de 18 px nos cards e 10 px nos botões e campos · logo circular · sombra suave |
| **Ícones** | Estilo linear com traço de 2 px (padrão Lucide) · logo: caixas empilhadas |
| **Componentes** | Botão (primário, secundário, perigo e texto), campo, seleção, selo de situação, card de KPI, tabela, modal, toast, alternador entrada/saída, chave liga/desliga, painel de chat |

Os tokens estão como variáveis CSS no topo de [`prototipo/estilos.css`](../prototipo/estilos.css), prontos para o Dia 7.

## 4.4 Boas práticas de UX/UI aplicadas

| Prática | Onde aparece |
|---|---|
| **Hierarquia visual**: o mais importante em cima e em destaque | Indicadores no topo do dashboard; o card "Precisam de reposição" tem borda e ícone vermelhos |
| **Prevenção de erros** em vez de só mensagem de erro | Prévia "saldo atual → saldo após"; o botão fica desabilitado quando a saída é maior que o saldo; a quantidade não é editável no produto |
| **Feedback imediato** | Validação no campo, toast de sucesso e aviso de que o alerta será gerado ou resolvido |
| **Confirmação de ações destrutivas** | Modal de exclusão que explica a inativação |
| **Cor nunca é o único sinal** (acessibilidade) | Selos com ícone + texto; quantidade baixa em vermelho **e** negrito |
| **Consistência** | Mesmo cabeçalho, botões e tabelas em todas as telas, com o design system único |
| **Atalhos para a próxima ação** | Botão **Repor** no alerta abre a movimentação de entrada com o produto já selecionado; o sino leva ao relatório de reposição |
| **Linguagem do usuário** | Textos em português simples ("Precisam de reposição", "Estoque baixo") |
| **Responsividade** | Menu lateral recolhe no tablet e vira menu inferior no celular; tabelas com rolagem horizontal |
| **Acessibilidade** | Rótulos em todos os campos, foco visível, navegação por teclado, `aria-label` nos botões de ícone e contraste AA |
| **Estado vazio** | Mensagem "Nenhum produto encontrado com os filtros atuais" |
| **Gráficos legíveis** | Legenda, eixo com valores, tooltip ao passar o mouse e paleta segura para daltonismo |

## 4.5 Fluxo de navegação

![Fluxo de navegação](img/06-fluxo-navegacao.png)

## 4.6 Como montar o protótipo no Figma e gerar o link

O Figma exige uma conta pessoal, então o link precisa ser criado por você. Há dois caminhos. O **A** é o mais rápido e o **B** gera camadas editáveis.

### Caminho A: telas como imagens + protótipo clicável (cerca de 15 minutos)

1. Entre em [figma.com](https://www.figma.com), clique em **New design file** e renomeie para **SmartStock – Protótipo**.
2. Pressione **F** (Frame) e escolha **Desktop (1440 × 1024)**. Crie 6 frames com os nomes *Login*, *Dashboard*, *Produtos*, *Movimentações*, *Relatórios* e *Configurações*.
3. Arraste para cada frame a captura correspondente da pasta `prototipo/capturas/` (as imagens estão em 2x: reduza para 50% para caber em 1440 px de largura e ajuste a altura do frame à da imagem nas telas mais longas).
4. Na aba **Prototype** (painel direito), arraste a bolinha azul de cada item do menu até o frame de destino. Faça o mesmo com o botão **Entrar** do Login, que leva ao Dashboard.
5. Clique em **Present** (▶) para testar.
6. Clique em **Share** → *Anyone with the link* → **Can view** → **Copy link**, e cole o link no `README.md` e na seção 4.1 deste documento.

### Caminho B: camadas editáveis com o plugin html.to.design

1. Publique o protótipo no **GitHub Pages**: no repositório, acesse *Settings → Pages → Branch: main → Save*. O protótipo ficará em `https://santanaraphaela010-png.github.io/SmartStock-Raphaela/prototipo/`.
2. No Figma, abra **Plugins → html.to.design**, cole a URL de cada tela (ex.: `.../prototipo/#dashboard`, `.../prototipo/#produtos`) e importe com a largura de 1440 px.
3. Cada tela vira um frame com textos, cores e componentes editáveis. Depois, siga os passos 4 a 6 do Caminho A.

> **Dica:** crie também uma página **Design System** no Figma com as cores e a tipografia da seção 4.3 (*Local styles*) para mostrar a organização do projeto.
