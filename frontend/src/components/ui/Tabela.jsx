import { SearchX } from "lucide-react";

/**
 * Tabela genérica.
 * colunas: [{ chave, titulo, alinhar: "direita", render: (linha) => conteúdo, rodape }]
 */
export function Tabela({ colunas, linhas, chaveLinha = (l) => l.id, vazio = "Nenhum registro encontrado.", rodape = false, rotulo }) {
  return (
    <div className="tabela-wrap">
      <table className="tabela" aria-label={rotulo}>
        <thead>
          <tr>
            {colunas.map((c) => (
              <th key={c.chave} className={c.alinhar === "direita" ? "num" : undefined} scope="col">
                {c.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.length === 0 ? (
            <tr>
              <td colSpan={colunas.length}>
                <div className="estado-vazio">
                  <SearchX size={28} aria-hidden="true" />
                  <b>{vazio}</b>
                </div>
              </td>
            </tr>
          ) : (
            linhas.map((linha) => (
              <tr key={chaveLinha(linha)}>
                {colunas.map((c) => (
                  <td key={c.chave} className={c.alinhar === "direita" ? "num" : undefined}>
                    {c.render ? c.render(linha) : linha[c.chave]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
        {rodape && linhas.length > 0 && (
          <tfoot>
            <tr>
              {colunas.map((c) => (
                <td key={c.chave} className={c.alinhar === "direita" ? "num" : undefined}>
                  {c.rodape ?? ""}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
