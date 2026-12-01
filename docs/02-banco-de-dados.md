# 2. Modelagem do Banco de Dados — SmartStock

**SGBD escolhido:** PostgreSQL 14 ou superior (gratuito, robusto e com suporte a *triggers*, *views* e transações).\
**Arquivos:** [`database/schema.sql`](../database/schema.sql) (estrutura) · [`database/seed.sql`](../database/seed.sql) (dados de exemplo) · [`database/testes_regras.sql`](../database/testes_regras.sql) (testes automatizados das regras)

---

## 2.1 Modelo conceitual

As entidades do sistema e como se relacionam:

- Uma **categoria** classifica **muitos produtos**; cada produto pertence a **uma** categoria.
- Um **produto** possui **muitas movimentações**; cada movimentação é de **um** produto.
- Um **usuário** registra **muitas movimentações**; cada movimentação é registrada por **um** usuário.
- Um **produto** pode gerar **muitos alertas de reposição** ao longo do tempo, mas no máximo **um alerta aberto** por vez.

## 2.2 Diagrama Entidade-Relacionamento (DER)

![DER do SmartStock](img/02-der.png)

| Relacionamento | Cardinalidade | Chave estrangeira | Ao excluir o "pai" |
|---|---|---|---|
| categorias → produtos | 1 : N | `produtos.categoria_id` | **RESTRICT**: não exclui categoria com produtos |
| produtos → movimentacoes | 1 : N | `movimentacoes.produto_id` | **RESTRICT**: não exclui produto com histórico (é inativado) |
| usuarios → movimentacoes | 1 : N | `movimentacoes.usuario_id` | **RESTRICT**: usuário com histórico não é apagado (é desativado) |
| produtos → alertas_reposicao | 1 : N | `alertas_reposicao.produto_id` | **CASCADE**: os alertas são removidos junto |

> As tabelas **Produtos** e **Movimentações** exigidas na atividade estão completas (veja a seção 2.4). As tabelas **usuarios**, **categorias** e **alertas_reposicao** foram adicionadas para atender ao login, para normalizar o campo Categoria (evitando nomes digitados de formas diferentes) e para guardar o histórico de alertas que o N8N vai consumir.

## 2.3 Dicionário de dados

### Tabela `produtos`

| Coluna | Tipo | Nulo? | Restrições / padrão | Descrição |
|---|---|---|---|---|
| **id** | SERIAL | não | **PK** | Identificador do produto |
| **nome** | VARCHAR(120) | não | — | Nome do produto |
| sku | VARCHAR(30) | não | **UNIQUE** | Código interno único |
| descricao | TEXT | sim | — | Detalhes do produto |
| **categoria_id** | INTEGER | não | **FK** → categorias.id | Categoria do produto |
| **quantidade** | INTEGER | não | padrão 0 · CHECK ≥ 0 | Saldo atual, atualizado só por movimentações |
| **estoque_minimo** | INTEGER | não | padrão 0 · CHECK ≥ 0 | Nível que dispara o alerta de reposição |
| **preco** | NUMERIC(10,2) | não | CHECK ≥ 0 | Preço unitário de venda (R$) |
| ativo | BOOLEAN | não | padrão TRUE | FALSE = produto inativado |
| **data_cadastro** | TIMESTAMP | não | padrão agora | Data e hora do cadastro |
| data_atualizacao | TIMESTAMP | não | padrão agora | Última alteração |

### Tabela `movimentacoes`

| Coluna | Tipo | Nulo? | Restrições / padrão | Descrição |
|---|---|---|---|---|
| **id** | SERIAL | não | **PK** | Identificador da movimentação |
| **produto_id** | INTEGER | não | **FK** → produtos.id | Produto movimentado |
| **tipo** | VARCHAR(7) | não | CHECK IN ('ENTRADA','SAIDA') | Entrada ou saída |
| **quantidade** | INTEGER | não | CHECK > 0 | Unidades movimentadas |
| **data_movimentacao** | TIMESTAMP | não | padrão agora | Data e hora da movimentação |
| usuario_id | INTEGER | não | **FK** → usuarios.id | Quem registrou (auditoria) |
| observacao | VARCHAR(255) | sim | — | Nota fiscal, motivo etc. |

### Tabela `categorias`

| Coluna | Tipo | Nulo? | Restrições | Descrição |
|---|---|---|---|---|
| id | SERIAL | não | **PK** | Identificador |
| nome | VARCHAR(60) | não | **UNIQUE** | Nome da categoria |
| descricao | VARCHAR(255) | sim | — | Descrição |
| data_cadastro | TIMESTAMP | não | padrão agora | Data do cadastro |

### Tabela `usuarios`

| Coluna | Tipo | Nulo? | Restrições | Descrição |
|---|---|---|---|---|
| id | SERIAL | não | **PK** | Identificador |
| nome | VARCHAR(100) | não | — | Nome completo |
| email | VARCHAR(150) | não | **UNIQUE** | Login do usuário |
| senha_hash | VARCHAR(255) | não | — | Hash bcrypt da senha (a senha pura nunca é guardada) |
| perfil | VARCHAR(10) | não | CHECK IN ('ADMIN','GESTOR','OPERADOR') | Perfil de acesso |
| ativo | BOOLEAN | não | padrão TRUE | Usuário ativo |
| data_cadastro | TIMESTAMP | não | padrão agora | Data do cadastro |

### Tabela `alertas_reposicao`

| Coluna | Tipo | Nulo? | Restrições | Descrição |
|---|---|---|---|---|
| id | SERIAL | não | **PK** | Identificador |
| produto_id | INTEGER | não | **FK** → produtos.id | Produto em alerta |
| quantidade_atual | INTEGER | não | — | Saldo no momento do alerta |
| estoque_minimo | INTEGER | não | — | Mínimo no momento do alerta |
| status | VARCHAR(9) | não | CHECK IN ('ABERTO','RESOLVIDO') | Situação do alerta |
| notificado | BOOLEAN | não | padrão FALSE | O N8N marca TRUE após avisar |
| data_criacao | TIMESTAMP | não | padrão agora | Quando o alerta foi criado |
| data_resolucao | TIMESTAMP | sim | — | Quando o estoque foi normalizado |

Índice único parcial `uq_alerta_aberto_por_produto`: garante **no máximo 1 alerta ABERTO por produto**.

## 2.4 Correspondência com o mínimo exigido na atividade

| Exigido | Implementado |
|---|---|
| Produtos · ID | `produtos.id` (PK) |
| Produtos · Nome | `produtos.nome` |
| Produtos · Categoria | `produtos.categoria_id` → `categorias.nome` |
| Produtos · Quantidade | `produtos.quantidade` |
| Produtos · Estoque Mínimo | `produtos.estoque_minimo` |
| Produtos · Preço | `produtos.preco` |
| Produtos · Data de Cadastro | `produtos.data_cadastro` |
| Movimentações · ID | `movimentacoes.id` (PK) |
| Movimentações · Produto | `movimentacoes.produto_id` → `produtos` |
| Movimentações · Tipo (Entrada ou Saída) | `movimentacoes.tipo` ('ENTRADA' ou 'SAIDA') |
| Movimentações · Quantidade | `movimentacoes.quantidade` |
| Movimentações · Data | `movimentacoes.data_movimentacao` |

## 2.5 Regras de negócio garantidas pelo banco

Mesmo que o front-end ou a API falhem em validar, o banco protege a consistência dos dados:

| Mecanismo | Regra | Onde |
|---|---|---|
| Trigger `trg_aplicar_movimentacao` | Cada movimentação atualiza `produtos.quantidade` (RN01). Bloqueia saída maior que o saldo (RN02) e movimentação de produto inativo (RN05). Trava a linha do produto (`FOR UPDATE`) para evitar erro com dois usuários ao mesmo tempo. | `schema.sql` |
| Trigger `trg_verificar_estoque_minimo` | Cria ou atualiza o alerta quando a quantidade ≤ mínimo e resolve o alerta quando volta acima (RN04). | `schema.sql` |
| Trigger `trg_bloquear_alteracao_movimentacao` | Impede editar ou apagar movimentações, mantendo o histórico como auditoria (RN09). | `schema.sql` |
| CHECKs e NOT NULL | Quantidade ≥ 0, mínimo ≥ 0, preço ≥ 0, quantidade da movimentação > 0, tipo e perfil válidos e usuário obrigatório em toda movimentação (RNF06). | `schema.sql` |
| UNIQUE | SKU, e-mail e nome da categoria não se repetem. | `schema.sql` |
| FKs com RESTRICT | Não apaga produto com histórico, categoria com produtos nem usuário que já registrou movimentações (RN06). | `schema.sql` |

## 2.6 Views (consultas prontas para o Dia 8)

| View | Uso |
|---|---|
| `vw_produtos_status` | Lista de produtos ativos com categoria, valor em estoque e situação (NORMAL, ESTOQUE BAIXO ou SEM ESTOQUE). Usada nas telas de Produtos e Relatórios. |
| `vw_dashboard_indicadores` | Total de produtos, total de itens, valor total, produtos para repor e movimentações do mês. Usada nos cards do Dashboard. |
| `vw_movimentacoes_mensais` | Entradas x saídas por mês. Usada no gráfico do Dashboard. |

Exemplos de consultas:

```sql
-- Indicadores do dashboard
SELECT * FROM vw_dashboard_indicadores;

-- Produtos que precisam de reposição, com sugestão de compra (RN07)
SELECT nome, quantidade, estoque_minimo,
       GREATEST(2 * estoque_minimo - quantidade, 0) AS sugestao_compra
  FROM vw_produtos_status
 WHERE situacao <> 'NORMAL'
 ORDER BY quantidade;

-- Histórico de um produto
SELECT m.data_movimentacao, m.tipo, m.quantidade, u.nome AS usuario, m.observacao
  FROM movimentacoes m
  LEFT JOIN usuarios u ON u.id = m.usuario_id
 WHERE m.produto_id = 7
 ORDER BY m.data_movimentacao DESC;

-- Registrar uma saída (o trigger atualiza o saldo e os alertas)
INSERT INTO movimentacoes (produto_id, tipo, quantidade, usuario_id, observacao)
VALUES (1, 'SAIDA', 2, 3, 'Venda balcão');
```

## 2.7 Dados de exemplo (seed)

O arquivo `seed.sql` cria 3 usuários (um de cada perfil, todos com a senha `SmartStock@2026`), 6 categorias, 12 produtos e 239 movimentações entre junho e novembro de 2026. As quantidades dos produtos **não** são digitadas: elas resultam das movimentações, calculadas pelo trigger. São os mesmos dados mostrados no protótipo:

| Indicador | Valor |
|---|---|
| Produtos cadastrados | 12 |
| Itens em estoque | 318 |
| Valor em estoque | R$ 66.514,00 |
| Produtos para repor | 4 (Cabo de Rede Cat6, Mouse Óptico M200, SSD 480GB e Monitor 27") |
| Movimentações em nov/2026 | 42 |

## 2.8 Como executar

```bash
# 1. criar o banco
createdb smartstock

# 2. criar as tabelas, triggers e views
psql -d smartstock -f database/schema.sql

# 3. (opcional) carregar os dados de exemplo
psql -d smartstock -f database/seed.sql

# 4. (opcional) rodar os 25 testes das regras de negócio; nada é gravado (ROLLBACK)
psql -d smartstock -f database/testes_regras.sql
```

O script foi testado no **PostgreSQL 16**: estrutura, dados de exemplo e os **25 testes de regras passaram**. Os arquivos `schema.sql` e `seed.sql` também podem ser executados no pgAdmin (Query Tool → abrir o arquivo → executar). O `testes_regras.sql` usa comandos do `psql` e deve ser rodado pelo terminal. O indicador "movimentações do mês" usa a data atual do servidor, por isso, fora de novembro de 2026, ele mostra a contagem do mês corrente.
