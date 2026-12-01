import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { pode } from "../../utils/permissoes";

/** Exige login e, opcionalmente, uma permissão do perfil (RN12). */
export function RotaProtegida({ permissao, children }) {
  const { usuario } = useAuth();
  const local = useLocation();
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />;
  if (permissao && !pode(usuario, permissao)) return <Navigate to="/dashboard" replace />;
  return children;
}
