import { useEffect, useRef, useState } from "react";
import { movimentoReduzido } from "../hooks/useMovimentoReduzido";
import { Send, Sparkles, X } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useEstoque } from "../hooks/useEstoque";
import { agora } from "../services/api";
import { indicadores, produtosParaRepor, sugestaoCompra } from "../utils/estoque";
import { moeda, numero } from "../utils/formatadores";

const SUGESTOES = ["Quais produtos preciso repor?", "Qual o valor total do estoque?", "Qual produto teve mais saídas este mês?"];

/**
 * Assistente de IA — versão do Dia 7 com respostas calculadas no próprio front-end.
 * No Dia 9, `responder` será trocado por uma chamada a POST /api/ia/chat (agente de IA via N8N).
 */
function responder(pergunta, { produtos, movimentacoes }) {
  const q = pergunta.toLowerCase();
  if (/(rep[oô]r|reposi|baixo|m[ií]nimo|comprar|falta)/.test(q)) {
    const lista = produtosParaRepor(produtos);
    if (!lista.length) return { texto: "Nenhum produto está no estoque mínimo ou abaixo dele." };
    return {
      texto: `Encontrei ${lista.length} produto(s) no estoque mínimo ou abaixo dele:`,
      itens: lista.map((p) => `${p.nome}: ${p.quantidade} un. (mín. ${p.estoqueMinimo}) — sugiro comprar ${sugestaoCompra(p)} un.`),
    };
  }
  if (/(valor|total|quanto vale)/.test(q)) {
    const k = indicadores(produtos, movimentacoes, agora());
    return { texto: `O estoque soma ${numero(k.totalItens)} unidades em ${k.totalProdutos} produtos, com valor total de ${moeda(k.valorTotal)}.` };
  }
  if (/(sa[ií]da|vend|mais)/.test(q)) {
    const ref = agora();
    const mes = `${ref.getFullYear()}-${String(ref.getMonth() + 1).padStart(2, "0")}`;
    const totais = {};
    movimentacoes.filter((m) => m.tipo === "SAIDA" && m.data.startsWith(mes)).forEach((m) => (totais[m.produtoId] = (totais[m.produtoId] || 0) + m.quantidade));
    const [id, qtd] = Object.entries(totais).sort((a, b) => b[1] - a[1])[0] || [];
    if (!id) return { texto: "Ainda não há saídas registradas neste mês." };
    return { texto: `Neste mês, o produto com mais saídas é ${produtos.find((p) => p.id === Number(id))?.nome}, com ${qtd} unidades.` };
  }
  return { texto: "Nesta versão eu respondo sobre reposição, valor do estoque e saídas do mês. No Dia 9, o agente de IA terá acesso completo à API do SmartStock." };
}

export function AssistenteIA() {
  const { usuario } = useAuth();
  const dados = useEstoque();
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState("");
  const [mensagens, setMensagens] = useState(() => [{ de: "ia", texto: `Olá, ${usuario?.nome?.split(" ")[0] || ""}! Posso consultar produtos, saldos e movimentações, ou sugerir compras. Como posso ajudar?` }]);
  const chatRef = useRef(null);

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight });
  }, [mensagens, aberto]);

  const espera = useRef(null);
  useEffect(() => () => clearTimeout(espera.current), []);

  // Mostra "digitando..." por um instante antes da resposta (direto, se "reduzir movimento" estiver ativo)
  const perguntar = (pergunta) => {
    if (!pergunta.trim()) return;
    const resposta = { de: "ia", ...responder(pergunta, dados) };
    setTexto("");
    if (movimentoReduzido()) {
      setMensagens((m) => [...m, { de: "usuario", texto: pergunta }, resposta]);
      return;
    }
    setMensagens((m) => [...m, { de: "usuario", texto: pergunta }, { de: "ia", digitando: true }]);
    clearTimeout(espera.current);
    espera.current = setTimeout(() => setMensagens((m) => [...m.filter((x) => !x.digitando), resposta]), 700);
  };

  return (
    <>
      <button type="button" className="fab-ia" onClick={() => setAberto((a) => !a)} aria-expanded={aberto} aria-controls="painel-ia">
        <Sparkles size={18} aria-hidden="true" /> Assistente IA
      </button>
      {aberto && (
        <section className="painel-ia" id="painel-ia" aria-label="Assistente de IA">
          <div className="painel-ia-cab">
            <div>
              <b>
                <Sparkles size={16} aria-hidden="true" /> Assistente SmartStock
              </b>
              <span>Agente de IA conectado ao estoque</span>
            </div>
            <button type="button" onClick={() => setAberto(false)} aria-label="Fechar assistente">
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="chat" ref={chatRef} aria-live="polite">
            {mensagens.map((m, i) => (
              <div key={i} className={`msg ${m.de === "ia" ? "ia" : "usuario-msg"}`}>
                {m.digitando && (
                  <span className="digitando" aria-label="Assistente digitando">
                    <i />
                    <i />
                    <i />
                  </span>
                )}
                {m.texto}
                {m.itens && (
                  <ul>
                    {m.itens.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
          <div className="sugestoes">
            {SUGESTOES.map((s) => (
              <button key={s} type="button" onClick={() => perguntar(s)}>
                {s}
              </button>
            ))}
          </div>
          <form
            className="chat-entrada"
            onSubmit={(e) => {
              e.preventDefault();
              perguntar(texto);
            }}
          >
            <label className="sr-only" htmlFor="pergunta-ia">
              Pergunta
            </label>
            <input id="pergunta-ia" className="entrada" placeholder="Pergunte algo sobre o estoque..." value={texto} onChange={(e) => setTexto(e.target.value)} autoComplete="off" />
            <button className="btn btn-primario" aria-label="Enviar pergunta">
              <Send size={18} aria-hidden="true" />
            </button>
          </form>
          <div className="nota-dia9">Respostas calculadas no próprio sistema. A integração com o agente de IA + N8N será feita no Dia 9.</div>
        </section>
      )}
    </>
  );
}
