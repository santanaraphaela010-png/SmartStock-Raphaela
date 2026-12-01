import { ChevronLeft, ChevronRight } from "lucide-react";
import { paginasVisiveis } from "../../utils/paginacao";

export function Paginacao({ pagina, totalPaginas, setPagina, inicio, fim, total, nome = "registros" }) {
  return (
    <nav className="paginacao" aria-label="Paginação">
      <span>{total ? `Mostrando ${inicio}–${fim} de ${total} ${nome}` : "Nenhum resultado"}</span>
      {totalPaginas > 1 && (
        <div className="paginas">
          <button type="button" onClick={() => setPagina(pagina - 1)} disabled={pagina === 1} aria-label="Página anterior">
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          {paginasVisiveis(pagina, totalPaginas).map((p) =>
            typeof p === "string" ? (
              <span key={p} aria-hidden="true" style={{ alignSelf: "center", padding: "0 4px" }}>
                …
              </span>
            ) : (
              <button key={p} type="button" onClick={() => setPagina(p)} aria-current={p === pagina ? "page" : undefined} aria-label={`Página ${p}`}>
                {p}
              </button>
            ),
          )}
          <button type="button" onClick={() => setPagina(pagina + 1)} disabled={pagina === totalPaginas} aria-label="Próxima página">
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </nav>
  );
}
