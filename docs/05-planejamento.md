# 5. Planejamento do Projeto — SmartStock

## 5.1 Roadmap (Dias 6 a 9)

| Dia | Etapa | Entregas | Depende de |
|---|---|---|---|
| **6** | **Planejamento** *(esta etapa)* | Requisitos, modelo do banco, arquitetura, protótipo, repositório no GitHub | — |
| **7** | **Front-end** | As 6 telas em HTML, CSS e JS (ou React), com os dados ainda fictícios, componentes do design system e layout responsivo | Protótipo e design system |
| **8** | **Back-end e banco** | API REST (Node.js + Express), conexão com o PostgreSQL, login JWT, CRUD, movimentações, relatórios e integração com o front-end | Modelo do banco e lista de endpoints |
| **9** | **IA, automação e finalização** | Workflows no N8N (alertas e resumo diário), agente de IA no chat, testes finais, README e apresentação | API funcionando |

## 5.2 Backlog priorizado (MoSCoW)

| Prioridade | Itens |
|---|---|
| **Must** (sem isso não há produto) | Login · CRUD de produtos · entrada e saída · bloqueio de saída sem saldo · situação e estoque mínimo · alertas · dashboard · relatórios básicos |
| **Should** (importante) | Exportação PDF e Excel · categorias · usuários e perfis · configurações de alerta · notificações via N8N · assistente de IA |
| **Could** (se der tempo) | Busca global · modo escuro · impressão de relatórios · gráfico por produto |
| **Won't** (fora desta versão) | Nota fiscal · vários depósitos · leitor de código de barras · lote e validade |

## 5.3 Histórias de usuário principais

| ID | História | Critério de aceite |
|---|---|---|
| HU01 | Como **operador**, quero registrar uma saída em poucos cliques para não atrasar o atendimento. | Registro em até 4 campos; saldo atualizado na hora; aviso se faltar saldo. |
| HU02 | Como **gestor**, quero ser avisado quando um produto chegar ao mínimo para comprar antes de faltar. | Alerta no dashboard na hora; e-mail via N8N (Dia 9); sugestão de compra exibida. |
| HU03 | Como **gestor**, quero exportar o relatório de reposição para enviar ao fornecedor. | Relatório com quantidade sugerida e exportação em PDF ou Excel. |
| HU04 | Como **administrador(a)**, quero ver o valor total do estoque para acompanhar o capital investido. | Indicador "Valor em estoque" no dashboard e relatório por categoria. |
| HU05 | Como **qualquer usuário**, quero perguntar em português "o que preciso repor?" e receber a resposta. | Chat responde com a lista de produtos e as quantidades sugeridas (Dia 9). |

## 5.4 Riscos e como reduzir

| Risco | Probabilidade | Impacto | Ação |
|---|---|---|---|
| Pouco tempo para implementar tudo | Alta | Alto | Seguir o MoSCoW: entregar os itens *Must* primeiro |
| Erro de saldo com dois usuários ao mesmo tempo | Média | Alto | Transação + `SELECT ... FOR UPDATE` no trigger (já modelado) |
| Dificuldade de configurar o N8N e a IA | Média | Médio | Integração isolada por webhook; o sistema funciona sem ela |
| Vazar senha do banco ou chave de API no GitHub | Média | Alto | Arquivo `.env` no `.gitignore` e `.env.example` sem valores reais |
| Telas diferentes do protótipo | Baixa | Médio | Reaproveitar o CSS e os tokens do protótipo no Dia 7 |

## 5.5 Organização no GitHub

- **Branch principal:** `main` (sempre funcionando).
- **Branches por etapa:** `dia-7/frontend`, `dia-8/backend`, `dia-9/ia-n8n`, unidas por *pull request*.
- **Commits padronizados** (*Conventional Commits*): `docs: adiciona documento de requisitos`, `feat: cadastro de produtos`, `fix: valida saldo na saída`.
- **Issues** para cada RF, com as etiquetas `must`, `should` e `could`, e um **Project (Kanban)** com as colunas *A fazer*, *Fazendo* e *Feito*.

## 5.6 Checklist da etapa (Dia 6)

- [x] Documento de requisitos (objetivo, problema, público-alvo, funcionalidades, benefícios, RF, RNF, RN e casos de uso)
- [x] Modelagem do banco de dados (DER, dicionário de dados e script SQL testado)
- [x] Arquitetura da solução (usuário → front-end → API → banco, com IA e N8N)
- [x] Protótipo das 6 telas + capturas de tela
- [x] Fluxogramas (movimentação, sequência e navegação)
- [ ] Link do Figma (seguir o guia em [04-prototipo.md](04-prototipo.md#46-como-montar-o-protótipo-no-figma-e-gerar-o-link))
- [x] Repositório publicado no GitHub: [github.com/santanaraphaela010-png/SmartStock-Raphaela](https://github.com/santanaraphaela010-png/SmartStock-Raphaela)
