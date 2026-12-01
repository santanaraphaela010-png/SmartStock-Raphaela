import { forwardRef } from "react";
import { AlertTriangle, CalendarDays } from "lucide-react";
import { mascaraData } from "../../utils/formatadores";

/** Rótulo + controle + mensagem de ajuda ou de erro. */
export function Campo({ id, rotulo, obrigatorio, erro, ajuda, className = "", children }) {
  return (
    <div className={`campo ${className}`}>
      {rotulo && (
        <label htmlFor={id}>
          {rotulo}
          {obrigatorio && " *"}
        </label>
      )}
      {children}
      {erro ? (
        <span className="erro" id={`${id}-erro`} role="alert">
          <AlertTriangle size={14} aria-hidden="true" />
          {erro}
        </span>
      ) : (
        ajuda && <span className="ajuda">{ajuda}</span>
      )}
    </div>
  );
}

/** Campo de texto/número. */
export const Entrada = forwardRef(function Entrada({ id, erro, icone: Icone, className = "", ...props }, ref) {
  const input = (
    <input ref={ref} id={id} className={`entrada ${className}`} aria-invalid={erro ? "true" : undefined} aria-describedby={typeof erro === "string" && erro ? `${id}-erro` : undefined} {...props} />
  );
  if (!Icone) return input;
  return (
    <div className="com-icone">
      <Icone size={18} aria-hidden="true" />
      {input}
    </div>
  );
});

/** Lista de opções. `opcoes`: [{ valor, rotulo }] */
export function Selecao({ id, erro, opcoes, vazio, className = "", ...props }) {
  return (
    <select id={id} className={`entrada selecao ${className}`} aria-invalid={erro ? "true" : undefined} aria-describedby={typeof erro === "string" && erro ? `${id}-erro` : undefined} {...props}>
      {vazio && <option value="">{vazio}</option>}
      {opcoes.map((o) => (
        <option key={o.valor} value={o.valor}>
          {o.rotulo}
        </option>
      ))}
    </select>
  );
}

export function AreaTexto({ id, className = "", ...props }) {
  return <textarea id={id} className={`entrada ${className}`} {...props} />;
}

/** Data no padrão brasileiro com máscara dd/mm/aaaa. */
export function EntradaData({ id, valor, aoMudar, erro, ...props }) {
  return (
    <Entrada
      id={id}
      icone={CalendarDays}
      inputMode="numeric"
      maxLength={10}
      placeholder="dd/mm/aaaa"
      value={valor}
      erro={erro}
      onChange={(e) => aoMudar(mascaraData(e.target.value))}
      {...props}
    />
  );
}
