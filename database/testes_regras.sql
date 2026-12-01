-- =============================================================
-- SmartStock - Testes das regras de negócio do banco
-- Executar em um banco de TESTE já com schema.sql + seed.sql:
--   psql -d smartstock -f testes_regras.sql
-- Tudo roda dentro de uma transação que é desfeita no final
-- (ROLLBACK), então os dados não são alterados.
-- Cada teste mostra PASSOU ou FALHOU.
-- =============================================================
\set ON_ERROR_STOP on
BEGIN;

CREATE TEMP TABLE resultado (teste TEXT, status TEXT);

CREATE OR REPLACE PROCEDURE pg_temp.espera_erro(p_sql TEXT, p_nome TEXT) AS $$
BEGIN
    EXECUTE p_sql;
    INSERT INTO resultado VALUES (p_nome, 'FALHOU (não deu erro)');
EXCEPTION WHEN OTHERS THEN
    INSERT INTO resultado VALUES (p_nome, 'PASSOU');
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE PROCEDURE pg_temp.confere(p_sql TEXT, p_nome TEXT) AS $$
DECLARE
    v_ok BOOLEAN;
BEGIN
    EXECUTE p_sql INTO v_ok;
    INSERT INTO resultado VALUES (p_nome, CASE WHEN v_ok THEN 'PASSOU' ELSE 'FALHOU' END);
END;
$$ LANGUAGE plpgsql;

-- Dados iniciais esperados (seed)
CALL pg_temp.confere($$SELECT (SELECT total_produtos = 12 AND total_itens = 318
                          AND valor_total_estoque = 66514.00 AND produtos_para_repor = 4
                          FROM vw_dashboard_indicadores)$$, 'T01 indicadores do seed');

-- RN02: saída maior que o saldo (SSD tem 4 un.)
CALL pg_temp.espera_erro($$INSERT INTO movimentacoes (produto_id, tipo, quantidade, usuario_id) VALUES (7, 'SAIDA', 5, 3)$$,
                           'T02 saída maior que o saldo é bloqueada');
-- RN09: histórico imutável
CALL pg_temp.espera_erro($$UPDATE movimentacoes SET quantidade = 1 WHERE id = 1$$, 'T03 movimentação não pode ser editada');
CALL pg_temp.espera_erro($$DELETE FROM movimentacoes WHERE id = 1$$,              'T04 movimentação não pode ser apagada');
-- Restrições de domínio
CALL pg_temp.espera_erro($$UPDATE produtos SET quantidade = -1 WHERE id = 1$$,  'T05 quantidade negativa é bloqueada');
CALL pg_temp.espera_erro($$INSERT INTO movimentacoes (produto_id, tipo, quantidade, usuario_id) VALUES (1, 'TROCA', 1, 3)$$, 'T06 tipo inválido é bloqueado');
CALL pg_temp.espera_erro($$INSERT INTO movimentacoes (produto_id, tipo, quantidade, usuario_id) VALUES (1, 'ENTRADA', 0, 3)$$, 'T07 quantidade zero é bloqueada');
CALL pg_temp.espera_erro($$INSERT INTO movimentacoes (produto_id, tipo, quantidade) VALUES (1, 'ENTRADA', 1)$$, 'T08 movimentação sem usuário é bloqueada');
CALL pg_temp.espera_erro($$INSERT INTO produtos (nome, sku, categoria_id, preco) VALUES ('X', 'PER-001', 1, 1)$$, 'T09 SKU duplicado é bloqueado');
CALL pg_temp.espera_erro($$INSERT INTO produtos (nome, sku, categoria_id, preco) VALUES ('X', 'X-1', 1, -5)$$, 'T10 preço negativo é bloqueado');
-- RN06 / integridade referencial
CALL pg_temp.espera_erro($$DELETE FROM produtos WHERE id = 1$$,   'T11 produto com movimentações não é apagado (deve ser inativado)');
CALL pg_temp.espera_erro($$DELETE FROM categorias WHERE id = 1$$, 'T12 categoria com produtos não é apagada');
CALL pg_temp.espera_erro($$DELETE FROM usuarios WHERE id = 3$$,   'T13 usuário com movimentações não é apagado (deve ser desativado)');

-- RN01 + RN04: entrada atualiza o saldo e resolve o alerta
INSERT INTO movimentacoes (produto_id, tipo, quantidade, usuario_id, observacao) VALUES (7, 'ENTRADA', 30, 2, 'Teste');
CALL pg_temp.confere($$SELECT (SELECT quantidade = 34 FROM produtos WHERE id = 7)$$, 'T14 entrada soma no saldo (4 + 30 = 34)');
CALL pg_temp.confere($$SELECT NOT EXISTS (SELECT 1 FROM alertas_reposicao WHERE produto_id = 7 AND status = 'ABERTO')$$,
                       'T15 alerta do SSD foi resolvido');

-- RN04: saída que leva ao mínimo cria alerta (teclado: 42 - 27 = 15 = mínimo)
INSERT INTO movimentacoes (produto_id, tipo, quantidade, usuario_id) VALUES (1, 'SAIDA', 27, 3);
CALL pg_temp.confere($$SELECT (SELECT quantidade = 15 FROM produtos WHERE id = 1)$$, 'T16 saída subtrai do saldo (42 - 27 = 15)');
CALL pg_temp.confere($$SELECT EXISTS (SELECT 1 FROM alertas_reposicao WHERE produto_id = 1 AND status = 'ABERTO')$$,
                       'T17 saldo igual ao mínimo gera alerta');
INSERT INTO movimentacoes (produto_id, tipo, quantidade, usuario_id) VALUES (1, 'SAIDA', 1, 3);
CALL pg_temp.confere($$SELECT (SELECT COUNT(*) = 1 FROM alertas_reposicao WHERE produto_id = 1 AND status = 'ABERTO')$$,
                       'T18 no máximo 1 alerta aberto por produto');

-- RN05: produto inativo não movimenta e tem o alerta encerrado
UPDATE produtos SET ativo = FALSE WHERE id = 1;
CALL pg_temp.confere($$SELECT NOT EXISTS (SELECT 1 FROM alertas_reposicao WHERE produto_id = 1 AND status = 'ABERTO')$$,
                       'T19 inativar produto encerra o alerta');
CALL pg_temp.espera_erro($$INSERT INTO movimentacoes (produto_id, tipo, quantidade, usuario_id) VALUES (1, 'ENTRADA', 1, 3)$$,
                           'T20 produto inativo não pode ser movimentado');
CALL pg_temp.confere($$SELECT (SELECT total_produtos = 11 FROM vw_dashboard_indicadores)$$, 'T21 inativo sai dos indicadores');

-- RN06: produto sem movimentações pode ser apagado; cadastro com 0 não gera alerta
INSERT INTO produtos (nome, sku, categoria_id, preco, estoque_minimo) VALUES ('Produto teste', 'TST-001', 1, 10, 5);
CALL pg_temp.confere($$SELECT NOT EXISTS (SELECT 1 FROM alertas_reposicao a JOIN produtos p ON p.id = a.produto_id WHERE p.sku = 'TST-001')$$,
                       'T22 cadastro novo (sem movimentação) não gera alerta');
DELETE FROM produtos WHERE sku = 'TST-001';
CALL pg_temp.confere($$SELECT NOT EXISTS (SELECT 1 FROM produtos WHERE sku = 'TST-001')$$, 'T23 produto sem movimentações é apagado');

-- Login: senha confere com o hash bcrypt
CALL pg_temp.confere($$SELECT (SELECT senha_hash = crypt('SmartStock@2026', senha_hash) FROM usuarios WHERE email = 'santanaraphaela010@gmail.com')$$,
                       'T24 senha confere com o hash bcrypt');
CALL pg_temp.confere($$SELECT (SELECT senha_hash <> crypt('senha-errada', senha_hash) FROM usuarios WHERE email = 'santanaraphaela010@gmail.com')$$,
                       'T25 senha errada não confere');

SELECT teste, status FROM resultado ORDER BY teste;
SELECT COUNT(*) FILTER (WHERE status = 'PASSOU') AS passou,
       COUNT(*) FILTER (WHERE status <> 'PASSOU') AS falhou
  FROM resultado;

ROLLBACK;
