import { useEffect, useRef } from "react";
import { X, Trash2 } from "lucide-react";
import { Botao, BotaoIcone } from "./Botao";

/** Janela modal: fecha com Esc ou clique fora, e coloca o foco no primeiro campo. */
export function Modal({ titulo, aoFechar, pequeno = false, rodape, children, rotuloId = "titulo-modal", papel = "dialog", focarRodape = false }) {
  const ref = useRef(null);
  const fecharRef = useRef(aoFechar);
  fecharRef.current = aoFechar;

  // Foco inicial só ao abrir (não a cada renderização, senão o foco "pula" enquanto o usuário digita).
  // Ao fechar, o foco volta para o botão que abriu o modal.
  useEffect(() => {
    const anterior = document.activeElement;
    const seletor = focarRodape ? ".modal-rodape button" : "input:not([disabled]), select, textarea, .modal-rodape button";
    ref.current?.querySelector(seletor)?.focus();
    return () => anterior?.focus?.();
  }, [focarRodape]);

  // Esc fecha; Tab e Shift+Tab circulam só dentro do modal.
  useEffect(() => {
    const tecla = (e) => {
      if (e.key === "Escape") return fecharRef.current();
      if (e.key !== "Tab" || !ref.current) return;
      const focaveis = [...ref.current.querySelectorAll("button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]")];
      if (!focaveis.length) return;
      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, []);

  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <div ref={ref} className={`modal${pequeno ? " pequeno" : ""}`} role={papel} aria-modal="true" aria-labelledby={rotuloId}>
        {titulo && (
          <div className="modal-cab">
            <h2 id={rotuloId}>{titulo}</h2>
            <BotaoIcone icone={X} rotulo="Fechar" onClick={aoFechar} />
          </div>
        )}
        <div className="modal-corpo">{children}</div>
        {rodape && <div className="modal-rodape">{rodape}</div>}
      </div>
    </div>
  );
}

/** Confirmação de ação destrutiva (sem usar window.confirm). */
export function DialogoConfirmacao({ titulo, children, rotuloConfirmar = "Excluir", aoConfirmar, aoFechar, carregando }) {
  return (
    <Modal
      pequeno
      papel="alertdialog"
      rotuloId="titulo-confirmacao"
      aoFechar={aoFechar}
      focarRodape
      rodape={
        <>
          <Botao variante="secundario" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao variante="perigo" icone={Trash2} onClick={aoConfirmar} carregando={carregando}>
            {rotuloConfirmar}
          </Botao>
        </>
      }
    >
      <div className="icone-perigo">
        <Trash2 size={22} aria-hidden="true" />
      </div>
      <h2 id="titulo-confirmacao" style={{ margin: "0 0 8px", fontSize: 20 }}>
        {titulo}
      </h2>
      {children}
    </Modal>
  );
}
