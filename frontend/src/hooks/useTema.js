import { useContext } from "react";
import { TemaContext } from "../context/contextos";

export function useTema() {
  const contexto = useContext(TemaContext);
  if (!contexto) throw new Error("useTema deve ser usado dentro do TemaProvider");
  return contexto;
}
