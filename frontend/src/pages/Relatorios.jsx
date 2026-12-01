import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowLeftRight, BarChart3, Box, Download, Printer } from "lucide-react";
import { Botao, CabecalhoPagina, Cartao, EntradaData, Paginacao, SeloSituacao, Selecao, Tabela } from "../components/ui";
import { TabelaMovimentacoes } from "../components/TabelaMovimentacoes";
import { useEstoque } from "../hooks/useEstoque";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { usePaginacao } from "../hooks/usePaginacao";
import { agora } from "../services/api";
import { ordenarRecentes, produtosParaRepor, resumoMovimentacoes, situacao, sugestaoCompra, valorEmEstoque, valorPorCategoria } from "../utils/estoque";
import { brParaISO, comSinal, dataBR, dataHoraBR, dataISO, isoParaBR, moeda, numero, percentual } from "../utils/formatadores";
import { baixarCSV } from "../utils/exportar";

const TIPOS = [
  { id: "produtos", titulo: "Produtos cadastrados", descricao: "Saldo, valor e situação de todos os produtos", icone: Box },
  { id: "reposicao", titulo: "Estoque baixo", descricao: "Produtos no mínimo ou abaixo, com sugestão de compra", icone: AlertTriangle },
  { id: "movimentacoes", titulo: "Resumo das movimentações", descricao: "Entradas e saídas em um período", icone: ArrowLeftRight },
  { id: "categorias", titulo: "Valor por categoria", descricao: "Participação de cada categoria no valor total", icone: BarChart3 },
];

const Resumo = ({ itens }) => (
  <div className="resumo-rel">
    {itens.map(([rotulo, valor]) => (
      <div key={rotulo}>
        <span>{rotulo}</span>
        <b>{valor}</b>
      </div>
    ))}
  </div>
);

export default function Relatorios() {
  const { produtos, categorias, movimentacoes, usuarios } = useEstoque();
  const { usuario } = useAuth();
  const { mostrar } = useToast();
  const [parametros, setParametros] = useSearchParams();
  const tipo = TIPOS.some((t) => t.id === parametros.get("tipo")) ? parametros.get("tipo") : "produtos";
  const hoje = agora();
  const [categoria, setCategoria] = useState("");
  const [periodo, setPeriodo] = useState({ inicio: dataBR(new Date(hoje.getFullYear(), hoje.getMonth(), 1)), fim: dataBR(hoje) });

  const nomeCategoria = Object.fromEntries(categorias.map((c) => [c.id, c.nome]));
  const nomeProduto = Object.fromEntries(produtos.map((p) => [p.id, p.nome]));
  const atual = TIPOS.find((t) => t.id === tipo);

  // ----- dados de cada relatório -----
  const listaProdutos = produtos.filter((p) => !categoria || p.categoriaId === Number(categoria)).sort((a, b) => a.sku.localeCompare(b.sku));
  const reposicao = produtosParaRepor(produtos);
  const inicioISO = brParaISO(periodo.inicio);
  const fimISO = brParaISO(periodo.fim);
  const periodoValido = Boolean(inicioISO && fimISO && inicioISO <= fimISO);
  const resumo = useMemo(
    () => (periodoValido ? resumoMovimentacoes(ordenarRecentes(movimentacoes), inicioISO, fimISO) : resumoMovimentacoes([], "", "")),
    [movimentacoes, inicioISO, fimISO, periodoValido],
  );
  const porProduto = useMemo(() => {
    const mapa = {};
    resumo.movimentacoes.forEach((m) => {
      mapa[m.produtoId] ??= { id: m.produtoId, entradas: 0, saidas: 0, registros: 0 };
      mapa[m.produtoId][m.tipo === "ENTRADA" ? "entradas" : "saidas"] += m.quantidade;
      mapa[m.produtoId].registros += 1;
    });
    return Object.values(mapa).sort((a, b) => b.saidas - a.saidas);
  }, [resumo]);
  const paginacao = usePaginacao(resumo.movimentacoes, 10);
  const porCategoria = valorPorCategoria(produtos, categorias);
  const totalCategorias = porCategoria.reduce((s, c) => s + c.valor, 0) || 1;

  function exportarCSV() {
    const tabelas = {
      produtos: [
        ["SKU", "Produto", "Categoria", "Quantidade", "Estoque mínimo", "Preço unitário", "Valor em estoque", "Situação"],
        listaProdutos.map((p) => [p.sku, p.nome, nomeCategoria[p.categoriaId], p.quantidade, p.estoqueMinimo, p.preco.toFixed(2).replace(".", ","), valorEmEstoque(p).toFixed(2).replace(".", ","), situacao(p).rotulo]),
      ],
      reposicao: [
        ["SKU", "Produto", "Categoria", "Quantidade atual", "Estoque mínimo", "Sugestão de compra", "Valor estimado", "Situação"],
        reposicao.map((p) => [p.sku, p.nome, nomeCategoria[p.categoriaId], p.quantidade, p.estoqueMinimo, sugestaoCompra(p), (sugestaoCompra(p) * p.preco).toFixed(2).replace(".", ","), situacao(p).rotulo]),
      ],
      movimentacoes: [
        ["Data", "Produto", "Tipo", "Quantidade", "Usuário", "Observação"],
        resumo.movimentacoes.map((m) => [dataHoraBR(m.data), nomeProduto[m.produtoId] ?? "Produto inativo", m.tipo === "ENTRADA" ? "Entrada" : "Saída", m.quantidade, usuarios.find((u) => u.id === m.usuarioId)?.nome ?? "", m.observacao]),
      ],
      categorias: [
        ["Categoria", "Produtos", "Itens", "Valor em estoque", "% do total"],
        porCategoria.map((c) => [c.nome, c.produtos, c.itens, c.valor.toFixed(2).replace(".", ","), ((c.valor / totalCategorias) * 100).toFixed(1).replace(".", ",")]),
      ],
    };
    const [cabecalho, linhas] = tabelas[tipo];
    baixarCSV(`relatorio-${tipo}-${dataISO(hoje)}.csv`, cabecalho, linhas);
    mostrar("Relatório exportado para Excel (CSV).");
  }

  const cabecalhoRelatorio = (filtros) => (
    <div className="cartao-cab">
      <div>
        <h2>{atual.titulo}</h2>
        <p>
          Gerado em {dataHoraBR(hoje)} por {usuario?.nome}
        </p>
      </div>
      {filtros && <div className="filtros-rel">{filtros}</div>}
    </div>
  );

  return (
    <>
      <CabecalhoPagina
        titulo="Relatórios"
        descricao="Relatórios gerenciais do estoque, com exportação para Excel e PDF."
        acoes={
          <>
            <Botao variante="secundario" icone={Download} onClick={exportarCSV}>
              Excel (CSV)
            </Botao>
            <Botao icone={Printer} onClick={() => window.print()}>
              Imprimir / PDF
            </Botao>
          </>
        }
      />

      <div className="abas-relatorio" role="tablist" aria-label="Tipo de relatório">
        {TIPOS.map(({ id, titulo, descricao, icone: Icone }) => (
          <button key={id} type="button" role="tab" className="aba-rel" aria-selected={tipo === id} onClick={() => setParametros({ tipo: id }, { replace: true })}>
            <div className={`kpi-icone${id === "reposicao" ? " critico" : ""}`}>
              <Icone size={18} aria-hidden="true" />
            </div>
            <div>
              <b>{titulo}</b>
              <span>{descricao}</span>
            </div>
          </button>
        ))}
      </div>

      <Cartao role="tabpanel" aria-label={atual.titulo}>
        {tipo === "produtos" && (
          <>
            {cabecalhoRelatorio(
              <>
                <label className="sr-only" htmlFor="r-categoria">
                  Categoria
                </label>
                <Selecao id="r-categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} vazio="Todas as categorias" opcoes={categorias.map((c) => ({ valor: String(c.id), rotulo: c.nome }))} />
              </>,
            )}
            <Resumo
              itens={[
                ["Produtos", numero(listaProdutos.length)],
                ["Itens em estoque", numero(listaProdutos.reduce((s, p) => s + p.quantidade, 0))],
                ["Valor total", moeda(listaProdutos.reduce((s, p) => s + valorEmEstoque(p), 0))],
                ["Com estoque baixo", numero(listaProdutos.filter((p) => p.quantidade <= p.estoqueMinimo).length)],
              ]}
            />
            <Tabela
              rodape
              rotulo="Produtos cadastrados"
              linhas={listaProdutos}
              colunas={[
                { chave: "sku", titulo: "SKU", render: (p) => <span className="sub">{p.sku}</span>, rodape: "Total" },
                { chave: "nome", titulo: "Produto", render: (p) => <span className="nome-item">{p.nome}</span> },
                { chave: "categoria", titulo: "Categoria", render: (p) => nomeCategoria[p.categoriaId] },
                { chave: "quantidade", titulo: "Qtd.", alinhar: "direita", render: (p) => numero(p.quantidade), rodape: numero(listaProdutos.reduce((s, p) => s + p.quantidade, 0)) },
                { chave: "minimo", titulo: "Mín.", alinhar: "direita", render: (p) => numero(p.estoqueMinimo) },
                { chave: "preco", titulo: "Preço unit.", alinhar: "direita", render: (p) => <span className="nowrap">{moeda(p.preco)}</span> },
                { chave: "valor", titulo: "Valor em estoque", alinhar: "direita", render: (p) => <b className="nowrap">{moeda(valorEmEstoque(p))}</b>, rodape: moeda(listaProdutos.reduce((s, p) => s + valorEmEstoque(p), 0)) },
                { chave: "situacao", titulo: "Situação", render: (p) => <SeloSituacao produto={p} /> },
              ]}
            />
          </>
        )}

        {tipo === "reposicao" && (
          <>
            {cabecalhoRelatorio()}
            <Resumo
              itens={[
                ["Produtos com estoque baixo", numero(reposicao.length)],
                ["Sem estoque", numero(reposicao.filter((p) => p.quantidade === 0).length)],
                ["Unidades sugeridas", numero(reposicao.reduce((s, p) => s + sugestaoCompra(p), 0))],
                ["Investimento estimado*", moeda(reposicao.reduce((s, p) => s + sugestaoCompra(p) * p.preco, 0))],
              ]}
            />
            <Tabela
              rotulo="Produtos com estoque baixo"
              linhas={reposicao}
              vazio="Nenhum produto está no estoque mínimo ou abaixo dele."
              colunas={[
                { chave: "sku", titulo: "SKU", render: (p) => <span className="sub">{p.sku}</span> },
                { chave: "nome", titulo: "Produto", render: (p) => <span className="nome-item">{p.nome}</span> },
                { chave: "categoria", titulo: "Categoria", render: (p) => nomeCategoria[p.categoriaId] },
                { chave: "quantidade", titulo: "Qtd. atual", alinhar: "direita", render: (p) => <span className="qtd-baixa">{p.quantidade}</span> },
                { chave: "minimo", titulo: "Estoque mín.", alinhar: "direita", render: (p) => p.estoqueMinimo },
                { chave: "sugestao", titulo: "Sugestão de compra", alinhar: "direita", render: (p) => <b>{sugestaoCompra(p)} un.</b> },
                { chave: "valor", titulo: "Valor estimado*", alinhar: "direita", render: (p) => <span className="nowrap">{moeda(sugestaoCompra(p) * p.preco)}</span> },
                { chave: "situacao", titulo: "Situação", render: (p) => <SeloSituacao produto={p} /> },
              ]}
            />
            <div className="paginacao">
              <span>* Sugestão de compra = 2 × estoque mínimo − quantidade atual. Valor estimado pelo preço de venda cadastrado.</span>
            </div>
          </>
        )}

        {tipo === "movimentacoes" && (
          <>
            {cabecalhoRelatorio(
              <>
                <EntradaData id="r-inicio" aria-label="Data inicial" valor={periodo.inicio} aoMudar={(v) => setPeriodo((p) => ({ ...p, inicio: v }))} erro={!inicioISO} />
                <span style={{ color: "var(--texto-2)" }}>até</span>
                <EntradaData id="r-fim" aria-label="Data final" valor={periodo.fim} aoMudar={(v) => setPeriodo((p) => ({ ...p, fim: v }))} erro={!fimISO || (inicioISO && fimISO && inicioISO > fimISO)} />
              </>,
            )}
            {!periodoValido && (
              <div className="paginacao" role="alert" style={{ color: "var(--critico)" }}>
                Informe um período válido no formato dd/mm/aaaa (a data inicial não pode ser depois da final).
              </div>
            )}
            <Resumo
              itens={[
                ["Movimentações", numero(resumo.total)],
                ["Unidades de entrada", comSinal(resumo.entradas)],
                ["Unidades de saída", comSinal(-resumo.saidas)],
                ["Saldo do período", comSinal(resumo.saldo)],
              ]}
            />
            <div className="cartao-cab">
              <div>
                <h2 style={{ fontSize: 15 }}>Resumo por produto</h2>
                <p>{periodoValido ? `Período de ${isoParaBR(inicioISO)} a ${isoParaBR(fimISO)}, ordenado pelas saídas` : "Informe um período válido para ver o resumo"}</p>
              </div>
            </div>
            <Tabela
              rotulo="Resumo por produto"
              linhas={porProduto}
              vazio="Nenhuma movimentação no período."
              colunas={[
                { chave: "produto", titulo: "Produto", render: (r) => <span className="nome-item">{nomeProduto[r.id] ?? "Produto inativo"}</span> },
                { chave: "registros", titulo: "Registros", alinhar: "direita", render: (r) => r.registros },
                { chave: "entradas", titulo: "Entradas (un.)", alinhar: "direita", render: (r) => comSinal(r.entradas) },
                { chave: "saidas", titulo: "Saídas (un.)", alinhar: "direita", render: (r) => comSinal(-r.saidas) },
                { chave: "saldo", titulo: "Saldo", alinhar: "direita", render: (r) => <b>{comSinal(r.entradas - r.saidas)}</b> },
              ]}
            />
            <div className="cartao-cab" style={{ borderTop: "1px solid var(--borda)" }}>
              <div>
                <h2 style={{ fontSize: 15 }}>Movimentações do período</h2>
              </div>
            </div>
            <TabelaMovimentacoes movimentacoes={paginacao.visiveis} produtos={produtos} usuarios={usuarios} />
            <Paginacao {...paginacao} nome="movimentações" />
          </>
        )}

        {tipo === "categorias" && (
          <>
            {cabecalhoRelatorio()}
            <Resumo
              itens={[
                ["Categorias", numero(porCategoria.length)],
                ["Valor total", moeda(porCategoria.reduce((s, c) => s + c.valor, 0))],
                ["Maior categoria", porCategoria[0]?.nome ?? "—"],
                ["Participação da maior", percentual(((porCategoria[0]?.valor ?? 0) / totalCategorias) * 100)],
              ]}
            />
            <Tabela
              rodape
              rotulo="Valor por categoria"
              linhas={porCategoria}
              colunas={[
                { chave: "nome", titulo: "Categoria", render: (c) => <span className="nome-item">{c.nome}</span>, rodape: "Total" },
                { chave: "produtos", titulo: "Produtos", alinhar: "direita", render: (c) => c.produtos, rodape: numero(porCategoria.reduce((s, c) => s + c.produtos, 0)) },
                { chave: "itens", titulo: "Itens", alinhar: "direita", render: (c) => numero(c.itens), rodape: numero(porCategoria.reduce((s, c) => s + c.itens, 0)) },
                { chave: "valor", titulo: "Valor em estoque", alinhar: "direita", render: (c) => <b className="nowrap">{moeda(c.valor)}</b>, rodape: moeda(porCategoria.reduce((s, c) => s + c.valor, 0)) },
                { chave: "pct", titulo: "% do total", alinhar: "direita", render: (c) => percentual((c.valor / totalCategorias) * 100), rodape: "100,0%" },
                {
                  chave: "barra",
                  titulo: "Participação",
                  render: (c) => (
                    <div className="barra-cat-trilho" style={{ minWidth: 120 }} aria-hidden="true">
                      <div style={{ width: `${(c.valor / (porCategoria[0]?.valor || 1)) * 100}%` }} />
                    </div>
                  ),
                },
              ]}
            />
          </>
        )}
      </Cartao>
    </>
  );
}
