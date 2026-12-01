import { NavLink } from "react-router-dom";
import { ArrowLeftRight, Box, FileBarChart, LayoutDashboard, LogOut, Settings, Sparkles, Boxes } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { pode } from "../../utils/permissoes";

const ITENS_MENU = [
  { rota: "/dashboard", rotulo: "Dashboard", icone: LayoutDashboard, permissao: "verDashboard" },
  { rota: "/produtos", rotulo: "Produtos", icone: Box, permissao: "consultarProdutos" },
  { rota: "/movimentacoes", rotulo: "Movimentações", icone: ArrowLeftRight, permissao: "registrarMovimentacoes" },
  { rota: "/relatorios", rotulo: "Relatórios", icone: FileBarChart, permissao: "verRelatorios" },
  { rota: "/configuracoes", rotulo: "Configurações", icone: Settings, permissao: "gerenciarCategorias" },
];

export function Logo({ subtitulo = true }) {
  return (
    <div className="logo">
      <div className="logo-marca">
        <Boxes size={20} aria-hidden="true" />
      </div>
      <span className="logo-texto">
        SmartStock
        {subtitulo && <small>Gestão inteligente de estoque</small>}
      </span>
    </div>
  );
}

/** Menu principal. Mostra só as telas que o perfil do usuário pode acessar (RN12). */
export function MenuLateral({ alertas }) {
  const { usuario, logout } = useAuth();
  const itens = ITENS_MENU.filter((i) => pode(usuario, i.permissao));
  return (
    <aside className="sidebar" aria-label="Menu principal">
      <Logo />
      <nav className="menu">
        <div className="menu-titulo">Menu</div>
        {itens.map(({ rota, rotulo, icone: Icone }) => (
          <NavLink key={rota} to={rota} title={rotulo}>
            <Icone size={18} aria-hidden="true" />
            <span className="rotulo">{rotulo}</span>
            {rota === "/dashboard" && alertas > 0 && (
              <b className="contador" aria-label={`${alertas} alertas de reposição`}>
                {alertas}
              </b>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-rodape">
        <div className="ia-card">
          <strong>
            <Sparkles size={16} aria-hidden="true" /> Assistente de IA
          </strong>
          Pergunte sobre o estoque em linguagem natural. Integração prevista para o Dia 9.
        </div>
        <nav className="menu">
          <button type="button" onClick={logout} title="Sair">
            <LogOut size={18} aria-hidden="true" />
            <span className="rotulo">Sair</span>
          </button>
        </nav>
      </div>
    </aside>
  );
}
