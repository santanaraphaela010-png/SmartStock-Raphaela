/** Envia uma lista; se a consulta foi paginada, informa o total nos cabeçalhos X-Total-*. */
export function enviarLista(res, { dados, total, paginacao }) {
  if (paginacao) {
    res.set({
      "X-Total-Count": String(total),
      "X-Pagina": String(paginacao.pagina),
      "X-Limite": String(paginacao.limite),
      "X-Total-Paginas": String(Math.max(1, Math.ceil(total / paginacao.limite))),
    });
  }
  res.json(dados);
}
