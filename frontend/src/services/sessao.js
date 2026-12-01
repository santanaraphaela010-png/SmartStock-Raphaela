// Guarda a sessão (token JWT e usuário) no navegador.
// "Manter conectado" marcado → localStorage (continua após fechar o navegador).
// Desmarcado → sessionStorage (a sessão termina ao fechar a aba).
const CHAVE = "smartstock:sessao";

function armazenamentos() {
  const lista = [];
  try {
    lista.push(localStorage, sessionStorage);
  } catch {
    /* armazenamento bloqueado (ex.: navegação privada restrita) */
  }
  return lista;
}

export function lerSessao() {
  for (const armazenamento of armazenamentos()) {
    try {
      const sessao = JSON.parse(armazenamento.getItem(CHAVE));
      if (sessao) return sessao;
    } catch {
      /* valor inválido: ignora */
    }
  }
  return null;
}

export function salvarSessao(sessao, manterConectado = true) {
  limparSessao();
  try {
    (manterConectado ? localStorage : sessionStorage).setItem(CHAVE, JSON.stringify(sessao));
  } catch {
    /* sem armazenamento: a sessão dura até recarregar a página */
  }
}

export function limparSessao() {
  for (const armazenamento of armazenamentos()) {
    try {
      armazenamento.removeItem(CHAVE);
    } catch {
      /* nada a limpar */
    }
  }
}

export const lerToken = () => lerSessao()?.token || null;
