// Ponto único de acesso aos dados.
// Sem VITE_API_URL → modo demonstração (mockApi, dados de exemplo no navegador).
// Com VITE_API_URL → API REST real do Dia 8 (httpApi). Nenhuma tela precisa mudar.
import { mockApi, agora as agoraDemo } from "./mockApi";
import { httpApi } from "./httpApi";

export const modoDemonstracao = !import.meta.env.VITE_API_URL;

export const api = modoDemonstracao ? mockApi : httpApi;

/** Data/hora de referência: a dos dados de exemplo na demonstração, ou a atual com a API real. */
export const agora = () => (modoDemonstracao ? agoraDemo() : new Date());

export { ApiError } from "./erros";
