import { useCallback, useMemo, useRef, useState } from "react";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";
import { ToastContext } from "./contextos";

/** Mensagens rápidas de confirmação ou erro no rodapé da tela. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const proximo = useRef(1);

  const mostrar = useCallback((mensagem, tipo = "sucesso") => {
    const id = proximo.current++;
    setToasts((lista) => [...lista, { id, mensagem, tipo }]);
    setTimeout(() => setToasts((lista) => lista.filter((t) => t.id !== id)), 3000);
  }, []);

  const valor = useMemo(() => ({ mostrar }), [mostrar]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.tipo}`}>
            {t.tipo === "erro" ? <AlertCircle size={18} aria-hidden="true" /> : t.tipo === "info" ? <Info size={18} aria-hidden="true" /> : <CheckCircle2 size={18} aria-hidden="true" />}
            {t.mensagem}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
