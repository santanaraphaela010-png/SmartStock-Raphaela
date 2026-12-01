import { useState } from "react";
import { Bell, Building2, CalendarDays, CheckCircle2, Palette, Pencil, Plug, Plus, RotateCcw, Sparkles, Tag, Users, X } from "lucide-react";
import { Aviso, Botao, BotaoIcone, CabecalhoPagina, Campo, Cartao, Chave, Entrada, Modal, Selo, Selecao, Tabela } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useEstoque } from "../hooks/useEstoque";
import { useTema } from "../hooks/useTema";
import { useToast } from "../hooks/useToast";
import { modoDemonstracao } from "../services/api";
import { LINHAS_MATRIZ, PERFIS, pode } from "../utils/permissoes";
import { iniciais, numero } from "../utils/formatadores";
import { validarCategoria } from "../utils/validacao";

const ABAS = [
  { id: "empresa", rotulo: "Dados da empresa", icone: Building2, permissao: "gerenciarUsuariosEConfiguracoes" },
  { id: "categorias", rotulo: "Categorias", icone: Tag, permissao: "gerenciarCategorias" },
  { id: "alertas", rotulo: "Estoque e alertas", icone: Bell, permissao: "gerenciarUsuariosEConfiguracoes" },
  { id: "usuarios", rotulo: "Usuários e perfis", icone: Users, permissao: "gerenciarUsuariosEConfiguracoes" },
  { id: "integracoes", rotulo: "Integrações (IA e N8N)", icone: Plug, permissao: "gerenciarUsuariosEConfiguracoes" },
  { id: "aparencia", rotulo: "Aparência", icone: Palette, permissao: "gerenciarCategorias" },
];

function Linha({ titulo, descricao, children }) {
  return (
    <div className="linha-config">
      <div>
        <b>{titulo}</b>
        <span>{descricao}</span>
      </div>
      {children}
    </div>
  );
}

function BotoesSalvar({ aoDescartar }) {
  const { mostrar } = useToast();
  return (
    <div className="acoes-form">
      <Botao
        variante="secundario"
        onClick={() => {
          aoDescartar();
          mostrar("Alterações descartadas.", "info");
        }}
      >
        Descartar
      </Botao>
      <Botao icone={CheckCircle2} onClick={() => mostrar("Configurações salvas.")}>
        Salvar alterações
      </Botao>
    </div>
  );
}

function AbaEmpresa() {
  const [versao, setVersao] = useState(0); // mudar a chave recria o formulário com os valores salvos
  return (
    <div key={versao}>
      <Cartao titulo="Dados da empresa" subtitulo="Aparecem no cabeçalho dos relatórios exportados" className="secao-config">
        <div className="cartao-corpo grade-form">
          <Campo id="c-razao" rotulo="Razão social" className="inteiro">
            <Entrada id="c-razao" defaultValue="Santana Suprimentos Ltda." />
          </Campo>
          <Campo id="c-cnpj" rotulo="CNPJ">
            <Entrada id="c-cnpj" defaultValue="12.345.678/0001-90" />
          </Campo>
          <Campo id="c-telefone" rotulo="Telefone">
            <Entrada id="c-telefone" defaultValue="(11) 4000-1234" />
          </Campo>
          <Campo id="c-email" rotulo="E-mail de contato">
            <Entrada id="c-email" defaultValue="contato@santanasuprimentos.com.br" />
          </Campo>
          <Campo id="c-cidade" rotulo="Cidade / UF">
            <Entrada id="c-cidade" defaultValue="São Paulo / SP" />
          </Campo>
        </div>
      </Cartao>
      <Cartao titulo="Preferências regionais" subtitulo="Formato de números, moeda e datas" className="secao-config">
        <div className="cartao-corpo grade-form">
          <Campo id="c-moeda" rotulo="Moeda">
            <Selecao id="c-moeda" opcoes={[{ valor: "BRL", rotulo: "Real brasileiro (R$)" }]} />
          </Campo>
          <Campo id="c-fuso" rotulo="Fuso horário">
            <Selecao id="c-fuso" opcoes={[{ valor: "sp", rotulo: "América/São Paulo (UTC−3)" }]} />
          </Campo>
        </div>
      </Cartao>
      <BotoesSalvar aoDescartar={() => setVersao((v) => v + 1)} />
    </div>
  );
}

function AbaCategorias() {
  const { categorias, produtos, criarCategoria } = useEstoque();
  const { mostrar } = useToast();
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function salvar(e) {
    e.preventDefault();
    const problema = validarCategoria(nome, categorias);
    setErro(problema);
    if (problema) return;
    setSalvando(true);
    try {
      await criarCategoria(nome);
      mostrar("Categoria cadastrada.");
      setAberto(false);
      setNome("");
    } catch (er) {
      setErro(er.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Cartao
      titulo="Categorias de produtos"
      subtitulo={`${categorias.length} categorias cadastradas`}
      acoes={
        <Botao icone={Plus} onClick={() => setAberto(true)}>
          Nova categoria
        </Botao>
      }
    >
      <Tabela
        rotulo="Categorias"
        linhas={categorias}
        colunas={[
          { chave: "nome", titulo: "Categoria", render: (c) => <span className="nome-item">{c.nome}</span> },
          { chave: "produtos", titulo: "Produtos ativos", alinhar: "direita", render: (c) => produtos.filter((p) => p.categoriaId === c.id).length },
          { chave: "itens", titulo: "Itens em estoque", alinhar: "direita", render: (c) => numero(produtos.filter((p) => p.categoriaId === c.id).reduce((s, p) => s + p.quantidade, 0)) },
        ]}
      />
      <div className="paginacao">
        <span>Uma categoria só pode ser excluída quando não tem produtos vinculados.</span>
      </div>
      {aberto && (
        <form onSubmit={salvar} noValidate>
          <Modal
            titulo="Nova categoria"
            pequeno
            aoFechar={() => setAberto(false)}
            rodape={
              <>
                <Botao variante="secundario" onClick={() => setAberto(false)}>
                  Cancelar
                </Botao>
                <Botao type="submit" icone={CheckCircle2} carregando={salvando}>
                  Salvar
                </Botao>
              </>
            }
          >
            <Campo id="cat-nome" rotulo="Nome" obrigatorio erro={erro}>
              <Entrada id="cat-nome" maxLength={60} placeholder="Ex.: Impressoras" value={nome} onChange={(e) => setNome(e.target.value)} erro={erro} />
            </Campo>
          </Modal>
        </form>
      )}
    </Cartao>
  );
}

const ALERTAS_PADRAO = { email: true, whatsapp: false, resumo: true };

function AbaAlertas() {
  const [config, setConfig] = useState(ALERTAS_PADRAO);
  const [versao, setVersao] = useState(0);
  return (
    <div key={versao}>
      <Cartao titulo="Regras de estoque" subtitulo="Valores padrão aplicados a novos produtos" className="secao-config">
        <div className="cartao-corpo grade-form">
          <Campo id="c-minimo" rotulo="Estoque mínimo padrão" ajuda="Sugerido ao cadastrar um novo produto.">
            <Entrada id="c-minimo" type="number" defaultValue="10" />
          </Campo>
          <Campo id="c-multiplicador" rotulo="Multiplicador da sugestão de compra" ajuda="Sugestão = multiplicador × mínimo − quantidade atual.">
            <Entrada id="c-multiplicador" type="number" defaultValue="2" />
          </Campo>
        </div>
      </Cartao>
      <Cartao titulo="Alertas de reposição" subtitulo="Quando e como a equipe é avisada" className="secao-config">
        <div className="cartao-corpo">
          <Linha titulo="Alerta no estoque mínimo" descricao="Gera alerta quando a quantidade fica igual ou abaixo do mínimo (regra obrigatória).">
            <Chave id="a-minimo" rotulo="Alerta no estoque mínimo" ligado desabilitado />
          </Linha>
          <Linha titulo="Notificação por e-mail" descricao="Envia e-mail aos gestores a cada novo alerta (via N8N, Dia 9).">
            <Chave id="a-email" rotulo="Notificação por e-mail" ligado={config.email} aoMudar={(v) => setConfig((c) => ({ ...c, email: v }))} />
          </Linha>
          <Linha titulo="Notificação por WhatsApp" descricao="Envia mensagem ao responsável de compras (via N8N, Dia 9).">
            <Chave id="a-whatsapp" rotulo="Notificação por WhatsApp" ligado={config.whatsapp} aoMudar={(v) => setConfig((c) => ({ ...c, whatsapp: v }))} />
          </Linha>
          <Linha titulo="Resumo diário" descricao="Relatório de alertas abertos todos os dias às 08:00.">
            <Chave id="a-resumo" rotulo="Resumo diário" ligado={config.resumo} aoMudar={(v) => setConfig((c) => ({ ...c, resumo: v }))} />
          </Linha>
          <Linha titulo="Bloquear saída sem saldo" descricao="Impede saídas maiores que o saldo disponível (regra obrigatória).">
            <Chave id="a-bloqueio" rotulo="Bloquear saída sem saldo" ligado desabilitado />
          </Linha>
        </div>
      </Cartao>
      <BotoesSalvar
        aoDescartar={() => {
          setConfig(ALERTAS_PADRAO);
          setVersao((v) => v + 1);
        }}
      />
    </div>
  );
}

function AbaUsuarios() {
  const { usuarios } = useEstoque();
  const { mostrar } = useToast();
  const emBreve = () => mostrar("O cadastro e a edição de usuários serão ativados com a API (Dia 8).", "info");
  return (
    <>
      <Cartao titulo="Usuários" subtitulo={`${usuarios.length} usuários ativos`} acoes={<Botao icone={Plus} onClick={emBreve}>Convidar usuário</Botao>} className="secao-config">
        <Tabela
          rotulo="Usuários"
          linhas={usuarios}
          colunas={[
            {
              chave: "nome",
              titulo: "Nome",
              render: (u) => (
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <div className="avatar" style={{ width: 32, height: 32, fontSize: 12 }} aria-hidden="true">
                    {iniciais(u.nome)}
                  </div>
                  <b>{u.nome}</b>
                </div>
              ),
            },
            { chave: "email", titulo: "E-mail" },
            { chave: "perfil", titulo: "Perfil", render: (u) => <Selo tom="info">{PERFIS[u.perfil]}</Selo> },
            { chave: "status", titulo: "Status", render: () => <Selo tom="ok" icone={CheckCircle2}>Ativo</Selo> },
            { chave: "acoes", titulo: "Ações", alinhar: "direita", render: (u) => <BotaoIcone icone={Pencil} rotulo={`Editar ${u.nome}`} onClick={emBreve} /> },
          ]}
        />
      </Cartao>
      <Cartao titulo="Permissões por perfil" subtitulo="Controle de acesso baseado em perfis (RBAC)" className="secao-config">
        <Tabela
          rotulo="Permissões por perfil"
          chaveLinha={(l) => l.chave}
          linhas={LINHAS_MATRIZ}
          colunas={[
            { chave: "rotulo", titulo: "Permissão" },
            ...Object.entries(PERFIS).map(([perfil, nome]) => ({
              chave: perfil,
              titulo: nome,
              render: (l) =>
                l.perfis.includes(perfil) ? (
                  <Selo tom="ok" icone={CheckCircle2}>
                    Sim
                  </Selo>
                ) : (
                  <Selo tom="neutro" icone={X}>
                    Não
                  </Selo>
                ),
            })),
          ]}
        />
      </Cartao>
    </>
  );
}

function AbaIntegracoes() {
  return (
    <>
      <Cartao
        titulo="Integrações"
        subtitulo="Conexões previstas para o Dia 9 do projeto"
        acoes={
          <Selo tom="alerta" icone={CalendarDays}>
            Dia 9
          </Selo>
        }
        className="secao-config"
      >
        <div className="cartao-corpo">
          <div className="integracao">
            <div className="logo-int">
              <Sparkles size={20} aria-hidden="true" />
            </div>
            <div className="txt">
              <b>Agente de IA</b>
              <span>Responde perguntas sobre o estoque e sugere compras, consultando a API do SmartStock.</span>
            </div>
            <Selo tom="neutro">Não configurado</Selo>
            <Botao variante="secundario" disabled>
              Configurar
            </Botao>
          </div>
          <div className="integracao">
            <div className="logo-int">n8n</div>
            <div className="txt">
              <b>N8N — Automação de fluxos</b>
              <span>Recebe eventos de alerta e envia e-mail ou WhatsApp; agenda o relatório diário.</span>
            </div>
            <Selo tom="neutro">Não configurado</Selo>
            <Botao variante="secundario" disabled>
              Configurar
            </Botao>
          </div>
        </div>
      </Cartao>
      <Cartao titulo="Webhook de eventos" subtitulo="O SmartStock envia um POST para esta URL quando um evento acontece" className="secao-config">
        <div className="cartao-corpo grade-form">
          <Campo id="c-webhook" rotulo="URL do webhook (N8N)" className="inteiro">
            <Entrada id="c-webhook" placeholder="https://seu-n8n.com/webhook/smartstock-alertas" />
          </Campo>
          <div className="campo inteiro">
            <label>Eventos enviados</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["alerta.criado", "alerta.resolvido", "movimentacao.registrada", "produto.criado"].map((ev) => (
                <Selo key={ev} tom="info">
                  {ev}
                </Selo>
              ))}
            </div>
          </div>
        </div>
      </Cartao>
    </>
  );
}

function AbaAparencia() {
  const { tema, setTema } = useTema();
  const { restaurarDadosExemplo } = useEstoque();
  const { mostrar } = useToast();
  return (
    <>
      <Cartao titulo="Aparência" subtitulo="Tema da interface (fica salvo neste navegador)" className="secao-config">
        <div className="cartao-corpo">
          <Linha titulo="Tema escuro" descricao="Cores mais escuras, confortáveis em ambientes com pouca luz.">
            <Chave id="tema-escuro" rotulo="Tema escuro" ligado={tema === "escuro"} aoMudar={(v) => setTema(v ? "escuro" : "claro")} />
          </Linha>
        </div>
      </Cartao>
      {modoDemonstracao && (
        <Cartao titulo="Dados de demonstração" subtitulo="O sistema está usando dados de exemplo salvos neste navegador" className="secao-config">
          <div className="cartao-corpo pilha">
            <Aviso tom="info">Na próxima etapa (Dia 8), os dados passam a vir da API e do banco PostgreSQL. Até lá, as alterações ficam salvas só neste navegador.</Aviso>
            <div>
              <Botao
                variante="secundario"
                icone={RotateCcw}
                onClick={async () => {
                  await restaurarDadosExemplo();
                  mostrar("Dados de exemplo restaurados.");
                }}
              >
                Restaurar dados de exemplo
              </Botao>
            </div>
          </div>
        </Cartao>
      )}
    </>
  );
}

const CONTEUDO = { empresa: AbaEmpresa, categorias: AbaCategorias, alertas: AbaAlertas, usuarios: AbaUsuarios, integracoes: AbaIntegracoes, aparencia: AbaAparencia };

export default function Configuracoes() {
  const { usuario } = useAuth();
  const abas = ABAS.filter((a) => pode(usuario, a.permissao));
  const [aba, setAba] = useState(abas[0]?.id);
  const Conteudo = CONTEUDO[aba];
  return (
    <>
      <CabecalhoPagina titulo="Configurações" descricao="Preferências da empresa, categorias, regras de estoque, usuários e integrações." />
      <div className="grade-config">
        <nav className="cartao subnav" aria-label="Seções de configuração">
          {abas.map(({ id, rotulo, icone: Icone }) => (
            <button key={id} type="button" aria-current={aba === id ? "true" : undefined} onClick={() => setAba(id)}>
              <Icone size={18} aria-hidden="true" />
              {rotulo}
            </button>
          ))}
        </nav>
        <div>
          <Conteudo />
        </div>
      </div>
    </>
  );
}
