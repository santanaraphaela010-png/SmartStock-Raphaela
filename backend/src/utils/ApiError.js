/**
 * Erro padronizado da API. Vira a resposta { erro, mensagem, detalhes? }
 * — o mesmo formato que o front-end (src/services/erros.js) já espera.
 */
export class ApiError extends Error {
  constructor(status, codigo, mensagem, detalhes) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
    this.codigo = codigo;
    this.detalhes = detalhes;
  }

  static dadosInvalidos(detalhes) {
    const primeira = Object.values(detalhes)[0];
    return new ApiError(400, "DADOS_INVALIDOS", primeira || "Dados inválidos.", detalhes);
  }

  static naoEncontrado(mensagem = "Registro não encontrado.") {
    return new ApiError(404, "NAO_ENCONTRADO", mensagem);
  }

  static regraDeNegocio(codigo, mensagem) {
    return new ApiError(422, codigo, mensagem);
  }

  static conflito(codigo, mensagem) {
    return new ApiError(409, codigo, mensagem);
  }
}
