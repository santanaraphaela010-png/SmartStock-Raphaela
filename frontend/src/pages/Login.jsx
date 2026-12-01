import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, BarChart3, Bell, Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";
import { Aviso, Botao, Campo, Entrada } from "../components/ui";
import { Logo } from "../components/layout/MenuLateral";
import { useAuth } from "../hooks/useAuth";
import { emailValido } from "../utils/validacao";
import { modoDemonstracao } from "../services/api";
import { SENHA_DEMO } from "../services/mockApi";
import { usuariosIniciais } from "../data/seed";
import { PERFIS } from "../utils/permissoes";

export default function Login() {
  const { usuario, login } = useAuth();
  const navegar = useNavigate();
  const local = useLocation();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [verSenha, setVerSenha] = useState(false);
  const [manterConectado, setManterConectado] = useState(true);
  const [mostrarAjudaSenha, setMostrarAjudaSenha] = useState(false);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [entrando, setEntrando] = useState(false);

  if (usuario) return <Navigate to="/dashboard" replace />;

  async function entrar(e) {
    e.preventDefault();
    const encontrados = {};
    if (!emailValido(email)) encontrados.email = "Informe um e-mail válido.";
    if (!senha) encontrados.senha = "Informe a senha.";
    setErros(encontrados);
    setErroGeral("");
    if (Object.keys(encontrados).length) return;
    setEntrando(true);
    try {
      await login(email, senha, manterConectado);
      navegar(local.state?.de || "/dashboard", { replace: true });
    } catch (erro) {
      setErroGeral(erro.message);
    } finally {
      setEntrando(false);
    }
  }

  const preencher = (u) => {
    setEmail(u.email);
    setSenha(SENHA_DEMO);
    setErros({});
    setErroGeral("");
  };

  return (
    <div className="tela-login">
      <section className="login-marca">
        <Logo subtitulo={false} />
        <h2>Seu estoque organizado, sem planilhas e sem surpresas.</h2>
        <p>Cadastre produtos, registre cada entrada e saída e veja na hora o que precisa ser reposto — tudo em um só lugar.</p>
        <div className="login-beneficios">
          <div>
            <BarChart3 size={20} aria-hidden="true" /> Painel com os números do estoque em tempo real
          </div>
          <div>
            <Bell size={20} aria-hidden="true" /> Alerta de reposição assim que um item atinge o mínimo
          </div>
          <div>
            <Sparkles size={20} aria-hidden="true" /> Assistente de IA que responde perguntas sobre o estoque
          </div>
        </div>
        <footer>© 2026 SmartStock · Projeto Integrador — Programa de Estágio de Férias</footer>
      </section>

      <section className="login-form-area">
        <form className="login-form pilha" onSubmit={entrar} noValidate>
          <div>
            <h1>Entrar na plataforma</h1>
            <p style={{ color: "var(--texto-2)", margin: 0 }}>Informe suas credenciais para acessar o SmartStock.</p>
          </div>
          {erroGeral && (
            <Aviso tom="critico" role="alert">
              <b>{erroGeral}</b>
              <br />
              Confira os dados e tente novamente. Após 5 tentativas o acesso é bloqueado por 15 minutos.
            </Aviso>
          )}
          <Campo id="email" rotulo="E-mail" erro={erros.email}>
            <Entrada id="email" type="email" icone={Mail} placeholder="seu.nome@empresa.com" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} erro={erros.email} />
          </Campo>
          <Campo id="senha" rotulo="Senha" erro={erros.senha}>
            <div className="com-icone">
              <Lock size={18} aria-hidden="true" />
              <input
                id="senha"
                className="entrada"
                type={verSenha ? "text" : "password"}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                aria-invalid={erros.senha || erroGeral ? "true" : undefined}
                aria-describedby={erros.senha ? "senha-erro" : undefined}
              />
              <button type="button" className="btn-acao acao-direita" onClick={() => setVerSenha((v) => !v)} aria-label={verSenha ? "Ocultar senha" : "Mostrar senha"}>
                {verSenha ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </Campo>
          <div className="login-linha">
            <label>
              <input type="checkbox" checked={manterConectado} onChange={(e) => setManterConectado(e.target.checked)} /> Manter conectado
            </label>
            <button type="button" className="btn btn-texto" aria-expanded={mostrarAjudaSenha} onClick={() => setMostrarAjudaSenha((v) => !v)}>
              Esqueci minha senha
            </button>
          </div>
          {mostrarAjudaSenha && (
            <Aviso tom="info">
              Por segurança, a senha é redefinida pelo administrador do sistema. Peça a ele um novo acesso. A recuperação por e-mail chega com a API (Dia 8).
            </Aviso>
          )}
          <Botao type="submit" bloco carregando={entrando}>
            Entrar <ArrowRight size={18} aria-hidden="true" />
          </Botao>
          {modoDemonstracao && (
            <div className="contas-demo">
              <b>Contas de demonstração</b>
              Senha de todas: <code>{SENHA_DEMO}</code>. Clique para preencher:
              <div className="botoes">
                {usuariosIniciais.map((u) => (
                  <Botao key={u.id} variante="secundario" tamanho="pequeno" onClick={() => preencher(u)}>
                    {PERFIS[u.perfil]}
                  </Botao>
                ))}
              </div>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
