import { useEffect, useRef, useState } from "react";
import { useMovimentoReduzido } from "./useMovimentoReduzido";

const suavizar = (t) => 1 - Math.pow(1 - t, 3); // desacelera no final (ease-out)

/**
 * Anima um número do valor anterior até o novo (ex.: 0 → 318 ao abrir o dashboard).
 * Com "reduzir movimento" ativado, mostra o valor final na hora.
 */
export function useContagem(valorFinal, duracao = 900) {
  const reduzido = useMovimentoReduzido();
  const [valor, setValor] = useState(reduzido ? valorFinal : 0);
  const atual = useRef(reduzido ? valorFinal : 0);

  useEffect(() => {
    if (reduzido) {
      atual.current = valorFinal;
      setValor(valorFinal);
      return undefined;
    }
    const inicio = atual.current;
    const comeco = performance.now();
    let quadro;
    const passo = (agora) => {
      const t = Math.min((agora - comeco) / duracao, 1);
      const proximo = inicio + (valorFinal - inicio) * suavizar(t);
      atual.current = proximo;
      setValor(proximo);
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [valorFinal, duracao, reduzido]);

  return valor;
}
