/** Erro padronizado das chamadas à API (mesmo formato planejado em docs/03-arquitetura.md). */
export class ApiError extends Error {
  constructor(status, codigo, mensagem) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
    this.codigo = codigo;
  }
}
