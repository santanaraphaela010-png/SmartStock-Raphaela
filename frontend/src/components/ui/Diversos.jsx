import { AlertTriangle, CheckCircle2, Info, Loader2, XCircle } from "lucide-react";

const ICONES_AVISO = { alerta: AlertTriangle, critico: XCircle, info: Info, ok: CheckCircle2 };

/** Caixa de aviso. tom: "alerta" | "critico" | "info" | "ok" */
export function Aviso({ tom = "info", children, ...props }) {
  const Icone = ICONES_AVISO[tom];
  return (
    <div className={`aviso ${tom}`} {...props}>
      <Icone size={18} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

/** Interruptor liga/desliga acessível. */
export function Chave({ id, rotulo, ligado, aoMudar, desabilitado }) {
  return (
    <label className="chave">
      <input id={id} type="checkbox" checked={ligado} onChange={(e) => aoMudar?.(e.target.checked)} disabled={desabilitado} aria-label={rotulo} />
      <span />
    </label>
  );
}

/** Controle segmentado (ex.: Entrada | Saída). A pílula branca desliza até a opção escolhida. */
export function Alternador({ rotulo, valor, opcoes, aoMudar }) {
  const indice = Math.max(0, opcoes.findIndex((o) => o.valor === valor));
  return (
    <div className="alternador" role="radiogroup" aria-label={rotulo} style={{ "--indice": indice, "--opcoes": opcoes.length }}>
      <span className="alternador-pilula" aria-hidden="true" />
      {opcoes.map(({ valor: v, rotulo: r, icone: Icone, className }) => (
        <button key={v} type="button" role="radio" aria-checked={valor === v} className={className} onClick={() => aoMudar(v)}>
          {Icone && <Icone size={18} aria-hidden="true" />}
          {r}
        </button>
      ))}
    </div>
  );
}

/** Título da página com trilha e ações à direita. */
export function CabecalhoPagina({ titulo, descricao, acoes }) {
  return (
    <div className="cabecalho-pagina">
      <div>
        <div className="trilha">SmartStock / {titulo}</div>
        <h1>{titulo}</h1>
        {descricao && <p>{descricao}</p>}
      </div>
      {acoes && <div className="acoes">{acoes}</div>}
    </div>
  );
}

/** Esqueleto com brilho enquanto os dados carregam (no lugar de uma tela vazia). */
export function EsqueletoPagina() {
  return (
    <div className="esqueleto" role="status" aria-label="Carregando dados do estoque">
      <div className="esq esq-titulo" />
      <div className="esq-grade">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="esq esq-cartao" />
        ))}
      </div>
      <div className="esq-grade esq-grade-2">
        <div className="esq esq-bloco" />
        <div className="esq esq-bloco" />
      </div>
    </div>
  );
}

export function Carregando({ texto = "Carregando..." }) {
  return (
    <div className="carregando-tela" role="status">
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <Loader2 size={20} className="girar" aria-hidden="true" />
        {texto}
      </div>
    </div>
  );
}
