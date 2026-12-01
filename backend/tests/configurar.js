// Importado primeiro pelos testes: força o banco de teste (DATABASE_URL_TESTE).
process.env.NODE_ENV = "test";
process.env.LIMITE_LOGIN = "1000";
process.env.API_KEY_INTEGRACAO = "chave-de-teste";
process.env.JWT_SEGREDO ||= "segredo-de-teste";
