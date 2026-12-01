// Tratamento centralizado de erros: toda falha vira { erro, mensagem, detalhes? }.
import { ApiError } from "../utils/ApiError.js";

// Restrições únicas do banco → mensagens claras (garantem a regra mesmo em requisições simultâneas).
const UNICOS = {
  produtos_sku_key: ["SKU_DUPLICADO", "Já existe um produto com este SKU."],
  categorias_nome_key: ["CATEGORIA_DUPLICADA", "Já existe uma categoria com este nome."],
  usuarios_email_key: ["EMAIL_DUPLICADO", "Já existe um usuário com este e-mail."],
};

export function rotaNaoEncontrada(req, _res, next) {
  next(new ApiError(404, "ROTA_NAO_ENCONTRADA", `Rota ${req.method} ${req.originalUrl} não existe. Veja a documentação em /api-docs.`));
}

/** Converte erros do PostgreSQL (códigos SQLSTATE) em respostas HTTP. */
function doBanco(erro) {
  switch (erro.code) {
    case "23505": {
      const [codigo, mensagem] = UNICOS[erro.constraint] || ["CONFLITO", "Registro duplicado."];
      return ApiError.conflito(codigo, mensagem);
    }
    case "23503":
      return ApiError.conflito("REGISTRO_EM_USO", "Operação não permitida: o registro está ligado a outros dados.");
    case "23514": // CHECK (ex.: quantidade >= 0)
    case "22P02": // texto inválido para o tipo
    case "22007": // data inválida
    case "22008": // data fora do intervalo
    case "22003": // número fora do intervalo
      return new ApiError(400, "DADOS_INVALIDOS", "Dados inválidos para o banco de dados.");
    case "P0001": // RAISE EXCEPTION dos triggers (regras de negócio no banco)
      return ApiError.regraDeNegocio("REGRA_DE_NEGOCIO", erro.message);
    default:
      return null;
  }
}

// eslint-disable-next-line no-unused-vars
export function tratarErros(erro, req, res, _next) {
  let apiError = erro instanceof ApiError ? erro : null;

  if (!apiError && erro.type === "entity.parse.failed") apiError = new ApiError(400, "JSON_INVALIDO", "O corpo da requisição não é um JSON válido.");
  if (!apiError && erro.type === "entity.too.large") apiError = new ApiError(413, "CORPO_GRANDE_DEMAIS", "O corpo da requisição é grande demais.");
  if (!apiError && erro.code) apiError = doBanco(erro);
  if (!apiError && ["ECONNREFUSED", "ENOTFOUND", "57P01", "3D000", "28P01"].includes(erro.code))
    apiError = new ApiError(503, "BANCO_INDISPONIVEL", "Banco de dados indisponível. Tente novamente em instantes.");

  if (!apiError) {
    console.error(`[ERRO] ${req.method} ${req.originalUrl}`, erro);
    apiError = new ApiError(500, "ERRO_INTERNO", "Erro interno no servidor.");
  }

  const corpo = { erro: apiError.codigo, mensagem: apiError.message };
  if (apiError.detalhes) corpo.detalhes = apiError.detalhes;
  res.status(apiError.status).json(corpo);
}
