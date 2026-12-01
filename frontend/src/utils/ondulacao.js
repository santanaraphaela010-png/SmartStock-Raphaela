// Efeito de "onda" ao clicar em botões, abas e itens de menu (feedback visual do clique).
import { movimentoReduzido } from "../hooks/useMovimentoReduzido";

const ALVOS = ".btn, .aba-rel, .menu a, .menu button, .subnav button, .alternador button, .sugestoes button, .legenda-interativa button";

export function ativarOndulacao() {
  document.addEventListener(
    "pointerdown",
    (evento) => {
      if (movimentoReduzido() || evento.button !== 0) return;
      const alvo = evento.target.closest(ALVOS);
      if (!alvo || alvo.disabled) return;
      const caixa = alvo.getBoundingClientRect();
      const tamanho = Math.max(caixa.width, caixa.height) * 2;
      const onda = document.createElement("span");
      onda.className = "onda";
      onda.style.width = onda.style.height = `${tamanho}px`;
      onda.style.left = `${evento.clientX - caixa.left - tamanho / 2}px`;
      onda.style.top = `${evento.clientY - caixa.top - tamanho / 2}px`;
      alvo.appendChild(onda);
      onda.addEventListener("animationend", () => onda.remove(), { once: true });
    },
    { passive: true },
  );
}
