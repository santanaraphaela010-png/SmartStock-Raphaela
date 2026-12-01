import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { Tabela } from "./ui";
import { dataHoraBR, numero } from "../utils/formatadores";

export function TipoMovimentacao({ tipo }) {
  return tipo === "ENTRADA" ? (
    <span className="mov-tipo entrada">
      <ArrowDownToLine size={16} aria-hidden="true" /> Entrada
    </span>
  ) : (
    <span className="mov-tipo saida">
      <ArrowUpFromLine size={16} aria-hidden="true" /> Saída
    </span>
  );
}

/** Tabela de movimentações usada no Dashboard, na tela de Movimentações e nos Relatórios. */
export function TabelaMovimentacoes({ movimentacoes, produtos, usuarios, comObservacao = true, vazio = "Nenhuma movimentação no período." }) {
  const produtoPorId = Object.fromEntries(produtos.map((p) => [p.id, p]));
  const usuarioPorId = Object.fromEntries(usuarios.map((u) => [u.id, u]));
  const colunas = [
    { chave: "data", titulo: "Data", render: (m) => <span className="nowrap">{dataHoraBR(m.data)}</span> },
    {
      chave: "produto",
      titulo: "Produto",
      render: (m) => {
        const p = produtoPorId[m.produtoId];
        return (
          <>
            <div className="nome-item">{p?.nome ?? "Produto inativo"}</div>
            <div className="sub">{p?.sku}</div>
          </>
        );
      },
    },
    { chave: "tipo", titulo: "Tipo", render: (m) => <TipoMovimentacao tipo={m.tipo} /> },
    { chave: "quantidade", titulo: "Qtd.", alinhar: "direita", render: (m) => <b>{`${m.tipo === "ENTRADA" ? "+" : "−"}${numero(m.quantidade)}`}</b> },
    { chave: "usuario", titulo: "Usuário", render: (m) => usuarioPorId[m.usuarioId]?.nome ?? "—" },
  ];
  if (comObservacao) colunas.push({ chave: "observacao", titulo: "Observação", render: (m) => <span className="sub">{m.observacao}</span> });
  return <Tabela colunas={colunas} linhas={movimentacoes} vazio={vazio} rotulo="Movimentações de estoque" />;
}
