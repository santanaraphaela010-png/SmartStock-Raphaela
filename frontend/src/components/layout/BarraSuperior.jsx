import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, LogOut, Moon, Search, Sun } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useTema } from "../../hooks/useTema";
import { PERFIS, pode } from "../../utils/permissoes";
import { iniciais } from "../../utils/formatadores";

/** Barra do topo: busca global de produtos (RF18), alertas, tema e usuário logado. */
export function BarraSuperior({ alertas }) {
  const { usuario, logout } = useAuth();
  const { tema, alternarTema } = useTema();
  const navegar = useNavigate();
  const [busca, setBusca] = useState("");

  const buscar = (e) => {
    e.preventDefault();
    navegar(`/produtos?busca=${encodeURIComponent(busca.trim())}`);
    setBusca("");
  };
  const abrirAlertas = () => navegar(pode(usuario, "verRelatorios") ? "/relatorios?tipo=reposicao" : "/dashboard");

  return (
    <header className="topo">
      <form className="busca-global" role="search" onSubmit={buscar}>
        <Search size={18} aria-hidden="true" />
        <label className="sr-only" htmlFor="busca-global">
          Buscar produto
        </label>
        <input id="busca-global" placeholder="Buscar produto por nome ou SKU..." value={busca} onChange={(e) => setBusca(e.target.value)} autoComplete="off" />
      </form>
      <div className="topo-acoes">
        <button type="button" className="btn-icone" onClick={alternarTema} aria-label={tema === "claro" ? "Ativar tema escuro" : "Ativar tema claro"} title={tema === "claro" ? "Tema escuro" : "Tema claro"}>
          <span key={tema} className="icone-tema">
            {tema === "claro" ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
          </span>
        </button>
        <button type="button" className="btn-icone" onClick={abrirAlertas} aria-label={`${alertas} alertas de reposição`} title={`${alertas} alertas de reposição`}>
          <Bell size={18} aria-hidden="true" className={alertas > 0 ? "sino-alerta" : undefined} />
          {alertas > 0 && <span className="ponto">{alertas}</span>}
        </button>
        <div className="usuario">
          <div className="avatar" aria-hidden="true">
            {iniciais(usuario?.nome)}
          </div>
          <div>
            <b>{usuario?.nome}</b>
            <span>{PERFIS[usuario?.perfil]}</span>
          </div>
        </div>
        <button type="button" className="btn-icone so-celular" onClick={logout} aria-label="Sair" title="Sair">
          <LogOut size={18} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
