-- =============================================================
-- SmartStock - Plataforma Inteligente de Gestão de Estoque
-- Modelo físico do banco de dados (PostgreSQL 14+)
-- Programa de Estágio de Férias - Desenvolvimento de Software - Dia 6
--
-- Como executar:
--   createdb smartstock
--   psql -d smartstock -f schema.sql
--   psql -d smartstock -f seed.sql            (dados de exemplo, opcional)
--   psql -d smartstock -f testes_regras.sql   (testes das regras, opcional)
-- =============================================================

BEGIN;

-- Extensão usada para gerar o hash das senhas (bcrypt) no seed.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -------------------------------------------------------------
-- 1. USUÁRIOS  (login e perfis de acesso)
-- -------------------------------------------------------------
CREATE TABLE usuarios (
    id              SERIAL       PRIMARY KEY,
    nome            VARCHAR(100) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    senha_hash      VARCHAR(255) NOT NULL,
    perfil          VARCHAR(10)  NOT NULL DEFAULT 'OPERADOR'
                    CHECK (perfil IN ('ADMIN', 'GESTOR', 'OPERADOR')),
    ativo           BOOLEAN      NOT NULL DEFAULT TRUE,
    data_cadastro   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -------------------------------------------------------------
-- 2. CATEGORIAS  (normaliza o campo "Categoria" do produto)
-- -------------------------------------------------------------
CREATE TABLE categorias (
    id              SERIAL       PRIMARY KEY,
    nome            VARCHAR(60)  NOT NULL UNIQUE,
    descricao       VARCHAR(255),
    data_cadastro   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -------------------------------------------------------------
-- 3. PRODUTOS  (tabela mínima exigida: ID, Nome, Categoria,
--    Quantidade, Estoque Mínimo, Preço, Data de Cadastro)
-- -------------------------------------------------------------
CREATE TABLE produtos (
    id                SERIAL        PRIMARY KEY,
    nome              VARCHAR(120)  NOT NULL,
    sku               VARCHAR(30)   NOT NULL UNIQUE,
    descricao         TEXT,
    categoria_id      INTEGER       NOT NULL
                      REFERENCES categorias (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    quantidade        INTEGER       NOT NULL DEFAULT 0 CHECK (quantidade >= 0),
    estoque_minimo    INTEGER       NOT NULL DEFAULT 0 CHECK (estoque_minimo >= 0),
    preco             NUMERIC(10,2) NOT NULL CHECK (preco >= 0),
    ativo             BOOLEAN       NOT NULL DEFAULT TRUE,
    data_cadastro     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_produtos_categoria ON produtos (categoria_id);
CREATE INDEX idx_produtos_nome      ON produtos (LOWER(nome));

-- -------------------------------------------------------------
-- 4. MOVIMENTAÇÕES  (tabela mínima exigida: ID, Produto,
--    Tipo (Entrada ou Saída), Quantidade, Data)
-- -------------------------------------------------------------
CREATE TABLE movimentacoes (
    id                 SERIAL       PRIMARY KEY,
    produto_id         INTEGER      NOT NULL
                       REFERENCES produtos (id) ON DELETE RESTRICT,   -- produto com histórico é inativado
    tipo               VARCHAR(7)   NOT NULL CHECK (tipo IN ('ENTRADA', 'SAIDA')),
    quantidade         INTEGER      NOT NULL CHECK (quantidade > 0),
    data_movimentacao  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    usuario_id         INTEGER      NOT NULL
                       REFERENCES usuarios (id) ON DELETE RESTRICT,   -- usuário com histórico é desativado
    observacao         VARCHAR(255)
);

CREATE INDEX idx_mov_produto ON movimentacoes (produto_id);
CREATE INDEX idx_mov_data    ON movimentacoes (data_movimentacao);

-- -------------------------------------------------------------
-- 5. ALERTAS DE REPOSIÇÃO  (histórico dos alertas; consumido
--    pelo N8N para enviar e-mail/WhatsApp e pelo agente de IA)
-- -------------------------------------------------------------
CREATE TABLE alertas_reposicao (
    id                 SERIAL      PRIMARY KEY,
    produto_id         INTEGER     NOT NULL
                       REFERENCES produtos (id) ON UPDATE CASCADE ON DELETE CASCADE,
    quantidade_atual   INTEGER     NOT NULL,
    estoque_minimo     INTEGER     NOT NULL,
    status             VARCHAR(9)  NOT NULL DEFAULT 'ABERTO'
                       CHECK (status IN ('ABERTO', 'RESOLVIDO')),
    notificado         BOOLEAN     NOT NULL DEFAULT FALSE,  -- N8N marca TRUE após avisar
    data_criacao       TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_resolucao     TIMESTAMP
);

-- Garante no máximo UM alerta aberto por produto.
CREATE UNIQUE INDEX uq_alerta_aberto_por_produto
    ON alertas_reposicao (produto_id) WHERE status = 'ABERTO';

-- =============================================================
-- REGRAS DE NEGÓCIO NO BANCO (garantem consistência mesmo se a
-- API falhar em validar)
-- =============================================================

-- RN01/RN02/RN05: cada movimentação atualiza o saldo do produto e
-- uma saída nunca pode deixar o estoque negativo.
CREATE OR REPLACE FUNCTION fn_aplicar_movimentacao()
RETURNS TRIGGER AS $$
DECLARE
    v_saldo INTEGER;
    v_ativo BOOLEAN;
BEGIN
    SELECT quantidade, ativo INTO v_saldo, v_ativo
      FROM produtos
     WHERE id = NEW.produto_id
       FOR UPDATE;                       -- trava a linha (concorrência)

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Produto % não encontrado', NEW.produto_id;
    END IF;

    IF NOT v_ativo THEN
        RAISE EXCEPTION 'Produto % está inativo e não pode ser movimentado', NEW.produto_id;
    END IF;

    IF NEW.tipo = 'SAIDA' AND NEW.quantidade > v_saldo THEN
        RAISE EXCEPTION 'Estoque insuficiente para o produto % (saldo: %, solicitado: %)',
                        NEW.produto_id, v_saldo, NEW.quantidade;
    END IF;

    UPDATE produtos
       SET quantidade = quantidade
                      + CASE WHEN NEW.tipo = 'ENTRADA' THEN NEW.quantidade
                             ELSE -NEW.quantidade END,
           data_atualizacao = CURRENT_TIMESTAMP
     WHERE id = NEW.produto_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_aplicar_movimentacao
BEFORE INSERT ON movimentacoes
FOR EACH ROW EXECUTE FUNCTION fn_aplicar_movimentacao();

-- RN04: produto com quantidade <= estoque mínimo gera alerta de
-- reposição; quando o saldo volta a ficar acima do mínimo, o
-- alerta aberto é resolvido automaticamente.
CREATE OR REPLACE FUNCTION fn_verificar_estoque_minimo()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.ativo AND NEW.quantidade <= NEW.estoque_minimo THEN
        INSERT INTO alertas_reposicao (produto_id, quantidade_atual, estoque_minimo)
        VALUES (NEW.id, NEW.quantidade, NEW.estoque_minimo)
        ON CONFLICT (produto_id) WHERE status = 'ABERTO'
        DO UPDATE SET quantidade_atual = EXCLUDED.quantidade_atual,
                      estoque_minimo   = EXCLUDED.estoque_minimo;
    ELSE
        UPDATE alertas_reposicao
           SET status = 'RESOLVIDO',
               data_resolucao = CURRENT_TIMESTAMP
         WHERE produto_id = NEW.id
           AND status = 'ABERTO';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Só dispara quando o produto já tem movimentação ou quando o
-- usuário altera o mínimo/status; um produto recém-cadastrado com
-- quantidade 0 e sem movimentações não gera alerta.
CREATE TRIGGER trg_verificar_estoque_minimo
AFTER UPDATE OF quantidade, estoque_minimo, ativo ON produtos
FOR EACH ROW EXECUTE FUNCTION fn_verificar_estoque_minimo();

-- RN09: movimentações são o histórico (auditoria) do estoque e não
-- podem ser alteradas nem apagadas. Um erro é corrigido com uma
-- movimentação inversa (ex.: entrada para estornar uma saída errada).
CREATE OR REPLACE FUNCTION fn_bloquear_alteracao_movimentacao()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Movimentações não podem ser alteradas ou excluídas. Registre uma movimentação inversa para corrigir.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_bloquear_alteracao_movimentacao
BEFORE UPDATE OR DELETE ON movimentacoes
FOR EACH ROW EXECUTE FUNCTION fn_bloquear_alteracao_movimentacao();

-- =============================================================
-- VIEWS (consultas prontas para Dashboard e Relatórios)
-- =============================================================

-- Situação de cada produto ativo.
CREATE OR REPLACE VIEW vw_produtos_status AS
SELECT p.id,
       p.nome,
       p.sku,
       c.nome                                  AS categoria,
       p.quantidade,
       p.estoque_minimo,
       p.preco,
       (p.quantidade * p.preco)::NUMERIC(12,2) AS valor_em_estoque,
       CASE
           WHEN p.quantidade = 0                THEN 'SEM ESTOQUE'
           WHEN p.quantidade <= p.estoque_minimo THEN 'ESTOQUE BAIXO'
           ELSE 'NORMAL'
       END                                     AS situacao,
       p.data_cadastro
  FROM produtos p
  JOIN categorias c ON c.id = p.categoria_id
 WHERE p.ativo;

-- Indicadores do Dashboard.
CREATE OR REPLACE VIEW vw_dashboard_indicadores AS
SELECT
    (SELECT COUNT(*) FROM produtos WHERE ativo)                          AS total_produtos,
    (SELECT COALESCE(SUM(quantidade), 0) FROM produtos WHERE ativo)      AS total_itens,
    (SELECT COALESCE(SUM(quantidade * preco), 0)::NUMERIC(14,2)
       FROM produtos WHERE ativo)                                        AS valor_total_estoque,
    (SELECT COUNT(*) FROM produtos
      WHERE ativo AND quantidade <= estoque_minimo)                      AS produtos_para_repor,
    (SELECT COUNT(*) FROM movimentacoes
      WHERE date_trunc('month', data_movimentacao)
          = date_trunc('month', CURRENT_DATE))                           AS movimentacoes_mes;

-- Entradas x saídas por mês (gráfico do Dashboard / Relatórios).
CREATE OR REPLACE VIEW vw_movimentacoes_mensais AS
SELECT date_trunc('month', data_movimentacao)::DATE                          AS mes,
       COALESCE(SUM(quantidade) FILTER (WHERE tipo = 'ENTRADA'), 0)          AS entradas,
       COALESCE(SUM(quantidade) FILTER (WHERE tipo = 'SAIDA'), 0)            AS saidas
  FROM movimentacoes
 GROUP BY 1
 ORDER BY 1;

COMMIT;
