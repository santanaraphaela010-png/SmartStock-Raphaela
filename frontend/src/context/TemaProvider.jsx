import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { TemaContext } from "./contextos";
import { movimentoReduzido } from "../hooks/useMovimentoReduzido";

const CHAVE = "smartstock:tema";

function temaInicial() {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (salvo === "claro" || salvo === "escuro") return salvo;
  } catch {
    /* sem armazenamento */
  }
  return "claro";
}

/** Tema personalizado (claro/escuro), aplicado em <html data-theme="...">. */
export function TemaProvider({ children }) {
  const [tema, setTemaInterno] = useState(temaInicial);

  // useLayoutEffect: o atributo é aplicado antes dos componentes lerem as cores do tema
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = tema;
    try {
      localStorage.setItem(CHAVE, tema);
    } catch {
      /* sem armazenamento */
    }
  }, [tema]);

  // Troca com transição suave (View Transitions API, quando o navegador suporta)
  const setTema = useCallback((novo) => {
    const aplicar = () => setTemaInterno(novo);
    if (typeof document.startViewTransition !== "function" || movimentoReduzido()) return aplicar();
    document.startViewTransition(() => flushSync(aplicar));
  }, []);

  const alternarTema = useCallback(() => setTema(tema === "claro" ? "escuro" : "claro"), [tema, setTema]);
  const valor = useMemo(() => ({ tema, alternarTema, setTema }), [tema, alternarTema, setTema]);
  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>;
}
