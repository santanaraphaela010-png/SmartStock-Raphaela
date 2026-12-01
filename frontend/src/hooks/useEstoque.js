import { useContext } from "react";
import { EstoqueContext } from "../context/contextos";

export function useEstoque() {
  const contexto = useContext(EstoqueContext);
  if (!contexto) throw new Error("useEstoque deve ser usado dentro do EstoqueProvider");
  return contexto;
}
