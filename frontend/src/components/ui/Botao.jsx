import { Loader2 } from "lucide-react";

/**
 * Botão padrão do design system.
 * variante: "primario" | "secundario" | "perigo" | "texto"
 */
export function Botao({ variante = "primario", tamanho, icone: Icone, carregando = false, bloco = false, className = "", children, disabled, ...props }) {
  const classes = ["btn", `btn-${variante}`, tamanho === "pequeno" && "btn-pequeno", bloco && "btn-bloco", className].filter(Boolean).join(" ");
  return (
    <button type="button" className={classes} disabled={disabled || carregando} {...props}>
      {carregando ? <Loader2 size={18} className="girar" aria-hidden="true" /> : Icone && <Icone size={18} aria-hidden="true" />}
      {children}
    </button>
  );
}

/** Botão só com ícone (ações de tabela). O rótulo vira o texto lido pelo leitor de tela. */
export function BotaoIcone({ icone: Icone, rotulo, perigo = false, ...props }) {
  return (
    <button type="button" className={`btn-acao${perigo ? " perigo" : ""}`} aria-label={rotulo} title={rotulo} {...props}>
      <Icone size={18} aria-hidden="true" />
    </button>
  );
}
