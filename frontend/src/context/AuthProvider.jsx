import { useCallback, useMemo, useState } from "react";
import { AuthContext } from "./contextos";
import { api } from "../services/api";
import { lerSessao, salvarSessao, limparSessao } from "../services/sessao";

const MAX_TENTATIVAS = 5;
const BLOQUEIO_MS = 15 * 60 * 1000;

/** Sessão do usuário: login, logout e bloqueio após 5 tentativas inválidas (RF01). */
export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState(() => lerSessao());
  const [tentativas, setTentativas] = useState(0);
  const [bloqueadoAte, setBloqueadoAte] = useState(0);

  const login = useCallback(
    async (email, senha, manterConectado = true) => {
      if (Date.now() < bloqueadoAte) {
        const minutos = Math.ceil((bloqueadoAte - Date.now()) / 60000);
        throw new Error(`Acesso bloqueado por excesso de tentativas. Tente novamente em ${minutos} min.`);
      }
      try {
        const resposta = await api.auth.login(email, senha);
        salvarSessao(resposta, manterConectado);
        setSessao(resposta);
        setTentativas(0);
        return resposta.usuario;
      } catch (erro) {
        if (erro.status === 401) {
          const total = tentativas + 1;
          setTentativas(total);
          if (total >= MAX_TENTATIVAS) {
            setBloqueadoAte(Date.now() + BLOQUEIO_MS);
            setTentativas(0);
            throw new Error("Muitas tentativas inválidas. O acesso foi bloqueado por 15 minutos.");
          }
        }
        throw erro;
      }
    },
    [tentativas, bloqueadoAte],
  );

  const logout = useCallback(() => {
    limparSessao();
    setSessao(null);
  }, []);

  const valor = useMemo(() => ({ usuario: sessao?.usuario || null, login, logout }), [sessao, login, logout]);
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
