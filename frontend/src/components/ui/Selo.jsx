import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { situacao } from "../../utils/estoque";

/** Etiqueta colorida. tom: "ok" | "alerta" | "critico" | "info" | "neutro" | "ia" */
export function Selo({ tom = "neutro", icone: Icone, children }) {
  return (
    <span className={`selo ${tom}`}>
      {Icone && <Icone size={14} aria-hidden="true" />}
      {children}
    </span>
  );
}

const ICONES = { NORMAL: CheckCircle2, BAIXO: AlertTriangle, SEM: XCircle };

/** Situação do produto sempre com ícone + texto (cor nunca é o único sinal). */
export function SeloSituacao({ produto }) {
  const s = situacao(produto);
  return (
    <Selo tom={s.tom} icone={ICONES[s.chave]}>
      {s.rotulo}
    </Selo>
  );
}
