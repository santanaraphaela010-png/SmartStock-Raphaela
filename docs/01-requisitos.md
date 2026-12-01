# 1. Documento de Requisitos — SmartStock

**Projeto:** SmartStock — Plataforma Inteligente de Gestão de Estoque\
**Programa:** Estágio de Férias — Desenvolvimento de Software (DEV) · Projeto Integrador\
**Etapa:** Dia 6 — Planejamento e estruturação da solução\
**Versão do documento:** 1.0 · 26/11/2026

---

## 1.1 Objetivo do sistema

O **SmartStock** é uma plataforma web para que empresas controlem o próprio estoque de forma simples, confiável e em tempo real. O sistema centraliza:

- o **cadastro dos produtos**, com categoria, preço e estoque mínimo;
- o **registro de entradas e saídas**, que atualiza o saldo automaticamente;
- o **acompanhamento do estoque mínimo**, com **alertas automáticos de reposição**;
- um **dashboard** com os principais indicadores da operação;
- **relatórios gerenciais** exportáveis em PDF e Excel;
- a **integração futura com Inteligência Artificial e N8N**, para consultas em linguagem natural e automação de avisos (Dia 9).

O objetivo é que o gestor saiba, a qualquer momento, **o que tem, quanto vale, o que está acabando e o que precisa comprar**, sem depender de planilhas.

## 1.2 Problema que será resolvido

Muitas pequenas e médias empresas ainda controlam o estoque em planilhas, cadernos ou "de cabeça". Isso causa:

| Problema | Consequência para o negócio |
|---|---|
| Saldo desatualizado ou com erros de digitação | Venda de produto que não existe e retrabalho para conferir |
| Ninguém percebe quando um item está acabando | **Ruptura de estoque**: o cliente procura e o produto falta |
| Compras feitas "no olho" | **Excesso de estoque** e dinheiro parado |
| Não há histórico de quem moveu o quê e quando | Divergências que ninguém consegue explicar e risco de perdas |
| Relatórios montados à mão | Horas de trabalho e decisões tomadas sem dados |
| Informação espalhada em vários arquivos | Dificuldade para a equipe trabalhar ao mesmo tempo |

**Declaração do problema:** *a falta de um controle de estoque centralizado, confiável e com avisos automáticos faz a empresa perder vendas por falta de produto, imobilizar dinheiro com excesso de produto e gastar tempo com controles manuais.*

## 1.3 Público-alvo

**Empresas:** pequenas e médias empresas que vendem ou armazenam produtos físicos, como lojas de varejo, distribuidoras, lojas de informática, autopeças e almoxarifados, com até cerca de 50 usuários do sistema.

**Usuários (personas):**

| Persona | Perfil no sistema | Quem é | O que precisa |
|---|---|---|---|
| **Raphaela Santana** | Administrador | Integra a sociedade da empresa | Visão geral do negócio (valor em estoque, tendências) e controle de quem acessa o sistema |
| **Carlos Lima**, 31 anos | Gestor de estoque | Responsável por compras | Saber o que está acabando, quanto comprar e gerar relatórios |
| **Beatriz Rocha**, 22 anos | Operador | Estoquista ou vendedora | Registrar entradas e saídas rápido, pelo computador ou pelo celular, sem errar |

## 1.4 Escopo

**Dentro do escopo (MVP, Dias 6 a 9):** autenticação com perfis, CRUD de produtos e categorias, movimentações de entrada e saída, controle de estoque mínimo, alertas de reposição, dashboard, 4 relatórios com exportação, configurações e a integração com N8N e com um agente de IA.

**Fora do escopo desta versão:** emissão de nota fiscal, integração com ERP ou e-commerce, vários depósitos ou filiais, leitor de código de barras, controle de lote e validade, e pedidos de compra com fornecedores. Todos ficam como sugestão de evolução (seção 1.12).

## 1.5 Funcionalidades do sistema (visão geral)

| Módulo | Funcionalidades | Tela |
|---|---|---|
| Acesso | Login, logout, perfis de acesso (Administrador, Gestor e Operador) | Login |
| Produtos | Cadastrar, consultar (busca e filtros), atualizar e excluir (inativar) | Gestão de Produtos |
| Movimentações | Registrar entrada, registrar saída e consultar o histórico | Movimentação de Estoque |
| Estoque mínimo | Situação de cada produto (Normal, Estoque baixo ou Sem estoque) e sugestão de compra | Produtos, Dashboard e Relatórios |
| Alertas | Alerta automático de reposição, contador no menu e notificação por e-mail ou WhatsApp (Dia 9) | Dashboard e Configurações |
| Dashboard | 5 indicadores, gráfico de entradas x saídas, valor por categoria, alertas e últimas movimentações | Dashboard |
| Relatórios | Posição de estoque, movimentações por período, reposição e valor por categoria, com exportação em PDF e Excel | Relatórios |
| Configurações | Dados da empresa, categorias, regras de alerta, usuários e permissões, integrações | Configurações |
| IA (Dia 9) | Assistente para perguntas em linguagem natural e automações via N8N | Painel flutuante em todas as telas |

## 1.6 Requisitos funcionais (RF)

Prioridade pelo método **MoSCoW**: **M** = obrigatório (*Must*), **S** = importante (*Should*), **C** = desejável (*Could*).

| ID | Requisito | Prioridade | Dia |
|---|---|---|---|
| RF01 | O sistema deve permitir **login com e-mail e senha**, bloqueando o acesso por 15 minutos após 5 tentativas inválidas. | M | 7–8 |
| RF02 | O sistema deve **controlar o acesso por perfil** (Administrador, Gestor e Operador), conforme a matriz da RN12. | M | 8 |
| RF03 | O sistema deve permitir **cadastrar produtos** com nome, SKU, categoria, preço, estoque mínimo, descrição e quantidade inicial. A data de cadastro é preenchida automaticamente. | M | 7–8 |
| RF04 | O sistema deve permitir **consultar produtos**, com busca por nome ou SKU e filtros por categoria e situação. | M | 7–8 |
| RF05 | O sistema deve permitir **atualizar os dados de um produto**, exceto a quantidade, que só muda por movimentações (RN01). | M | 7–8 |
| RF06 | O sistema deve permitir **excluir produtos** após confirmação. Um produto com histórico é **inativado** (RN06). | M | 7–8 |
| RF07 | O sistema deve permitir **registrar entradas** de estoque (produto, quantidade, data e observação). | M | 7–8 |
| RF08 | O sistema deve permitir **registrar saídas** de estoque, impedindo que a saída seja maior que o saldo (RN02). | M | 7–8 |
| RF09 | O sistema deve exibir o **histórico de movimentações**, com filtros por tipo, produto e período. | M | 7–8 |
| RF10 | O sistema deve exibir um **dashboard** com: total de produtos, itens em estoque, valor em estoque, produtos que precisam de reposição, movimentações do mês, gráfico de entradas x saídas dos últimos 6 meses, valor por categoria, alertas e últimas movimentações. | M | 7–8 |
| RF11 | O sistema deve calcular e exibir a **situação de estoque** de cada produto (Normal, Estoque baixo ou Sem estoque), conforme a RN03. | M | 7–8 |
| RF12 | O sistema deve **gerar automaticamente alertas de reposição** quando a quantidade ficar igual ou abaixo do mínimo e **resolvê-los** quando o estoque for normalizado (RN04). | M | 8 |
| RF13 | O sistema deve gerar os relatórios **Posição de estoque**, **Movimentações por período**, **Reposição de estoque** (com sugestão de compra) e **Valor por categoria**. | M | 7–8 |
| RF14 | O sistema deve permitir **exportar relatórios** em PDF e Excel e também imprimi-los. | S | 8 |
| RF15 | O sistema deve permitir **cadastrar e editar categorias**. Uma categoria com produtos não pode ser excluída. | S | 7–8 |
| RF16 | O Administrador deve poder **gerenciar usuários** (convidar, editar o perfil e desativar). | S | 8 |
| RF17 | O sistema deve permitir **configurar as regras de alerta** (mínimo padrão, multiplicador da sugestão de compra, canais e destinatários). | S | 8 |
| RF18 | O sistema deve oferecer uma **busca global** de produtos por nome ou SKU no topo de todas as telas. | C | 7 |
| RF19 | O sistema deve **enviar notificações** de novos alertas por e-mail ou WhatsApp e um resumo diário, por meio de workflows no **N8N**. | S | 9 |
| RF20 | O sistema deve oferecer um **assistente de IA** que responda perguntas sobre o estoque em linguagem natural (ex.: *"Quais produtos preciso repor?"*) consultando a API. | S | 9 |

## 1.7 Requisitos não funcionais (RNF)

| ID | Categoria | Requisito |
|---|---|---|
| RNF01 | Usabilidade | A interface deve ser **responsiva** (computador, tablet e celular) e seguir um padrão visual único de cores, tipografia e componentes (design system do protótipo). |
| RNF02 | Acessibilidade | Contraste mínimo **WCAG 2.1 AA** (4,5:1 para textos), navegação completa por teclado, rótulos em todos os campos e situações informadas por **ícone + texto**, nunca só por cor. |
| RNF03 | Desempenho | Telas carregadas em até **2 segundos** e respostas da API em até **500 ms** (p95) com até 10.000 produtos cadastrados. |
| RNF04 | Segurança | Senhas guardadas com **hash bcrypt**, autenticação por **JWT** com validade de 8 horas, uso de **HTTPS**, validação de todos os dados também no back-end e consultas SQL parametrizadas (contra SQL injection). |
| RNF05 | Integridade | Cada movimentação e a atualização do saldo ocorrem na **mesma transação**. O banco garante as regras críticas com *constraints* e *triggers*. |
| RNF06 | Auditoria | Toda movimentação registra **usuário, data e hora** e **não pode ser editada nem excluída**. Erros são corrigidos com uma movimentação inversa. |
| RNF07 | Disponibilidade | Disponibilidade de 99% em horário comercial, com **backup diário** do banco. |
| RNF08 | Compatibilidade | Funcionar nas duas últimas versões de Chrome, Edge, Firefox e Safari. |
| RNF09 | Localização | Interface em **português do Brasil**, com moeda em R$ (1.234,56) e datas em dd/mm/aaaa. |
| RNF10 | Manutenibilidade | **Arquitetura em camadas**, código versionado no **GitHub** com mensagens de commit padronizadas e documentação atualizada no repositório. |
| RNF11 | Interoperabilidade | **API REST documentada** com JSON, para permitir a integração com o N8N e o agente de IA. |

## 1.8 Regras de negócio (RN)

| ID | Regra |
|---|---|
| RN01 | A **quantidade** de um produto só é alterada por **movimentações** (entrada soma, saída subtrai). Não é possível editá-la diretamente. |
| RN02 | Uma **saída não pode ser maior que o saldo** disponível: o estoque nunca fica negativo. |
| RN03 | **Situação do produto:** quantidade = 0 → **Sem estoque**; quantidade ≤ estoque mínimo → **Estoque baixo**; caso contrário → **Normal**. |
| RN04 | Quando a quantidade fica **igual ou abaixo do estoque mínimo**, é criado um **alerta de reposição** com status ABERTO (no máximo um por produto). Quando a quantidade volta a ficar acima do mínimo, o alerta passa a RESOLVIDO. |
| RN05 | Produtos **inativos** não podem ser movimentados e não aparecem em listagens, indicadores e alertas. |
| RN06 | **Exclusão:** um produto **com** movimentações é **inativado**, para preservar o histórico. Um produto **sem** movimentações é excluído definitivamente. |
| RN07 | **Sugestão de compra** = (multiplicador × estoque mínimo) − quantidade atual, com multiplicador padrão = 2, configurável. |
| RN08 | **Validações do produto:** nome com 3 a 120 caracteres; SKU obrigatório e **único**; categoria obrigatória; preço ≥ 0; estoque mínimo inteiro ≥ 0. |
| RN09 | **Validações da movimentação:** quantidade inteira > 0; data obrigatória e **não futura**; movimentações registradas **não podem ser alteradas nem excluídas**. |
| RN10 | A **quantidade inicial** informada no cadastro é registrada automaticamente como uma movimentação de **entrada** com a observação "Estoque inicial". |
| RN11 | **Valor em estoque** de um produto = quantidade × preço. O valor total é a soma de todos os produtos ativos. |
| RN12 | **Permissões por perfil:** veja a tabela abaixo. |

**Matriz de permissões (RN12)**

| Permissão | Administrador | Gestor de estoque | Operador |
|---|:---:|:---:|:---:|
| Visualizar dashboard e alertas | ✔ | ✔ | ✔ |
| Consultar produtos | ✔ | ✔ | ✔ |
| Cadastrar, editar e excluir produtos e categorias | ✔ | ✔ | — |
| Registrar movimentações | ✔ | ✔ | ✔ |
| Gerar e exportar relatórios | ✔ | ✔ | — |
| Gerenciar usuários e configurações | ✔ | — | — |
| Usar o assistente de IA (Dia 9) | ✔ | ✔ | ✔ |

## 1.9 Atores e casos de uso

![Diagrama de casos de uso](img/03-casos-de-uso.png)

| Ator | Descrição |
|---|---|
| Operador | Registra movimentações e consulta produtos e o dashboard. |
| Gestor de estoque | Tudo o que o Operador faz, além de gerenciar produtos e categorias, gerar relatórios e receber alertas. |
| Administrador | Tudo o que o Gestor faz, além de gerenciar usuários e configurações. |
| N8N / Agente de IA (secundário) | Sistemas externos que recebem eventos e consultam a API (Dia 9). |

| Caso de uso | Ator principal | RF relacionados |
|---|---|---|
| UC01 Fazer login | Todos | RF01, RF02 |
| UC02 Visualizar dashboard | Todos | RF10, RF11 |
| UC03 Consultar produtos | Todos | RF04, RF18 |
| UC04 Registrar entrada | Operador | RF07, RF09 |
| UC05 Registrar saída | Operador | RF08, RF09 |
| UC06 Cadastrar ou editar produto | Gestor | RF03, RF05, RF15 |
| UC07 Excluir (inativar) produto | Gestor | RF06 |
| UC08 Gerar e exportar relatórios | Gestor | RF13, RF14 |
| UC09 Receber alerta de reposição | Gestor + N8N | RF12, RF19 |
| UC10 Gerenciar usuários e configurações | Administrador | RF16, RF17 |
| UC11 Consultar estoque via assistente de IA | Todos + Agente de IA | RF20 |

A seguir estão detalhados os casos de uso centrais do sistema (login, saída, cadastro e alerta). Os demais seguem o mesmo padrão de fluxo.

### UC01 — Fazer login

- **Ator:** qualquer usuário cadastrado.
- **Pré-condição:** o usuário está ativo no sistema.
- **Fluxo principal:**
  1. O usuário informa e-mail e senha e clica em **Entrar**.
  2. O sistema valida o formato dos campos.
  3. A API confere a senha com o hash armazenado e gera um token JWT.
  4. O sistema abre o **Dashboard** e mostra o nome e o perfil do usuário no topo.
- **Fluxos alternativos:**
  - **A1. Campos vazios ou e-mail inválido:** o sistema destaca o campo e mostra a mensagem de erro.
  - **A2. Credenciais incorretas:** o sistema mostra *"E-mail ou senha inválidos"*, sem dizer qual dos dois está errado.
  - **A3. 5 tentativas inválidas:** o acesso fica bloqueado por 15 minutos.
- **Pós-condição:** sessão iniciada, com o token guardado no front-end.

### UC05 — Registrar saída de estoque

- **Ator:** Operador (ou Gestor ou Administrador).
- **Pré-condição:** usuário autenticado e produto ativo.
- **Fluxo principal:**
  1. O usuário abre **Movimentações** e seleciona **Saída**.
  2. Escolhe o produto, informa a quantidade, a data e uma observação opcional.
  3. O sistema mostra o **saldo atual** e o **saldo após** a saída.
  4. O usuário clica em **Registrar movimentação**.
  5. A API valida os dados, grava a movimentação e atualiza o saldo na mesma transação.
  6. O sistema confirma a operação e atualiza o histórico.
- **Fluxos alternativos:**
  - **A1. Quantidade maior que o saldo:** o sistema mostra *"Estoque insuficiente"* e bloqueia o botão (RN02).
  - **A2. Saldo após ≤ estoque mínimo:** o sistema avisa que um alerta de reposição será gerado. Após o registro, o alerta é criado (RN04) e, no Dia 9, o N8N notifica o gestor.
  - **A3. Data futura ou quantidade inválida:** o sistema mostra a mensagem no campo (RN09).
- **Pós-condição:** saldo atualizado, histórico registrado com usuário e data, e alertas recalculados.

> **UC04 — Registrar entrada** segue o mesmo fluxo, sem a validação de saldo. Se o produto estava com alerta e a entrada o normaliza, o sistema informa que o alerta será resolvido.

### UC06 — Cadastrar produto

- **Ator:** Gestor ou Administrador.
- **Fluxo principal:**
  1. O usuário clica em **Novo produto**.
  2. Preenche nome, SKU, categoria, preço, estoque mínimo, quantidade inicial e descrição.
  3. O sistema valida os campos (RN08).
  4. A API grava o produto e, se a quantidade inicial for maior que 0, registra a entrada "Estoque inicial" (RN10).
  5. O produto aparece na lista com a sua situação.
- **Fluxos alternativos:**
  - **A1. SKU já existe:** mostra *"Já existe um produto com este SKU"*.
  - **A2. Campos obrigatórios em branco ou inválidos:** destaca os campos com a mensagem correspondente.

### UC09 — Receber alerta de reposição

- **Atores:** Sistema (gatilho), N8N e Gestor.
- **Fluxo principal:**
  1. Uma saída deixa a quantidade ≤ estoque mínimo.
  2. O banco cria o alerta ABERTO (trigger) e a API envia o evento `alerta.criado` para o webhook do N8N.
  3. O N8N envia e-mail ou WhatsApp ao gestor com o produto, o saldo e a sugestão de compra.
  4. O alerta aparece no dashboard e o contador do menu é atualizado.
  5. Quando uma entrada normaliza o estoque, o alerta passa a RESOLVIDO.

## 1.10 Fluxogramas

**Processo de movimentação de estoque**

![Fluxograma de movimentação](img/04-fluxo-movimentacao.png)

**Sequência de uma saída de estoque (comunicação entre as camadas)**

![Diagrama de sequência](img/05-sequencia-saida.png)

## 1.11 Benefícios da solução

| Benefício | Como o SmartStock entrega |
|---|---|
| **Menos ruptura de estoque** | Alertas automáticos quando o produto chega ao mínimo, com sugestão de compra |
| **Menos dinheiro parado** | Valor em estoque por produto e por categoria, para comprar só o necessário |
| **Informação confiável e em tempo real** | O saldo é calculado pelas movimentações, sem digitação manual de quantidade |
| **Rastreabilidade** | Histórico imutável de quem movimentou, quanto e quando |
| **Economia de tempo** | Relatórios prontos em 1 clique e exportação em PDF e Excel |
| **Decisões baseadas em dados** | Dashboard com indicadores e tendências de entradas e saídas |
| **Segurança** | Perfis de acesso, senhas protegidas por hash e regras garantidas pelo banco |
| **Automação e IA** | Avisos automáticos via N8N e consultas em linguagem natural com o agente de IA |
| **Acesso de qualquer lugar** | Plataforma web responsiva, que funciona no computador e no celular |

**Indicadores de sucesso sugeridos (para acompanhar após a implantação):** reduzir em 50% os casos de produto em falta; reduzir em 80% o tempo gasto com relatórios manuais; ter 100% das movimentações registradas no sistema.

## 1.12 Evoluções futuras (backlog)

Leitura de código de barras pelo celular · vários depósitos ou filiais · controle de lote e validade · pedidos de compra e cadastro de fornecedores · previsão de demanda com IA · integração com ERP e e-commerce · aplicativo mobile.

## 1.13 Glossário

| Termo | Significado |
|---|---|
| **SKU** | *Stock Keeping Unit*: código único que identifica um produto no estoque |
| **Estoque mínimo** | Quantidade a partir da qual o produto precisa ser reposto |
| **Ruptura** | Falta do produto quando o cliente procura |
| **Movimentação** | Registro de entrada ou saída de unidades de um produto |
| **Inativar** | Esconder o produto das operações sem apagar o histórico |
| **JWT** | *JSON Web Token*: "crachá" digital que identifica o usuário logado em cada requisição |
| **API REST** | Interface por onde o front-end, o N8N e a IA conversam com o back-end usando HTTP e JSON |
| **N8N** | Ferramenta de automação de fluxos (workflows) por blocos visuais |
| **Webhook** | URL que recebe um aviso automático (POST) quando um evento acontece |
| **MoSCoW** | Método de priorização: *Must*, *Should*, *Could*, *Won't* |
