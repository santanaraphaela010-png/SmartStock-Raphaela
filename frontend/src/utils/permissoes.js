// RN12 — permissões por perfil (mesma matriz do documento de requisitos).
export const PERFIS = {
  ADMIN: "Administrador",
  GESTOR: "Gestor de estoque",
  OPERADOR: "Operador",
};

const MATRIZ = {
  verDashboard: ["ADMIN", "GESTOR", "OPERADOR"],
  consultarProdutos: ["ADMIN", "GESTOR", "OPERADOR"],
  gerenciarProdutos: ["ADMIN", "GESTOR"],
  registrarMovimentacoes: ["ADMIN", "GESTOR", "OPERADOR"],
  verRelatorios: ["ADMIN", "GESTOR"],
  gerenciarCategorias: ["ADMIN", "GESTOR"],
  gerenciarUsuariosEConfiguracoes: ["ADMIN"],
  usarAssistente: ["ADMIN", "GESTOR", "OPERADOR"],
};

export const pode = (usuario, permissao) => Boolean(usuario && MATRIZ[permissao]?.includes(usuario.perfil));

export const LINHAS_MATRIZ = [
  ["Visualizar dashboard e alertas", "verDashboard"],
  ["Consultar produtos", "consultarProdutos"],
  ["Cadastrar, editar e excluir produtos e categorias", "gerenciarProdutos"],
  ["Registrar movimentações", "registrarMovimentacoes"],
  ["Gerar e exportar relatórios", "verRelatorios"],
  ["Gerenciar usuários e configurações", "gerenciarUsuariosEConfiguracoes"],
  ["Usar o assistente de IA (Dia 9)", "usarAssistente"],
].map(([rotulo, chave]) => ({ rotulo, chave, perfis: MATRIZ[chave] }));
