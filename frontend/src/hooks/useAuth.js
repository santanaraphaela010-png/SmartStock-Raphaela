import { useContext } from "react";
import { AuthContext } from "../context/contextos";

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth deve ser usado dentro do AuthProvider");
  return contexto;
}
