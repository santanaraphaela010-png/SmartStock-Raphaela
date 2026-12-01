import { useContext } from "react";
import { ToastContext } from "../context/contextos";

export function useToast() {
  const contexto = useContext(ToastContext);
  if (!contexto) throw new Error("useToast deve ser usado dentro do ToastProvider");
  return contexto;
}
