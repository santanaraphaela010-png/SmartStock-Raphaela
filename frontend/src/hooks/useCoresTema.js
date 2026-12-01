import { useEffect, useState } from "react";
import { useTema } from "./useTema";

const TOKENS = ["serie-1", "serie-2", "grade-grafico", "texto-2", "borda-forte", "primaria"];

function lerCores() {
  if (typeof document === "undefined") return {};
  const estilo = getComputedStyle(document.documentElement);
  return Object.fromEntries(TOKENS.map((t) => [t, estilo.getPropertyValue(`--${t}`).trim()]));
}

/**
 * Lê os tokens de cor do tema atual (o Recharts precisa das cores como valores, não como var()).
 * As cores já são lidas no primeiro desenho, para a animação do gráfico não reiniciar.
 */
export function useCoresTema() {
  const { tema } = useTema();
  const [cores, setCores] = useState(lerCores);
  useEffect(() => {
    const novas = lerCores();
    setCores((anteriores) => (JSON.stringify(anteriores) === JSON.stringify(novas) ? anteriores : novas));
  }, [tema]);
  return cores;
}
