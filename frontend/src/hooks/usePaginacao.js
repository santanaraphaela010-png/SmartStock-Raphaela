import { useEffect, useMemo, useState } from "react";

/** Divide uma lista em páginas. Volta para a página 1 quando a lista muda de tamanho (ex.: novo filtro). */
export function usePaginacao(itens, porPagina = 10) {
  const [pagina, setPagina] = useState(1);
  const totalPaginas = Math.max(1, Math.ceil(itens.length / porPagina));

  useEffect(() => {
    setPagina(1);
  }, [itens.length]);

  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = useMemo(
    () => itens.slice((paginaAtual - 1) * porPagina, paginaAtual * porPagina),
    [itens, paginaAtual, porPagina],
  );
  const inicio = itens.length ? (paginaAtual - 1) * porPagina + 1 : 0;
  const fim = Math.min(paginaAtual * porPagina, itens.length);

  return { visiveis, pagina: paginaAtual, totalPaginas, setPagina, inicio, fim, total: itens.length };
}
