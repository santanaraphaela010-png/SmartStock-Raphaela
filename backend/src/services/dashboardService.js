// Dados do Dashboard (RF10): indicadores, gráfico mensal, valor por categoria,
// produtos com estoque baixo e últimas movimentações.
import { query } from "../config/db.js";
import * as formato from "../utils/formatos.js";
import * as movimentacoesService from "./movimentacoesService.js";

/** `referencia` = "aaaa-mm-dd" que define o "mês atual" (padrão: hoje no fuso do Brasil). */
export async function indicadores(referencia = null) {
  const { rows } = await query(
    `WITH ref AS (SELECT date_trunc('month', COALESCE($1::date, CURRENT_DATE)) AS mes)
     SELECT
       (SELECT COUNT(*) FROM produtos WHERE ativo)                                   AS total_produtos,
       (SELECT COALESCE(SUM(quantidade), 0) FROM produtos WHERE ativo)               AS total_itens,
       (SELECT COALESCE(SUM(quantidade * preco), 0) FROM produtos WHERE ativo)       AS valor_total,
       (SELECT COUNT(*) FROM produtos WHERE ativo AND quantidade <= estoque_minimo)  AS para_repor,
       (SELECT COUNT(*) FROM produtos WHERE ativo AND quantidade = 0)                AS sem_estoque,
       (SELECT COUNT(*) FROM categorias)                                             AS total_categorias,
       (SELECT COUNT(*) FROM alertas_reposicao WHERE status = 'ABERTO')              AS alertas_abertos,
       COUNT(m.id)                                                                   AS movimentacoes_mes,
       COUNT(m.id) FILTER (WHERE m.tipo = 'ENTRADA')                                 AS entradas_mes,
       COUNT(m.id) FILTER (WHERE m.tipo = 'SAIDA')                                   AS saidas_mes,
       COALESCE(SUM(m.quantidade) FILTER (WHERE m.tipo = 'ENTRADA'), 0)              AS unidades_entrada_mes,
       COALESCE(SUM(m.quantidade) FILTER (WHERE m.tipo = 'SAIDA'), 0)                AS unidades_saida_mes,
       to_char((SELECT mes FROM ref), 'YYYY-MM')                                     AS mes_referencia
     FROM ref
     LEFT JOIN movimentacoes m ON date_trunc('month', m.data_movimentacao) = ref.mes
     GROUP BY ref.mes`,
    [referencia],
  );
  const r = rows[0];
  return {
    mesReferencia: r.mes_referencia,
    totalProdutos: r.total_produtos,
    totalCategorias: r.total_categorias,
    totalItens: r.total_itens,
    valorTotal: formato.arredondar(r.valor_total),
    paraRepor: r.para_repor,
    semEstoque: r.sem_estoque,
    alertasAbertos: r.alertas_abertos,
    movimentacoesMes: r.movimentacoes_mes,
    entradasMes: r.entradas_mes,
    saidasMes: r.saidas_mes,
    unidadesEntradaMes: r.unidades_entrada_mes,
    unidadesSaidaMes: r.unidades_saida_mes,
  };
}

/** Unidades de entrada e saída por mês, nos últimos `meses` meses até a referência. */
export async function movimentacoesMensais(meses = 6, referencia = null) {
  const { rows } = await query(
    `WITH ref AS (SELECT date_trunc('month', COALESCE($2::date, CURRENT_DATE)) AS mes)
     SELECT to_char(g.mes, 'YYYY-MM') AS mes,
            COALESCE(SUM(m.quantidade) FILTER (WHERE m.tipo = 'ENTRADA'), 0) AS entradas,
            COALESCE(SUM(m.quantidade) FILTER (WHERE m.tipo = 'SAIDA'), 0)   AS saidas
       FROM ref,
            generate_series(ref.mes - ($1::int - 1) * INTERVAL '1 month', ref.mes, INTERVAL '1 month') AS g(mes)
       LEFT JOIN movimentacoes m ON date_trunc('month', m.data_movimentacao) = g.mes
      GROUP BY g.mes
      ORDER BY g.mes`,
    [meses, referencia],
  );
  return rows.map((r) => ({ mes: r.mes, entradas: r.entradas, saidas: r.saidas, saldo: r.entradas - r.saidas }));
}

/** Valor em estoque por categoria (RN11), do maior para o menor. */
export async function valorPorCategoria() {
  const { rows } = await query(
    `SELECT c.id, c.nome,
            COUNT(p.id)                              AS produtos,
            COALESCE(SUM(p.quantidade), 0)           AS itens,
            COALESCE(SUM(p.quantidade * p.preco), 0) AS valor
       FROM categorias c
       LEFT JOIN produtos p ON p.categoria_id = c.id AND p.ativo
      GROUP BY c.id, c.nome
      ORDER BY valor DESC, c.nome`,
  );
  const total = rows.reduce((s, r) => s + r.valor, 0);
  return rows.map((r) => ({
    id: r.id,
    nome: r.nome,
    produtos: r.produtos,
    itens: r.itens,
    valor: formato.arredondar(r.valor),
    percentual: total ? formato.arredondar((r.valor / total) * 100) : 0,
  }));
}

/** Produtos ativos no estoque mínimo ou abaixo (RN04), do mais crítico ao menos crítico, com sugestão de compra (RN07). */
export async function estoqueBaixo(multiplicador = 2) {
  const { rows } = await query(
    `SELECT p.id, p.nome, p.sku, p.descricao, p.categoria_id, c.nome AS categoria,
            p.quantidade, p.estoque_minimo, p.preco, p.ativo, p.data_cadastro, p.data_atualizacao
       FROM produtos p
       JOIN categorias c ON c.id = p.categoria_id
      WHERE p.ativo AND p.quantidade <= p.estoque_minimo
      ORDER BY p.quantidade::numeric / GREATEST(p.estoque_minimo, 1), p.nome`,
  );
  return rows.map((linha) => {
    const produto = formato.produto(linha);
    const sugestao = formato.sugestaoCompra(produto.quantidade, produto.estoqueMinimo, multiplicador);
    return { ...produto, sugestaoCompra: sugestao, custoReposicao: formato.arredondar(sugestao * produto.preco) };
  });
}

export async function ultimasMovimentacoes(limite = 6) {
  const { dados } = await movimentacoesService.listar({ paginacao: { pagina: 1, limite, offset: 0 } });
  return dados;
}

/** Tudo o que a tela de Dashboard precisa, em uma única requisição. */
export async function resumo({ referencia = null, meses = 6, limite = 6 } = {}) {
  const [ind, mensais, categorias, baixo, ultimas] = await Promise.all([
    indicadores(referencia),
    movimentacoesMensais(meses, referencia),
    valorPorCategoria(),
    estoqueBaixo(),
    ultimasMovimentacoes(limite),
  ]);
  return {
    indicadores: ind,
    movimentacoesMensais: mensais,
    valorPorCategoria: categorias,
    estoqueBaixo: baixo,
    ultimasMovimentacoes: ultimas,
  };
}
