import { Outlet, useLocation } from "react-router-dom";
import { MenuLateral } from "./MenuLateral";
import { BarraSuperior } from "./BarraSuperior";
import { AssistenteIA } from "../AssistenteIA";
import { useEstoque } from "../../hooks/useEstoque";
import { produtosParaRepor } from "../../utils/estoque";
import { Aviso, EsqueletoPagina } from "../ui";

/** Estrutura das telas internas: menu lateral + barra superior + conteúdo + assistente. */
export function LayoutApp() {
  const { produtos, carregando, erro, recarregar } = useEstoque();
  const alertas = produtosParaRepor(produtos).length;
  const local = useLocation();
  return (
    <div className="app">
      <MenuLateral alertas={alertas} />
      <div className="principal">
        <BarraSuperior alertas={alertas} />
        <main className="conteudo" id="conteudo">
          {erro ? (
            <Aviso tom="critico">
              <b>Não foi possível carregar os dados.</b> {erro}{" "}
              <button type="button" className="btn btn-texto" onClick={recarregar}>
                Tentar novamente
              </button>
            </Aviso>
          ) : carregando ? (
            <EsqueletoPagina />
          ) : (
            // A chave muda a cada rota: a nova tela entra com uma animação suave
            <div key={local.pathname} className="pagina-animada">
              <Outlet />
            </div>
          )}
        </main>
      </div>
      <AssistenteIA />
    </div>
  );
}
