import { Link } from "react-router-dom";
import { PartyPopper } from "lucide-react";
import { SeloSituacao } from "./ui";
import { situacao, sugestaoCompra } from "../utils/estoque";

/** Produtos no estoque mínimo ou abaixo, com medidor e atalho para repor. */
export function ListaAlertas({ produtos }) {
  if (!produtos.length)
    return (
      <div className="estado-vazio">
        <PartyPopper size={28} aria-hidden="true" />
        <b>Nenhum produto precisa de reposição.</b>
        Todos os produtos estão acima do estoque mínimo.
      </div>
    );
  return (
    <ul className="lista-alertas">
      {produtos.map((p, i) => {
        const pct = Math.min(100, (p.quantidade / Math.max(p.estoqueMinimo, 1)) * 100);
        return (
          <li key={p.id}>
            <div className="info">
              <b>{p.nome}</b>
              <span>
                {p.sku} · {p.quantidade} de {p.estoqueMinimo} un. mínimas · sugestão: comprar {sugestaoCompra(p)} un.
              </span>
              <div className="medidor" role="img" aria-label={`${p.quantidade} de ${p.estoqueMinimo} unidades mínimas`}>
                <div className="barra-crescer" style={{ width: `${pct}%`, background: situacao(p).chave === "SEM" ? "var(--critico)" : "var(--alerta-barra)", "--atraso": `${200 + i * 90}ms` }} />
              </div>
            </div>
            <SeloSituacao produto={p} />
            <Link className="btn btn-secundario btn-pequeno" to={`/movimentacoes?tipo=ENTRADA&produto=${p.id}`}>
              Repor
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
