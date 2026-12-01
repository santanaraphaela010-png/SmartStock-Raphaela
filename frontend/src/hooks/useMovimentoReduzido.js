import { useEffect, useState } from "react";

const CONSULTA = "(prefers-reduced-motion: reduce)";

/** true quando a animação deve ser evitada (preferência do sistema ou ambiente sem suporte, como testes). */
export function movimentoReduzido() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  return window.matchMedia(CONSULTA).matches;
}

/** Acompanha a preferência "reduzir movimento" do sistema operacional (acessibilidade). */
export function useMovimentoReduzido() {
  const [reduzido, setReduzido] = useState(movimentoReduzido);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;
    const media = window.matchMedia(CONSULTA);
    const aoMudar = () => setReduzido(media.matches);
    media.addEventListener?.("change", aoMudar);
    return () => media.removeEventListener?.("change", aoMudar);
  }, []);
  return reduzido;
}
