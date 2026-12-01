import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { AreaTexto, Botao, Campo, Entrada, Modal, Selecao } from "./ui";
import { useEstoque } from "../hooks/useEstoque";
import { useToast } from "../hooks/useToast";
import { validarProduto } from "../utils/validacao";
import { dataBR, lerPreco, precoParaTexto } from "../utils/formatadores";
import { agora } from "../services/api";

/** Modal de cadastro (produto = null) ou edição de produto. */
export function FormularioProduto({ produto, aoFechar }) {
  const novo = !produto;
  const { produtos, categorias, criarProduto, atualizarProduto } = useEstoque();
  const { mostrar } = useToast();
  const [dados, setDados] = useState({
    nome: produto?.nome ?? "",
    sku: produto?.sku ?? "",
    categoriaId: produto?.categoriaId ? String(produto.categoriaId) : "",
    preco: precoParaTexto(produto?.preco ?? ""),
    estoqueMinimo: produto ? String(produto.estoqueMinimo) : "",
    quantidadeInicial: "0",
    descricao: produto?.descricao ?? "",
  });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  const mudar = (campo) => (e) => {
    setDados((d) => ({ ...d, [campo]: e.target.value }));
    if (erros[campo]) setErros((er) => ({ ...er, [campo]: undefined }));
  };

  async function salvar(e) {
    e.preventDefault();
    const encontrados = validarProduto(dados, produtos, produto?.id ?? null);
    setErros(encontrados);
    if (Object.keys(encontrados).length) return;
    const corpo = {
      nome: dados.nome.trim(),
      sku: dados.sku.trim().toUpperCase(),
      categoriaId: Number(dados.categoriaId),
      preco: lerPreco(dados.preco),
      estoqueMinimo: Number(dados.estoqueMinimo),
      descricao: dados.descricao.trim(),
      ...(novo && { quantidadeInicial: Number(dados.quantidadeInicial) }),
    };
    setSalvando(true);
    try {
      if (novo) await criarProduto(corpo);
      else await atualizarProduto(produto.id, corpo);
      mostrar(novo ? "Produto cadastrado com sucesso." : "Produto atualizado com sucesso.");
      aoFechar();
    } catch (erro) {
      if (erro.codigo === "SKU_DUPLICADO") setErros({ sku: erro.message });
      else mostrar(erro.message, "erro");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={salvar} noValidate>
      <Modal
        titulo={novo ? "Novo produto" : "Editar produto"}
        aoFechar={aoFechar}
        rodape={
          <>
            <Botao variante="secundario" onClick={aoFechar}>
              Cancelar
            </Botao>
            <Botao type="submit" icone={CheckCircle2} carregando={salvando}>
              {novo ? "Cadastrar produto" : "Salvar alterações"}
            </Botao>
          </>
        }
      >
        <div className="grade-form">
          <Campo id="p-nome" rotulo="Nome do produto" obrigatorio erro={erros.nome} className="inteiro">
            <Entrada id="p-nome" maxLength={120} value={dados.nome} onChange={mudar("nome")} erro={erros.nome} placeholder="Ex.: Teclado Mecânico K120" />
          </Campo>
          <Campo id="p-sku" rotulo="SKU (código)" obrigatorio erro={erros.sku} ajuda="Código único do produto.">
            <Entrada id="p-sku" maxLength={30} value={dados.sku} onChange={mudar("sku")} erro={erros.sku} placeholder="Ex.: PER-005" />
          </Campo>
          <Campo id="p-categoria" rotulo="Categoria" obrigatorio erro={erros.categoriaId}>
            <Selecao
              id="p-categoria"
              value={dados.categoriaId}
              onChange={mudar("categoriaId")}
              erro={erros.categoriaId}
              vazio="Selecione..."
              opcoes={categorias.map((c) => ({ valor: String(c.id), rotulo: c.nome }))}
            />
          </Campo>
          <Campo id="p-preco" rotulo="Preço de venda (R$)" obrigatorio erro={erros.preco}>
            <Entrada id="p-preco" inputMode="decimal" value={dados.preco} onChange={mudar("preco")} erro={erros.preco} placeholder="0,00" />
          </Campo>
          <Campo id="p-minimo" rotulo="Estoque mínimo" obrigatorio erro={erros.estoqueMinimo} ajuda="No mínimo ou abaixo, o sistema gera alerta de reposição.">
            <Entrada id="p-minimo" type="number" min="0" step="1" value={dados.estoqueMinimo} onChange={mudar("estoqueMinimo")} erro={erros.estoqueMinimo} placeholder="0" />
          </Campo>
          {novo ? (
            <Campo id="p-quantidade" rotulo="Quantidade inicial" erro={erros.quantidadeInicial} ajuda="Registrada automaticamente como entrada &quot;Estoque inicial&quot;.">
              <Entrada id="p-quantidade" type="number" min="0" step="1" value={dados.quantidadeInicial} onChange={mudar("quantidadeInicial")} erro={erros.quantidadeInicial} />
            </Campo>
          ) : (
            <Campo id="p-quantidade" rotulo="Quantidade atual" ajuda="Muda somente por movimentações de entrada e saída.">
              <Entrada id="p-quantidade" value={produto.quantidade} disabled />
            </Campo>
          )}
          <Campo id="p-cadastro" rotulo="Data de cadastro" ajuda="Preenchida automaticamente.">
            <Entrada id="p-cadastro" value={produto ? dataBR(`${produto.dataCadastro}T00:00`) : dataBR(agora())} disabled />
          </Campo>
          <Campo id="p-descricao" rotulo="Descrição" className="inteiro">
            <AreaTexto id="p-descricao" maxLength={500} value={dados.descricao} onChange={mudar("descricao")} placeholder="Detalhes do produto (opcional)" />
          </Campo>
        </div>
      </Modal>
    </form>
  );
}
