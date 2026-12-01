import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Download, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { BotaoIcone, Botao, CabecalhoPagina, Cartao, DialogoConfirmacao, Entrada, Paginacao, SeloSituacao, Selecao, Tabela, Aviso } from "../components/ui";
import { FormularioProduto } from "../components/FormularioProduto";
import { useEstoque } from "../hooks/useEstoque";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { usePaginacao } from "../hooks/usePaginacao";
import { situacao } from "../utils/estoque";
import { dataBR, moeda, numero } from "../utils/formatadores";
import { baixarCSV } from "../utils/exportar";
import { pode } from "../utils/permissoes";

const OPCOES_SITUACAO = [
  { valor: "NORMAL", rotulo: "Normal" },
  { valor: "BAIXO", rotulo: "Estoque baixo" },
  { valor: "SEM", rotulo: "Sem estoque" },
];

export default function Produtos() {
  const { produtos, categorias, movimentacoes, excluirProduto } = useEstoque();
  const { usuario } = useAuth();
  const { mostrar } = useToast();
  const [parametros, setParametros] = useSearchParams();
  const busca = parametros.get("busca") || "";
  const [categoria, setCategoria] = useState("");
  const [filtroSituacao, setFiltroSituacao] = useState(parametros.get("situacao") || "");
  const [editando, setEditando] = useState(null); // null = fechado, "novo" ou produto
  const [excluindo, setExcluindo] = useState(null);
  const [excluindoAgora, setExcluindoAgora] = useState(false);
  const podeGerenciar = pode(usuario, "gerenciarProdutos");

  const nomeCategoria = useMemo(() => Object.fromEntries(categorias.map((c) => [c.id, c.nome])), [categorias]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return produtos
      .filter((p) => !termo || p.nome.toLowerCase().includes(termo) || p.sku.toLowerCase().includes(termo))
      .filter((p) => !categoria || p.categoriaId === Number(categoria))
      .filter((p) => !filtroSituacao || situacao(p).chave === filtroSituacao)
      .sort((a, b) => a.sku.localeCompare(b.sku));
  }, [produtos, busca, categoria, filtroSituacao]);

  const paginacao = usePaginacao(filtrados, 10);

  const mudarBusca = (valor) =>
    setParametros(
      (p) => {
        if (valor) p.set("busca", valor);
        else p.delete("busca");
        return p;
      },
      { replace: true },
    );

  const qtdMovimentacoes = (id) => movimentacoes.filter((m) => m.produtoId === id).length;

  async function confirmarExclusao() {
    setExcluindoAgora(true);
    try {
      const { inativado } = await excluirProduto(excluindo.id);
      mostrar(inativado ? "Produto inativado." : "Produto excluído.");
      setExcluindo(null);
    } catch (erro) {
      mostrar(erro.message, "erro");
    } finally {
      setExcluindoAgora(false);
    }
  }

  function exportar() {
    baixarCSV(
      "produtos.csv",
      ["SKU", "Produto", "Categoria", "Quantidade", "Estoque mínimo", "Preço", "Situação", "Data de cadastro"],
      filtrados.map((p) => [p.sku, p.nome, nomeCategoria[p.categoriaId], p.quantidade, p.estoqueMinimo, p.preco.toFixed(2).replace(".", ","), situacao(p).rotulo, dataBR(`${p.dataCadastro}T00:00`)]),
    );
    mostrar("Lista de produtos exportada (CSV).");
  }

  const colunas = [
    {
      chave: "nome",
      titulo: "Produto",
      render: (p) => (
        <>
          <div className="nome-item">{p.nome}</div>
          <div className="sub">SKU {p.sku}</div>
        </>
      ),
    },
    { chave: "categoria", titulo: "Categoria", render: (p) => nomeCategoria[p.categoriaId] },
    { chave: "quantidade", titulo: "Quantidade", alinhar: "direita", render: (p) => <span className={p.quantidade <= p.estoqueMinimo ? "qtd-baixa" : undefined}>{numero(p.quantidade)}</span> },
    { chave: "estoqueMinimo", titulo: "Estoque mín.", alinhar: "direita", render: (p) => numero(p.estoqueMinimo) },
    { chave: "preco", titulo: "Preço", alinhar: "direita", render: (p) => <span className="nowrap">{moeda(p.preco)}</span> },
    { chave: "situacao", titulo: "Situação", render: (p) => <SeloSituacao produto={p} /> },
    { chave: "cadastro", titulo: "Data de cadastro", render: (p) => dataBR(`${p.dataCadastro}T00:00`) },
  ];
  if (podeGerenciar)
    colunas.push({
      chave: "acoes",
      titulo: "Ações",
      alinhar: "direita",
      render: (p) => (
        <span className="nowrap">
          <BotaoIcone icone={Pencil} rotulo={`Editar ${p.nome}`} onClick={() => setEditando(p)} />
          <BotaoIcone icone={Trash2} rotulo={`Excluir ${p.nome}`} perigo onClick={() => setExcluindo(p)} />
        </span>
      ),
    });

  return (
    <>
      <CabecalhoPagina
        titulo="Produtos"
        descricao={podeGerenciar ? "Cadastre, consulte, atualize e exclua os produtos do estoque." : "Consulte os produtos e a situação do estoque."}
        acoes={
          <>
            <Botao variante="secundario" icone={Download} onClick={exportar}>
              Exportar
            </Botao>
            {podeGerenciar && (
              <Botao icone={Plus} onClick={() => setEditando("novo")}>
                Novo produto
              </Botao>
            )}
          </>
        }
      />

      {!podeGerenciar && (
        <Aviso tom="info" style={{ marginBottom: 16 }}>
          Seu perfil (Operador) pode consultar produtos e registrar movimentações. Cadastro, edição e exclusão são feitos pelo gestor ou administrador.
        </Aviso>
      )}

      <Cartao>
        <div className="barra-ferramentas" role="search">
          <label className="sr-only" htmlFor="f-busca">
            Buscar produto
          </label>
          <Entrada id="f-busca" icone={Search} placeholder="Buscar por nome ou SKU" value={busca} onChange={(e) => mudarBusca(e.target.value)} />
          <label className="sr-only" htmlFor="f-categoria">
            Categoria
          </label>
          <Selecao id="f-categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} vazio="Todas as categorias" opcoes={categorias.map((c) => ({ valor: String(c.id), rotulo: c.nome }))} />
          <label className="sr-only" htmlFor="f-situacao">
            Situação
          </label>
          <Selecao id="f-situacao" value={filtroSituacao} onChange={(e) => setFiltroSituacao(e.target.value)} vazio="Todas as situações" opcoes={OPCOES_SITUACAO} />
          <span className="contagem">{filtrados.length} produto(s)</span>
        </div>
        <Tabela colunas={colunas} linhas={paginacao.visiveis} vazio="Nenhum produto encontrado com os filtros atuais." rotulo="Lista de produtos" />
        <Paginacao {...paginacao} nome="produtos" />
      </Cartao>

      {editando && <FormularioProduto produto={editando === "novo" ? null : editando} aoFechar={() => setEditando(null)} />}

      {excluindo && (
        <DialogoConfirmacao titulo={`Excluir “${excluindo.nome}”?`} rotuloConfirmar="Excluir produto" aoFechar={() => setExcluindo(null)} aoConfirmar={confirmarExclusao} carregando={excluindoAgora}>
          <p style={{ color: "var(--texto-2)", margin: "0 0 16px", lineHeight: 1.5 }}>
            {qtdMovimentacoes(excluindo.id) > 0 ? (
              <>
                Este produto possui <b>{qtdMovimentacoes(excluindo.id)} movimentações</b> registradas. Para preservar o histórico, ele será <b>inativado</b> e deixará de aparecer nas
                listagens, no dashboard e nos alertas.
              </>
            ) : (
              "Este produto não possui movimentações e será excluído definitivamente."
            )}
          </p>
          <Aviso tom="alerta">Esta ação só pode ser desfeita por um administrador.</Aviso>
        </DialogoConfirmacao>
      )}
    </>
  );
}
