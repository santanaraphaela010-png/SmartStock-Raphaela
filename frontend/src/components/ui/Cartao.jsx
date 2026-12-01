import { useContagem } from "../../hooks/useContagem";

/** Cartão com cabeçalho opcional (título, subtítulo e ações à direita). */
export function Cartao({ titulo, subtitulo, acoes, className = "", children, corpo = false, ...props }) {
  return (
    <section className={`cartao ${className}`} {...props}>
      {(titulo || acoes) && (
        <div className="cartao-cab">
          <div>
            {titulo && <h2>{titulo}</h2>}
            {subtitulo && <p>{subtitulo}</p>}
          </div>
          {acoes}
        </div>
      )}
      {corpo ? <div className="cartao-corpo">{children}</div> : children}
    </section>
  );
}

/** Número que conta até o valor final; o leitor de tela recebe só o valor final. */
function NumeroAnimado({ valor, formatar }) {
  const animado = useContagem(valor);
  const exibir = (v) => formatar(Number.isInteger(valor) ? Math.round(v) : v);
  return (
    <>
      <span aria-hidden="true">{exibir(animado)}</span>
      <span className="sr-only">{formatar(valor)}</span>
    </>
  );
}

/** Indicador numérico do dashboard. `valor` numérico + `formatar` ativam a contagem animada. */
export function CartaoKpi({ titulo, valor, formatar, rodape, icone: Icone, critico = false }) {
  return (
    <div className={`cartao kpi${critico ? " destaque-critico" : ""}`}>
      <div className="kpi-topo">
        {titulo}
        <div className={`kpi-icone${critico ? " critico" : ""}`}>
          <Icone size={18} aria-hidden="true" />
        </div>
      </div>
      <div className="kpi-valor">{formatar ? <NumeroAnimado valor={valor} formatar={formatar} /> : valor}</div>
      <div className="kpi-rodape">{rodape}</div>
    </div>
  );
}
