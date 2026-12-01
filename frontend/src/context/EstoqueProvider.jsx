import { useCallback, useEffect, useMemo, useState } from "react";
import { EstoqueContext } from "./contextos";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

/** Dados do estoque compartilhados por todas as telas (produtos, categorias, movimentações, usuários). */
export function EstoqueProvider({ children }) {
  const { usuario } = useAuth();
  const [dados, setDados] = useState({ produtos: [], categorias: [], movimentacoes: [], usuarios: [] });
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const recarregar = useCallback(async () => {
    setErro(null);
    try {
      const [produtos, categorias, movimentacoes, usuarios] = await Promise.all([
        api.produtos.listar(),
        api.categorias.listar(),
        api.movimentacoes.listar(),
        api.usuarios.listar(),
      ]);
      setDados({ produtos, categorias, movimentacoes, usuarios });
    } catch (e) {
      setErro(e.message || "Não foi possível carregar os dados.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    if (usuario) recarregar();
  }, [usuario, recarregar]);

  // Cada ação chama a API e depois recarrega os dados, para a tela refletir o estado real.
  const acoes = useMemo(
    () => ({
      criarProduto: async (produto) => {
        const criado = await api.produtos.criar(produto, usuario?.id);
        await recarregar();
        return criado;
      },
      atualizarProduto: async (id, produto) => {
        const atualizado = await api.produtos.atualizar(id, produto);
        await recarregar();
        return atualizado;
      },
      excluirProduto: async (id) => {
        const resultado = await api.produtos.excluir(id);
        await recarregar();
        return resultado;
      },
      registrarMovimentacao: async (mov) => {
        const criada = await api.movimentacoes.criar(mov, usuario?.id);
        await recarregar();
        return criada;
      },
      criarCategoria: async (nome) => {
        const criada = await api.categorias.criar(nome);
        await recarregar();
        return criada;
      },
      restaurarDadosExemplo: async () => {
        await api.restaurar();
        await recarregar();
      },
    }),
    [usuario, recarregar],
  );

  const valor = useMemo(() => ({ ...dados, carregando, erro, recarregar, ...acoes }), [dados, carregando, erro, recarregar, acoes]);
  return <EstoqueContext.Provider value={valor}>{children}</EstoqueContext.Provider>;
}
