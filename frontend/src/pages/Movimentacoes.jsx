import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowDownToLine, ArrowRight, ArrowUpFromLine, CheckCircle2 } from "lucide-react";
import { Alternador, Aviso, Botao, CabecalhoPagina, Campo, Cartao, Entrada, EntradaData, Paginacao, Selecao } from "../components/ui";
import { TabelaMovimentacoes } from "../components/TabelaMovimentacoes";
import { useEstoque } from "../hooks/useEstoque";
import { useToast } from "../hooks/useToast";
import { usePaginacao } from "../hooks/usePaginacao";
import { agora } from "../services/api";
import { ordenarRecentes } from "../utils/estoque";
import { brParaISO, dataBR, dataISO } from "../utils/formatadores";
import { validarMovimentacao } from "../utils/validacao";

const PERIODOS = [
  { valor: "30", rotulo: "Últimos 30 dias" },
  { valor: "90", rotulo: "Últimos 90 dias" },
  { valor: "todos", rotulo: "Todo o período" },
];

/** Prévia do saldo e avisos de regra de negócio antes de registrar. */
function ResumoSaldo({ produto, tipo, quantidade }) {
  if (!produto) return <Aviso tom="info">Selecione um produto para ver o saldo atual e o saldo após a movimentação.</Aviso>;
  const qtd = parseInt(quantidade, 10);
  const depois = Number.isNaN(qtd) ? produto.quantidade : produto.quantidade + (tipo === "ENTRADA" ? qtd : -qtd);
  let aviso = null;
  if (tipo === "SAIDA" && depois < 0)
    aviso = (
      <Aviso tom="critico" role="alert">
        <b>Estoque insuficiente.</b> Saldo disponível: {produto.quantidade} un. A saída não pode deixar o estoque negativo.
      </Aviso>
    );
  else if (depois <= produto.estoqueMinimo)
    aviso = (
      <Aviso tom="alerta">
        Após esta movimentação o produto ficará <b>no estoque mínimo ou abaixo dele</b> (mín. {produto.estoqueMinimo} un.) e um alerta de reposição será gerado.
      </Aviso>
    );
  else if (tipo === "ENTRADA" && produto.quantidade <= produto.estoqueMinimo)
    aviso = (
      <Aviso tom="ok">
        Esta entrada normaliza o estoque e <b>resolve o alerta de reposição</b> do produto.
      </Aviso>
    );
  return (
    <div className="pilha" style={{ gap: 12 }}>
      <div className="resumo-saldo">
        <div>
          <span>Saldo atual</span>
          <b>{produto.quantidade}</b> un.
        </div>
        <ArrowRight size={18} aria-hidden="true" />
        <div>
          <span>Saldo após</span>
          <b style={{ color: depois < 0 ? "var(--critico)" : undefined }}>{depois}</b> un.
        </div>
      </div>
      {aviso}
    </div>
  );
}

export default function Movimentacoes() {
  const { produtos, movimentacoes, usuarios, registrarMovimentacao } = useEstoque();
  const { mostrar } = useToast();
  const [parametros] = useSearchParams();
  const hoje = agora();

  const [form, setForm] = useState(() => ({
    tipo: parametros.get("tipo") === "SAIDA" ? "SAIDA" : "ENTRADA",
    produtoId: parametros.get("produto") || "",
    quantidade: parametros.get("qtd") || "",
    data: dataBR(hoje),
    observacao: "",
  }));
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [filtros, setFiltros] = useState({ tipo: "", produtoId: "", periodo: "30" });

  const produto = produtos.find((p) => p.id === Number(form.produtoId));
  const saidaSemSaldo = form.tipo === "SAIDA" && produto && Number(form.quantidade) > produto.quantidade;
  const mudar = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }));
  };

  async function registrar(e) {
    e.preventDefault();
    const encontrados = validarMovimentacao(form, produto, dataISO(hoje));
    setErros(encontrados);
    if (Object.keys(encontrados).length) return;
    setSalvando(true);
    try {
      const hora = `${String(hoje.getHours()).padStart(2, "0")}:${String(hoje.getMinutes()).padStart(2, "0")}`;
      await registrarMovimentacao({
        produtoId: produto.id,
        tipo: form.tipo,
        quantidade: Number(form.quantidade),
        data: `${brParaISO(form.data)}T${hora}`,
        observacao: form.observacao.trim(),
      });
      mostrar(`${form.tipo === "ENTRADA" ? "Entrada" : "Saída"} de ${form.quantidade} un. registrada.`);
      setForm((f) => ({ ...f, quantidade: "", observacao: "" }));
    } catch (erro) {
      if (erro.codigo === "ESTOQUE_INSUFICIENTE") setErros({ quantidade: erro.message });
      else mostrar(erro.message, "erro");
    } finally {
      setSalvando(false);
    }
  }

  const historico = useMemo(() => {
    const limite = new Date(hoje);
    limite.setDate(limite.getDate() - Number(filtros.periodo));
    return ordenarRecentes(movimentacoes).filter(
      (m) =>
        (!filtros.tipo || m.tipo === filtros.tipo) &&
        (!filtros.produtoId || m.produtoId === Number(filtros.produtoId)) &&
        (filtros.periodo === "todos" || new Date(m.data) >= limite),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movimentacoes, filtros]);
  const paginacao = usePaginacao(historico, 10);
  const opcoesProduto = produtos.map((p) => ({ valor: String(p.id), rotulo: `${p.sku} — ${p.nome}` }));

  return (
    <>
      <CabecalhoPagina titulo="Movimentações" descricao="Registre entradas e saídas. O saldo do produto é atualizado automaticamente." />
      <div className="grade-mov">
        <Cartao titulo="Nova movimentação" subtitulo="Campos com * são obrigatórios">
          <form className="cartao-corpo pilha" onSubmit={registrar} noValidate>
            <Alternador
              rotulo="Tipo de movimentação"
              valor={form.tipo}
              aoMudar={(v) => mudar("tipo", v)}
              opcoes={[
                { valor: "ENTRADA", rotulo: "Entrada", icone: ArrowDownToLine, className: "entrada-tipo" },
                { valor: "SAIDA", rotulo: "Saída", icone: ArrowUpFromLine, className: "saida-tipo" },
              ]}
            />
            <Campo id="m-produto" rotulo="Produto" obrigatorio erro={erros.produtoId}>
              <Selecao id="m-produto" value={form.produtoId} onChange={(e) => mudar("produtoId", e.target.value)} erro={erros.produtoId} vazio="Selecione o produto..." opcoes={opcoesProduto} />
            </Campo>
            <div className="grade-form">
              <Campo id="m-quantidade" rotulo="Quantidade" obrigatorio erro={erros.quantidade}>
                <Entrada id="m-quantidade" type="number" min="1" step="1" placeholder="0" value={form.quantidade} onChange={(e) => mudar("quantidade", e.target.value)} erro={erros.quantidade} />
              </Campo>
              <Campo id="m-data" rotulo="Data" obrigatorio erro={erros.data}>
                <EntradaData id="m-data" valor={form.data} aoMudar={(v) => mudar("data", v)} erro={erros.data} />
              </Campo>
            </div>
            <Campo id="m-observacao" rotulo="Observação">
              <Entrada id="m-observacao" maxLength={255} placeholder="Ex.: Nota fiscal 4521, pedido de cliente..." value={form.observacao} onChange={(e) => mudar("observacao", e.target.value)} />
            </Campo>
            <ResumoSaldo produto={produto} tipo={form.tipo} quantidade={form.quantidade} />
            <Botao type="submit" bloco icone={CheckCircle2} carregando={salvando} disabled={saidaSemSaldo}>
              Registrar movimentação
            </Botao>
          </form>
        </Cartao>

        <Cartao titulo="Histórico de movimentações" subtitulo="Todas as entradas e saídas registradas">
          <div className="barra-ferramentas">
            <label className="sr-only" htmlFor="h-tipo">
              Tipo
            </label>
            <Selecao id="h-tipo" value={filtros.tipo} onChange={(e) => setFiltros((f) => ({ ...f, tipo: e.target.value }))} vazio="Entradas e saídas" opcoes={[{ valor: "ENTRADA", rotulo: "Somente entradas" }, { valor: "SAIDA", rotulo: "Somente saídas" }]} />
            <label className="sr-only" htmlFor="h-produto">
              Produto
            </label>
            <Selecao id="h-produto" value={filtros.produtoId} onChange={(e) => setFiltros((f) => ({ ...f, produtoId: e.target.value }))} vazio="Todos os produtos" opcoes={produtos.map((p) => ({ valor: String(p.id), rotulo: p.nome }))} />
            <label className="sr-only" htmlFor="h-periodo">
              Período
            </label>
            <Selecao id="h-periodo" value={filtros.periodo} onChange={(e) => setFiltros((f) => ({ ...f, periodo: e.target.value }))} opcoes={PERIODOS} />
          </div>
          <TabelaMovimentacoes movimentacoes={paginacao.visiveis} produtos={produtos} usuarios={usuarios} />
          <Paginacao {...paginacao} nome="movimentações" />
        </Cartao>
      </div>
    </>
  );
}
