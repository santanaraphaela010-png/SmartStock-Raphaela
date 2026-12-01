/* =============================================================
   SmartStock — Protótipo navegável (HTML + CSS + JavaScript puro)
   Rotas: #login  #dashboard  #produtos  #movimentacoes  #relatorios  #configuracoes
   Os dados ficam em memória (dados.js) — nada é gravado de verdade.
   No Dia 8 estas operações passam a chamar a API REST descrita em docs/03-arquitetura.md.
   ============================================================= */
(function () {
  "use strict";

  /* ---------- Dados em memória ---------- */
  const BASE = window.SMARTSTOCK_DADOS;
  const estado = {
    produtos: BASE.produtos.map(p => ({ ...p, ativo: true })),
    movimentacoes: BASE.movimentacoes.slice(),
    categorias: BASE.categorias,
    usuarios: BASE.usuarios,
    usuarioLogado: BASE.usuarios[0],
    hoje: new Date(BASE.hoje),
    relatorio: "posicao",
    configAba: "geral",
    tipoMov: "ENTRADA",
  };

  /* ---------- Formatação (pt-BR) ---------- */
  const moeda = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const numero = v => v.toLocaleString("pt-BR");
  const pad = n => String(n).padStart(2, "0");
  const dataBR = d => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  const dataHoraBR = d => `${dataBR(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const dataISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  // Datas digitadas no padrão brasileiro (dd/mm/aaaa) ⇄ ISO (aaaa-mm-dd)
  const isoParaBR = iso => iso.split("-").reverse().join("/");
  function brParaISO(br) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(br || "");
    if (!m) return null;
    const d = new Date(+m[3], +m[2] - 1, +m[1]);
    return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? `${m[3]}-${m[2]}-${m[1]}` : null;
  }
  const campoData = (id, iso, rotulo, extra = "") => `<div class="com-icone">${ic("calendario")}<label class="sr-only" for="${id}">${rotulo}</label><input class="entrada data-br" id="${id}" inputmode="numeric" maxlength="10" placeholder="dd/mm/aaaa" value="${isoParaBR(iso)}" ${extra}></div>`;
  document.addEventListener("input", e => {
    if (!e.target.classList?.contains("data-br")) return;
    const v = e.target.value.replace(/\D/g, "").slice(0, 8);
    e.target.value = [v.slice(0, 2), v.slice(2, 4), v.slice(4)].filter(Boolean).join("/");
  });
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Ícones (traço 2px, estilo linear) ---------- */
  const P = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    armazem: '<path d="M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z"/><path d="m7 16.5-4.74-2.85"/><path d="m7 16.5 5-3"/><path d="M7 16.5v5.17"/><path d="M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z"/><path d="m17 16.5-5-3"/><path d="m17 16.5 4.74-2.85"/><path d="M17 16.5v5.17"/><path d="M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z"/><path d="M12 8 7.26 5.15"/><path d="m12 8 4.74-2.85"/><path d="M12 13.5V8"/>',
    caixa: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5"/><path d="M12 13v8"/>',
    setas: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
    relatorio: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 17v-3"/><path d="M12 17v-6"/><path d="M16 17v-2"/>',
    config: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    sair: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    mais: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    lapis: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
    lixeira: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    alerta: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    ok: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    xcirculo: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    entrada: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    saida: '<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M5 3h14"/>',
    ia: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    email: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    cadeado: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    dinheiro: '<path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    pilha: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    seta: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    enviar: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    usuarios: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
    predio: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
    plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8z"/>',
    calendario: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    grafico: '<path d="M3 3v18h18"/><path d="M7 16v-4"/><path d="M12 16V8"/><path d="M17 16v-7"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>',
    impressora: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  };
  const ic = (nome, extra = "") => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" ${extra}>${P[nome]}</svg>`;

  /* ---------- Regras de negócio (espelham docs/01-requisitos.md) ---------- */
  // RN03: situação do produto
  function situacao(p) {
    if (p.quantidade === 0) return { chave: "SEM", classe: "critico", rotulo: "Sem estoque", icone: "xcirculo" };
    if (p.quantidade <= p.estoqueMinimo) return { chave: "BAIXO", classe: "alerta", rotulo: "Estoque baixo", icone: "alerta" };
    return { chave: "NORMAL", classe: "ok", rotulo: "Normal", icone: "ok" };
  }
  const seloSituacao = p => { const s = situacao(p); return `<span class="selo ${s.classe}">${ic(s.icone)}${s.rotulo}</span>`; };
  // RN07: sugestão de compra = (2 × estoque mínimo) − quantidade atual
  const sugestaoCompra = p => Math.max(p.estoqueMinimo * 2 - p.quantidade, 0);
  const categoria = id => estado.categorias.find(c => c.id === id)?.nome ?? "—";
  const produto = id => estado.produtos.find(p => p.id === id);
  const usuario = id => estado.usuarios.find(u => u.id === id);
  const ativos = () => estado.produtos.filter(p => p.ativo);
  const abaixoMinimo = () => ativos().filter(p => p.quantidade <= p.estoqueMinimo).sort((a, b) => a.quantidade / Math.max(a.estoqueMinimo, 1) - b.quantidade / Math.max(b.estoqueMinimo, 1));
  const movOrdenadas = () => estado.movimentacoes.slice().sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);
  const qtdMovsProduto = id => estado.movimentacoes.filter(m => m.produtoId === id).length;
  const PERFIL = { ADMIN: "Administrador", GESTOR: "Gestor de estoque", OPERADOR: "Operador" };

  function indicadores() {
    const a = ativos();
    const mesAtual = estado.hoje.getFullYear() + "-" + pad(estado.hoje.getMonth() + 1);
    return {
      totalProdutos: a.length,
      totalItens: a.reduce((s, p) => s + p.quantidade, 0),
      valorTotal: a.reduce((s, p) => s + p.quantidade * p.preco, 0),
      abaixo: abaixoMinimo().length,
      movsMes: estado.movimentacoes.filter(m => m.data.startsWith(mesAtual)).length,
      entradasMes: estado.movimentacoes.filter(m => m.data.startsWith(mesAtual) && m.tipo === "ENTRADA").length,
      saidasMes: estado.movimentacoes.filter(m => m.data.startsWith(mesAtual) && m.tipo === "SAIDA").length,
    };
  }
  function serieMensal(qtdMeses = 6) {
    const r = [];
    for (let i = qtdMeses - 1; i >= 0; i--) {
      const d = new Date(estado.hoje.getFullYear(), estado.hoje.getMonth() - i, 1);
      const chave = d.getFullYear() + "-" + pad(d.getMonth() + 1);
      const ms = estado.movimentacoes.filter(m => m.data.startsWith(chave));
      r.push({
        rotulo: MESES[d.getMonth()], rotuloLongo: MESES[d.getMonth()] + "/" + d.getFullYear(),
        entradas: ms.filter(m => m.tipo === "ENTRADA").reduce((s, m) => s + m.quantidade, 0),
        saidas: ms.filter(m => m.tipo === "SAIDA").reduce((s, m) => s + m.quantidade, 0),
      });
    }
    return r;
  }
  function valorPorCategoria() {
    return estado.categorias.map(c => {
      const ps = ativos().filter(p => p.categoriaId === c.id);
      return { nome: c.nome, produtos: ps.length, itens: ps.reduce((s, p) => s + p.quantidade, 0), valor: ps.reduce((s, p) => s + p.quantidade * p.preco, 0) };
    }).sort((a, b) => b.valor - a.valor);
  }

  /* ---------- Utilidades de interface ---------- */
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  function toast(msg) {
    const t = $("#toast");
    t.innerHTML = ic("ok") + esc(msg);
    t.classList.add("visivel");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove("visivel"), 2600);
  }
  function abrirModal(html) {
    const f = $("#modal-fundo");
    f.innerHTML = html;
    f.classList.add("aberto");
    $$("[data-fechar]", f).forEach(b => b.addEventListener("click", fecharModal));
    f.onclick = e => { if (e.target === f) fecharModal(); };
    const primeiro = f.querySelector("input:not([disabled]), select, textarea, .modal-rodape button");
    if (primeiro) primeiro.focus();
  }
  function fecharModal() { const f = $("#modal-fundo"); f.classList.remove("aberto"); f.innerHTML = ""; }
  document.addEventListener("keydown", e => { if (e.key === "Escape") { fecharModal(); $("#painel-ia")?.classList.remove("aberto"); } });

  // Botões de paginação calculados a partir do total de registros
  function botoesPaginas(total, porPagina) {
    const n = Math.max(1, Math.ceil(total / porPagina));
    const nums = n <= 5 ? [...Array(n).keys()].map(i => i + 1) : [1, 2, 3, "…", n];
    return `<div class="paginas"><button aria-label="Página anterior">‹</button>${nums.map(x => x === "…" ? `<span style="align-self:center;padding:0 4px">…</span>` : `<button class="${x === 1 ? "ativa" : ""}" ${x === 1 ? 'aria-current="page"' : ""}>${x}</button>`).join("")}<button aria-label="Próxima página">›</button></div>`;
  }
  function niceMax(v) {
    if (v <= 0) return 10;
    const exp = Math.pow(10, Math.floor(Math.log10(v)));
    for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * exp >= v) return m * exp;
    return 10 * exp;
  }

  /* ---------- Gráfico: barras agrupadas (Entradas x Saídas) ---------- */
  function graficoEntradasSaidas(alvo, serie) {
    const W = 640, H = 250, m = { t: 12, r: 8, b: 30, l: 44 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const max = niceMax(Math.max(...serie.flatMap(s => [s.entradas, s.saidas])));
    const y = v => m.t + ih - (v / max) * ih;
    const grupo = iw / serie.length;
    const bw = Math.min(26, grupo * 0.28), gap = 2;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de barras: unidades de entrada e saída por mês">`;
    for (let i = 0; i <= 4; i++) {
      const v = (max / 4) * i, yy = y(v);
      svg += `<line class="grade-linha" x1="${m.l}" x2="${W - m.r}" y1="${yy}" y2="${yy}"/>`;
      svg += `<text class="eixo-texto" x="${m.l - 8}" y="${yy + 4}" text-anchor="end">${numero(v)}</text>`;
    }
    const barra = (x, v, cor) => {
      const h = Math.max(0, (v / max) * ih), yy = m.t + ih - h, r = Math.min(4, h);
      if (h === 0) return "";
      // topo arredondado (4px), base reta apoiada no eixo
      return `<path fill="${cor}" d="M${x},${m.t + ih} V${yy + r} Q${x},${yy} ${x + r},${yy} H${x + bw - r} Q${x + bw},${yy} ${x + bw},${yy + r} V${m.t + ih} Z"/>`;
    };
    serie.forEach((s, i) => {
      const cx = m.l + grupo * i + grupo / 2;
      svg += `<rect class="alvo-hover" data-i="${i}" x="${m.l + grupo * i}" y="${m.t}" width="${grupo}" height="${ih}"/>`;
      svg += barra(cx - bw - gap / 2, s.entradas, "var(--serie-1)");
      svg += barra(cx + gap / 2, s.saidas, "var(--serie-2)");
      svg += `<text class="eixo-texto" x="${cx}" y="${H - 8}" text-anchor="middle">${s.rotulo}</text>`;
    });
    svg += `<line stroke="#cbc1d9" x1="${m.l}" x2="${W - m.r}" y1="${m.t + ih}" y2="${m.t + ih}"/></svg>`;
    alvo.innerHTML = svg + `<div class="tooltip"></div>`;
    const tip = $(".tooltip", alvo);
    $$(".alvo-hover", alvo).forEach(r => {
      r.style.pointerEvents = "all";
      r.addEventListener("mouseenter", () => {
        const s = serie[+r.dataset.i];
        tip.innerHTML = `<b>${s.rotuloLongo}</b><div><i style="background:var(--serie-1)"></i>Entradas: ${numero(s.entradas)} un.</div><div><i style="background:var(--serie-2)"></i>Saídas: ${numero(s.saidas)} un.</div>`;
        tip.classList.add("visivel");
      });
      r.addEventListener("mousemove", e => {
        const b = alvo.getBoundingClientRect();
        const x = e.clientX - b.left, yy = e.clientY - b.top;
        tip.style.left = Math.min(x + 14, b.width - tip.offsetWidth) + "px";
        tip.style.top = Math.max(yy - tip.offsetHeight - 10, 0) + "px";
      });
      r.addEventListener("mouseleave", () => tip.classList.remove("visivel"));
    });
  }

  /* ---------- Gráfico: barras horizontais (valor por categoria) ---------- */
  function graficoCategorias(alvo, dados) {
    const max = Math.max(...dados.map(d => d.valor)) || 1;
    const total = dados.reduce((s, d) => s + d.valor, 0) || 1;
    alvo.innerHTML = `<div class="pilha" style="gap:14px">${dados.map((d, i) => `
      <div class="barra-cat" data-i="${i}" style="cursor:default">
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px">
          <span>${esc(d.nome)}</span><b>${moeda(d.valor)}</b>
        </div>
        <div style="height:10px;background:#ebe6f2;border-radius:4px;overflow:hidden">
          <div style="height:100%;width:${(d.valor / max) * 100}%;background:var(--serie-1);border-radius:0 4px 4px 0"></div>
        </div>
      </div>`).join("")}</div><div class="tooltip"></div>`;
    const tip = $(".tooltip", alvo);
    $$(".barra-cat", alvo).forEach(el => {
      el.addEventListener("mouseenter", () => {
        const d = dados[+el.dataset.i];
        tip.innerHTML = `<b>${esc(d.nome)}</b>${moeda(d.valor)} · ${((d.valor / total) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% do total<br>${d.produtos} produto(s) · ${numero(d.itens)} un.`;
        tip.classList.add("visivel");
      });
      el.addEventListener("mousemove", e => {
        const b = alvo.getBoundingClientRect();
        tip.style.left = Math.min(e.clientX - b.left + 14, b.width - tip.offsetWidth) + "px";
        tip.style.top = (e.clientY - b.top - tip.offsetHeight - 10) + "px";
      });
      el.addEventListener("mouseleave", () => tip.classList.remove("visivel"));
    });
  }

  /* ---------- Estrutura (menu lateral + topo) ---------- */
  const MENU = [
    { rota: "dashboard", rotulo: "Dashboard", icone: "dashboard" },
    { rota: "produtos", rotulo: "Produtos", icone: "caixa" },
    { rota: "movimentacoes", rotulo: "Movimentações", icone: "setas" },
    { rota: "relatorios", rotulo: "Relatórios", icone: "relatorio" },
    { rota: "configuracoes", rotulo: "Configurações", icone: "config" },
  ];
  function layout(rota, conteudo) {
    const u = estado.usuarioLogado;
    const iniciais = u.nome.split(" ").map(s => s[0]).slice(0, 2).join("");
    const alertas = abaixoMinimo().length;
    return `
    <div class="app">
      <aside class="sidebar" aria-label="Menu principal">
        <div class="logo"><div class="logo-marca">${ic("armazem")}</div><span>SmartStock<small>Gestão inteligente de estoque</small></span></div>
        <nav class="menu">
          <div class="menu-titulo">Menu</div>
          ${MENU.map(i => `<a href="#${i.rota}" class="${rota === i.rota ? "ativo" : ""}" ${rota === i.rota ? 'aria-current="page"' : ""} title="${i.rotulo}">${ic(i.icone)}<span>${i.rotulo}</span>${i.rota === "dashboard" && alertas ? `<b class="contador" aria-label="${alertas} alertas">${alertas}</b>` : ""}</a>`).join("")}
        </nav>
        <div class="sidebar-rodape">
          <div class="ia-card"><strong>${ic("ia")} Assistente de IA</strong>Pergunte sobre o estoque em linguagem natural. Integração prevista para o Dia 9.</div>
          <nav class="menu"><a href="#login" title="Sair">${ic("sair")}<span>Sair</span></a></nav>
        </div>
      </aside>
      <div class="principal">
        <header class="topo">
          <div class="busca-global">${ic("busca")}<label class="sr-only" for="busca-global">Buscar</label><input id="busca-global" placeholder="Buscar produto por nome ou SKU..." autocomplete="off"></div>
          <div class="topo-acoes">
            <button class="btn-icone" id="btn-sino" title="${alertas} alertas de reposição" aria-label="${alertas} alertas de reposição">${ic("sino")}${alertas ? `<span class="ponto">${alertas}</span>` : ""}</button>
            <div class="usuario"><div class="avatar" aria-hidden="true">${iniciais}</div><div><b>${esc(u.nome)}</b><span>${PERFIL[u.perfil]}</span></div></div>
          </div>
        </header>
        <main class="conteudo" id="conteudo">${conteudo}</main>
      </div>
    </div>
    ${painelIA()}`;
  }
  function cabecalho(titulo, desc, acoes = "") {
    return `<div class="cabecalho-pagina"><div><div class="trilha">SmartStock / ${titulo}</div><h1>${titulo}</h1><p>${desc}</p></div><div style="display:flex;gap:12px">${acoes}</div></div>`;
  }
  function ligarLayout() {
    $("#btn-sino")?.addEventListener("click", () => { estado.relatorio = "abaixo"; location.hash = "#relatorios"; });
    $("#busca-global")?.addEventListener("keydown", e => {
      if (e.key === "Enter") { estado.buscaPendente = e.target.value; location.hash = "#produtos"; }
    });
    ligarIA();
  }

  /* ---------- Assistente de IA (simulado) ---------- */
  function painelIA() {
    return `
    <button class="fab-ia" id="fab-ia" aria-controls="painel-ia">${ic("ia")} Assistente IA</button>
    <section class="painel-ia" id="painel-ia" aria-label="Assistente de IA">
      <div class="painel-ia-cab"><div><b>${ic("ia")} Assistente SmartStock</b><span>Agente de IA conectado ao estoque</span></div><button data-fechar-ia aria-label="Fechar">${ic("x")}</button></div>
      <div class="chat" id="chat">
        <div class="msg ia">Olá, ${esc(estado.usuarioLogado.nome.split(" ")[0])}! Posso consultar produtos, saldos e movimentações, ou sugerir compras. Como posso ajudar?</div>
      </div>
      <div class="sugestoes">
        <button data-pergunta="Quais produtos preciso repor?">Quais produtos preciso repor?</button>
        <button data-pergunta="Qual o valor total do estoque?">Valor total do estoque</button>
        <button data-pergunta="Qual produto teve mais saídas este mês?">Mais vendido no mês</button>
      </div>
      <form class="chat-entrada" id="form-ia"><label class="sr-only" for="pergunta-ia">Pergunta</label><input class="entrada" id="pergunta-ia" placeholder="Pergunte algo sobre o estoque..." autocomplete="off"><button class="btn btn-primario" aria-label="Enviar">${ic("enviar")}</button></form>
      <div class="nota-dia9">Protótipo: respostas simuladas. A integração real (Agente de IA + N8N) será feita no Dia 9.</div>
    </section>`;
  }
  function respostaIA(pergunta) {
    const q = pergunta.toLowerCase();
    if (/(rep[oô]r|repos|baixo|m[ií]nimo|comprar|falta)/.test(q)) {
      const l = abaixoMinimo();
      if (!l.length) return "Nenhum produto está abaixo do estoque mínimo no momento.";
      return `Encontrei <b>${l.length} produtos</b> no estoque mínimo ou abaixo dele:<ul>${l.map(p => `<li><b>${esc(p.nome)}</b>: ${p.quantidade} un. (mín. ${p.estoqueMinimo}) — sugiro comprar <b>${sugestaoCompra(p)} un.</b></li>`).join("")}</ul>Quer que eu gere o pedido de compra?`;
    }
    if (/(valor|total|quanto vale)/.test(q)) {
      const k = indicadores();
      return `O estoque atual soma <b>${numero(k.totalItens)} unidades</b> em ${k.totalProdutos} produtos, com valor total de <b>${moeda(k.valorTotal)}</b>.`;
    }
    if (/(sa[ií]da|vend|mais)/.test(q)) {
      const mes = estado.hoje.getFullYear() + "-" + pad(estado.hoje.getMonth() + 1);
      const tot = {};
      estado.movimentacoes.filter(m => m.tipo === "SAIDA" && m.data.startsWith(mes)).forEach(m => { tot[m.produtoId] = (tot[m.produtoId] || 0) + m.quantidade; });
      const top = Object.entries(tot).sort((a, b) => b[1] - a[1])[0];
      if (!top) return "Ainda não há saídas registradas neste mês.";
      return `Neste mês, o produto com mais saídas é <b>${esc(produto(+top[0]).nome)}</b>, com <b>${top[1]} unidades</b>.`;
    }
    return "No protótipo eu respondo sobre reposição, valor do estoque e saídas do mês. No Dia 9, o agente de IA terá acesso completo à API do SmartStock.";
  }
  function ligarIA() {
    const painel = $("#painel-ia"), chat = $("#chat");
    if (!painel) return;
    $("#fab-ia").addEventListener("click", () => { painel.classList.toggle("aberto"); if (painel.classList.contains("aberto")) $("#pergunta-ia").focus(); });
    $("[data-fechar-ia]").addEventListener("click", () => painel.classList.remove("aberto"));
    const perguntar = texto => {
      if (!texto.trim()) return;
      chat.insertAdjacentHTML("beforeend", `<div class="msg usuario-msg">${esc(texto)}</div><div class="msg ia">${respostaIA(texto)}</div>`);
      chat.scrollTop = chat.scrollHeight;
    };
    $$("[data-pergunta]").forEach(b => b.addEventListener("click", () => perguntar(b.dataset.pergunta)));
    $("#form-ia").addEventListener("submit", e => { e.preventDefault(); const i = $("#pergunta-ia"); perguntar(i.value); i.value = ""; });
    painel.perguntar = perguntar;
  }

  /* =============================================================
     TELA 1 — LOGIN
     ============================================================= */
  function telaLogin(params) {
    const erro = params.get("erro");
    $("#raiz").innerHTML = `
    <div class="tela-login">
      <section class="login-marca">
        <div class="logo"><div class="logo-marca">${ic("armazem")}</div><span>SmartStock</span></div>
        <h2>Seu estoque organizado, sem planilhas e sem surpresas.</h2>
        <p>Cadastre produtos, registre cada entrada e saída e veja na hora o que precisa ser reposto — tudo em um só lugar.</p>
        <div class="login-beneficios">
          <div>${ic("grafico")} Painel com os números do estoque em tempo real</div>
          <div>${ic("sino")} Alerta de reposição assim que um item atinge o mínimo</div>
          <div>${ic("ia")} Assistente de IA que responde perguntas sobre o estoque</div>
        </div>
        <footer>© 2026 SmartStock · Projeto Integrador — Programa de Estágio de Férias</footer>
      </section>
      <section class="login-form-area">
        <form class="login-form pilha" id="form-login" novalidate>
          <div><h1>Entrar na plataforma</h1><p style="color:var(--texto-2);margin:0 0 8px">Informe suas credenciais para acessar o SmartStock.</p></div>
          ${erro ? `<div class="aviso critico" role="alert">${ic("alerta")}<div><b>E-mail ou senha inválidos.</b><br>Confira os dados e tente novamente. Após 5 tentativas o acesso é bloqueado por 15 minutos.</div></div>` : ""}
          <div class="campo"><label for="email">E-mail</label>
            <div class="com-icone">${ic("email")}<input class="entrada" id="email" type="email" placeholder="seu.nome@empresa.com" value="${erro ? "santanaraphaela010@gmail.com" : ""}" autocomplete="username" required></div>
          </div>
          <div class="campo"><label for="senha">Senha</label>
            <div class="com-icone">${ic("cadeado")}<input class="entrada ${erro ? "invalida" : ""}" id="senha" type="password" placeholder="Digite sua senha" value="${erro ? "12345678" : ""}" autocomplete="current-password" required>
            <button type="button" class="btn-acao mostrar-senha" id="mostrar-senha" aria-label="Mostrar senha">${ic("olho")}</button></div>
          </div>
          <div class="login-linha"><label><input type="checkbox" checked> Manter conectado</label><a href="#login">Esqueci minha senha</a></div>
          <button class="btn btn-primario btn-bloco" type="submit">Entrar ${ic("seta")}</button>
          <div class="login-rodape">Acesso restrito a usuários cadastrados pelo administrador.<br>Demonstração: use qualquer e-mail e senha.</div>
        </form>
      </section>
    </div>`;
    $("#mostrar-senha").addEventListener("click", () => { const s = $("#senha"); s.type = s.type === "password" ? "text" : "password"; });
    $("#form-login").addEventListener("submit", e => {
      e.preventDefault();
      const email = $("#email"), senha = $("#senha");
      $$(".campo .erro").forEach(x => x.remove());
      let ok = true;
      [[email, "Informe um e-mail válido."], [senha, "Informe a senha."]].forEach(([el, msg]) => {
        const valido = el === email ? /^\S+@\S+\.\S+$/.test(el.value) : el.value.length > 0;
        el.classList.toggle("invalida", !valido);
        if (!valido) { ok = false; el.closest(".campo").insertAdjacentHTML("beforeend", `<span class="erro">${ic("alerta")}${msg}</span>`); }
      });
      if (ok) location.hash = "#dashboard";
    });
  }

  /* =============================================================
     TELA 2 — DASHBOARD
     ============================================================= */
  function telaDashboard() {
    const k = indicadores();
    const alertas = abaixoMinimo();
    const ultimas = movOrdenadas().slice(0, 6);
    const kpi = (titulo, valor, rodape, icone, critico = false) => `
      <div class="cartao kpi ${critico ? "destaque-critico" : ""}">
        <div class="kpi-topo">${titulo}<div class="kpi-icone ${critico ? "critico" : ""}">${ic(icone)}</div></div>
        <div class="kpi-valor">${valor}</div><div class="kpi-rodape">${rodape}</div>
      </div>`;
    const html = cabecalho("Dashboard", `Visão geral do estoque em ${dataBR(estado.hoje)}.`,
      `<a class="btn btn-secundario" href="#relatorios">${ic("relatorio")} Ver relatórios</a><a class="btn btn-primario" href="#movimentacoes">${ic("setas")} Nova movimentação</a>`) + `
      <section class="kpis" aria-label="Indicadores">
        ${kpi("Produtos cadastrados", numero(k.totalProdutos), `em ${estado.categorias.length} categorias`, "caixa")}
        ${kpi("Itens em estoque", numero(k.totalItens), "unidades disponíveis", "pilha")}
        ${kpi("Valor em estoque", moeda(k.valorTotal), "quantidade × preço de venda", "dinheiro")}
        ${kpi("Precisam de reposição", numero(k.abaixo), `<span class="selo critico">${ic("alerta")}requer reposição</span>`, "alerta", true)}
        ${kpi("Movimentações no mês", numero(k.movsMes), `${k.entradasMes} entradas · ${k.saidasMes} saídas`, "setas")}
      </section>
      <section class="grade-2">
        <div class="cartao">
          <div class="cartao-cab"><div><h2>Entradas x Saídas</h2><p>Unidades movimentadas nos últimos 6 meses (junho inclui a carga inicial do estoque)</p></div>
            <div class="legenda"><span><i style="background:var(--serie-1)"></i>Entradas</span><span><i style="background:var(--serie-2)"></i>Saídas</span></div></div>
          <div class="cartao-corpo"><div class="grafico" id="g-mov"></div></div>
        </div>
        <div class="cartao">
          <div class="cartao-cab"><div><h2>Valor por categoria</h2><p>Valor total em estoque (R$)</p></div></div>
          <div class="cartao-corpo"><div class="grafico" id="g-cat"></div></div>
        </div>
      </section>
      <section class="grade-2 inferior">
        <div class="cartao">
          <div class="cartao-cab"><div><h2>Alertas de reposição</h2><p>Produtos no estoque mínimo ou abaixo dele</p></div><span class="selo critico">${ic("alerta")}${alertas.length} alertas</span></div>
          <ul class="lista-alertas">
            ${alertas.map(p => { const s = situacao(p); const pct = Math.min(100, (p.quantidade / Math.max(p.estoqueMinimo, 1)) * 100); return `
              <li><div class="info"><b>${esc(p.nome)}</b><span>${p.sku} · ${p.quantidade} de ${p.estoqueMinimo} un. mínimas · sugestão: comprar ${sugestaoCompra(p)} un.</span>
                <div class="medidor" role="img" aria-label="${p.quantidade} de ${p.estoqueMinimo} unidades mínimas"><div style="width:${pct}%;background:${s.chave === "SEM" ? "var(--critico)" : "#d98a00"}"></div></div></div>
                ${seloSituacao(p)}
                <a class="btn btn-secundario" style="height:32px;padding:0 12px" href="#movimentacoes" data-repor="${p.id}">Repor</a></li>`; }).join("")}
          </ul>
        </div>
        <div class="cartao">
          <div class="cartao-cab"><div><h2>Últimas movimentações</h2><p>Registros mais recentes de entrada e saída</p></div><a href="#movimentacoes" class="btn btn-texto">Ver todas ${ic("seta")}</a></div>
          <div class="tabela-wrap"><table class="tabela"><thead><tr><th>Data</th><th>Produto</th><th>Tipo</th><th class="num">Qtd.</th><th>Usuário</th></tr></thead><tbody>
            ${ultimas.map(m => linhaMov(m)).join("")}
          </tbody></table></div>
        </div>
      </section>`;
    $("#raiz").innerHTML = layout("dashboard", html);
    ligarLayout();
    // "Repor": abre a movimentação de entrada já com o produto selecionado
    $$("[data-repor]").forEach(a => a.addEventListener("click", () => { estado.tipoMov = "ENTRADA"; estado.produtoPendente = +a.dataset.repor; }));
    graficoEntradasSaidas($("#g-mov"), serieMensal(6));
    graficoCategorias($("#g-cat"), valorPorCategoria());
  }
  function linhaMov(m, comObs = false) {
    const p = produto(m.produtoId), u = usuario(m.usuarioId), d = new Date(m.data);
    const tipo = m.tipo === "ENTRADA" ? `<span class="mov-tipo entrada">${ic("entrada")}Entrada</span>` : `<span class="mov-tipo saida">${ic("saida")}Saída</span>`;
    return `<tr><td style="white-space:nowrap">${dataHoraBR(d)}</td><td><div class="produto-nome">${esc(p.nome)}</div><div class="sub">${p.sku}</div></td><td>${tipo}</td><td class="num"><b>${m.tipo === "ENTRADA" ? "+" : "−"}${numero(m.quantidade)}</b></td><td>${esc(u ? u.nome : "—")}</td>${comObs ? `<td class="sub" style="font-size:13px">${esc(m.observacao || "")}</td>` : ""}</tr>`;
  }

  /* =============================================================
     TELA 3 — GESTÃO DE PRODUTOS (CRUD)
     ============================================================= */
  function telaProdutos(params) {
    const busca = estado.buscaPendente || "";
    estado.buscaPendente = "";
    const html = cabecalho("Produtos", "Cadastre, consulte, atualize e exclua os produtos do estoque.",
      `<button class="btn btn-secundario" id="btn-exportar">${ic("download")} Exportar</button><button class="btn btn-primario" id="btn-novo">${ic("mais")} Novo produto</button>`) + `
      <div class="cartao">
        <div class="barra-ferramentas" role="search">
          <div class="com-icone">${ic("busca")}<label class="sr-only" for="f-busca">Buscar produto</label><input class="entrada" id="f-busca" placeholder="Buscar por nome ou SKU" value="${esc(busca)}"></div>
          <label class="sr-only" for="f-cat">Categoria</label><select class="selecao" id="f-cat"><option value="">Todas as categorias</option>${estado.categorias.map(c => `<option value="${c.id}">${esc(c.nome)}</option>`).join("")}</select>
          <label class="sr-only" for="f-sit">Situação</label><select class="selecao" id="f-sit"><option value="">Todas as situações</option><option value="NORMAL">Normal</option><option value="BAIXO">Estoque baixo</option><option value="SEM">Sem estoque</option></select>
          <span style="margin-left:auto;color:var(--texto-2);font-size:13px" id="contagem"></span>
        </div>
        <div class="tabela-wrap"><table class="tabela">
          <thead><tr><th>Produto</th><th>Categoria</th><th class="num">Quantidade</th><th class="num">Estoque mín.</th><th class="num">Preço</th><th>Situação</th><th>Data de cadastro</th><th class="num">Ações</th></tr></thead>
          <tbody id="tb-produtos"></tbody>
        </table></div>
        <div class="paginacao"><span id="pag-info"></span><div id="pag-produtos"></div></div>
      </div>`;
    $("#raiz").innerHTML = layout("produtos", html);
    ligarLayout();
    const desenhar = () => {
      const t = $("#f-busca").value.trim().toLowerCase(), c = $("#f-cat").value, s = $("#f-sit").value;
      const lista = ativos().filter(p => (!t || p.nome.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t)) && (!c || p.categoriaId === +c) && (!s || situacao(p).chave === s));
      $("#tb-produtos").innerHTML = lista.length ? lista.slice(0, 20).map(p => `
        <tr>
          <td><div class="produto-nome">${esc(p.nome)}</div><div class="sub">SKU ${p.sku}</div></td>
          <td>${esc(categoria(p.categoriaId))}</td>
          <td class="num ${p.quantidade <= p.estoqueMinimo ? "qtd-baixa" : ""}">${numero(p.quantidade)}</td>
          <td class="num">${numero(p.estoqueMinimo)}</td>
          <td class="num">${moeda(p.preco)}</td>
          <td>${seloSituacao(p)}</td>
          <td>${dataBR(new Date(p.dataCadastro + "T00:00"))}</td>
          <td class="num" style="white-space:nowrap">
            <button class="btn-acao" data-editar="${p.id}" title="Editar" aria-label="Editar ${esc(p.nome)}">${ic("lapis")}</button>
            <button class="btn-acao perigo" data-excluir="${p.id}" title="Excluir" aria-label="Excluir ${esc(p.nome)}">${ic("lixeira")}</button>
          </td>
        </tr>`).join("") : `<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--texto-2)">Nenhum produto encontrado com os filtros atuais.</td></tr>`;
      $("#contagem").textContent = `${lista.length} produto(s)`;
      $("#pag-info").textContent = lista.length ? `Mostrando 1–${Math.min(20, lista.length)} de ${lista.length} produtos` : "Nenhum resultado";
      $("#pag-produtos").innerHTML = botoesPaginas(lista.length, 20);
      $$("[data-editar]").forEach(b => b.onclick = () => modalProduto(produto(+b.dataset.editar), desenhar));
      $$("[data-excluir]").forEach(b => b.onclick = () => modalExcluir(produto(+b.dataset.excluir), desenhar));
    };
    ["input", "change"].forEach(ev => ["#f-busca", "#f-cat", "#f-sit"].forEach(s => $(s).addEventListener(ev, desenhar)));
    $("#btn-novo").onclick = () => modalProduto(null, desenhar);
    $("#btn-exportar").onclick = () => toast("Lista de produtos exportada (CSV).");
    desenhar();
    if (params.get("modal") === "novo") modalProduto(null, desenhar, params.get("erro") === "1");
    if (params.get("modal") === "editar") modalProduto(produto(+params.get("id") || 1), desenhar);
    if (params.get("modal") === "excluir") modalExcluir(produto(+params.get("id") || 10), desenhar);
  }

  function modalProduto(p, aoSalvar, mostrarErros = false) {
    const novo = !p;
    abrirModal(`
      <form class="modal" id="form-produto" novalidate aria-labelledby="titulo-modal">
        <div class="modal-cab"><h2 id="titulo-modal">${novo ? "Novo produto" : "Editar produto"}</h2><button type="button" class="btn-acao" data-fechar aria-label="Fechar">${ic("x")}</button></div>
        <div class="modal-corpo">
          <div class="grade-form">
            <div class="campo inteiro"><label for="p-nome">Nome do produto *</label><input class="entrada" id="p-nome" maxlength="120" value="${p ? esc(p.nome) : ""}" placeholder="Ex.: Teclado Mecânico K120"></div>
            <div class="campo"><label for="p-sku">SKU (código) *</label><input class="entrada" id="p-sku" maxlength="30" value="${p ? p.sku : ""}" placeholder="Ex.: PER-005"><span class="ajuda">Código único do produto.</span></div>
            <div class="campo"><label for="p-cat">Categoria *</label><select class="selecao entrada" id="p-cat"><option value="">Selecione...</option>${estado.categorias.map(c => `<option value="${c.id}" ${p && p.categoriaId === c.id ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}</select></div>
            <div class="campo"><label for="p-preco">Preço de venda (R$) *</label><input class="entrada" id="p-preco" inputmode="decimal" value="${p ? p.preco.toFixed(2).replace(".", ",") : ""}" placeholder="0,00"></div>
            <div class="campo"><label for="p-min">Estoque mínimo *</label><input class="entrada" id="p-min" type="number" min="0" value="${p ? p.estoqueMinimo : ""}" placeholder="0"><span class="ajuda">Abaixo ou igual a este valor, o sistema gera alerta.</span></div>
            <div class="campo"><label for="p-qtd">${novo ? "Quantidade inicial" : "Quantidade atual"}</label><input class="entrada" id="p-qtd" type="number" min="0" value="${p ? p.quantidade : "0"}" ${novo ? "" : "disabled"}>
              <span class="ajuda">${novo ? "Registrada automaticamente como movimentação de entrada." : "Alterada somente por movimentações de entrada/saída."}</span></div>
            <div class="campo"><label>Data de cadastro</label><input class="entrada" value="${p ? dataBR(new Date(p.dataCadastro + "T00:00")) : dataBR(estado.hoje)}" disabled><span class="ajuda">Preenchida automaticamente.</span></div>
            <div class="campo inteiro"><label for="p-desc">Descrição</label><textarea class="entrada" id="p-desc" placeholder="Detalhes do produto (opcional)"></textarea></div>
          </div>
        </div>
        <div class="modal-rodape"><button type="button" class="btn btn-secundario" data-fechar>Cancelar</button><button class="btn btn-primario" type="submit">${ic("ok")} ${novo ? "Cadastrar produto" : "Salvar alterações"}</button></div>
      </form>`);
    const form = $("#form-produto");
    const validar = () => {
      $$(".campo .erro", form).forEach(x => x.remove());
      $$(".invalida", form).forEach(x => x.classList.remove("invalida"));
      const erros = [];
      const nome = $("#p-nome").value.trim(), sku = $("#p-sku").value.trim().toUpperCase(), cat = $("#p-cat").value;
      const preco = parseFloat($("#p-preco").value.replace(/\./g, "").replace(",", ".")), min = $("#p-min").value, qtd = $("#p-qtd").value;
      if (nome.length < 3) erros.push(["#p-nome", "Informe o nome (mínimo 3 caracteres)."]);
      if (!sku) erros.push(["#p-sku", "Informe o SKU."]);
      else if (estado.produtos.some(x => x.sku === sku && (!p || x.id !== p.id))) erros.push(["#p-sku", "Já existe um produto com este SKU."]);
      if (!cat) erros.push(["#p-cat", "Selecione uma categoria."]);
      if (isNaN(preco) || preco < 0) erros.push(["#p-preco", "Informe um preço válido (maior ou igual a 0)."]);
      if (min === "" || +min < 0 || !Number.isInteger(+min)) erros.push(["#p-min", "Informe um número inteiro maior ou igual a 0."]);
      if (novo && (qtd === "" || +qtd < 0 || !Number.isInteger(+qtd))) erros.push(["#p-qtd", "Informe um número inteiro maior ou igual a 0."]);
      erros.forEach(([sel, msg]) => { const el = $(sel, form); el.classList.add("invalida"); $$(".ajuda", el.closest(".campo")).forEach(a => a.remove()); el.closest(".campo").insertAdjacentHTML("beforeend", `<span class="erro">${ic("alerta")}${msg}</span>`); });
      return erros.length ? null : { nome, sku, categoriaId: +cat, preco, estoqueMinimo: +min, quantidade: +qtd };
    };
    if (mostrarErros) { $("#p-nome").value = "Mo"; $("#p-sku").value = "PER-002"; validar(); }
    form.addEventListener("submit", e => {
      e.preventDefault();
      const v = validar();
      if (!v) return;
      if (novo) {
        const id = Math.max(...estado.produtos.map(x => x.id)) + 1;
        estado.produtos.push({ id, nome: v.nome, sku: v.sku, categoriaId: v.categoriaId, quantidade: 0, estoqueMinimo: v.estoqueMinimo, preco: v.preco, dataCadastro: dataISO(estado.hoje), ativo: true });
        if (v.quantidade > 0) registrarMov({ produtoId: id, tipo: "ENTRADA", quantidade: v.quantidade, observacao: "Estoque inicial" });
        toast("Produto cadastrado com sucesso.");
      } else {
        Object.assign(p, { nome: v.nome, sku: v.sku, categoriaId: v.categoriaId, preco: v.preco, estoqueMinimo: v.estoqueMinimo });
        toast("Produto atualizado com sucesso.");
      }
      fecharModal(); aoSalvar();
    });
  }

  function modalExcluir(p, aoExcluir) {
    const n = qtdMovsProduto(p.id);
    abrirModal(`
      <div class="modal pequeno" role="alertdialog" aria-labelledby="t-exc" aria-describedby="d-exc">
        <div class="modal-corpo">
          <div class="icone-perigo">${ic("lixeira")}</div>
          <h2 id="t-exc" style="margin:0 0 8px;font-size:20px">Excluir “${esc(p.nome)}”?</h2>
          <p id="d-exc" style="color:var(--texto-2);margin:0 0 16px;line-height:1.5">${n
            ? `Este produto possui <b>${n} movimentações</b> registradas. Para preservar o histórico, ele será <b>inativado</b> e deixará de aparecer nas listagens, no dashboard e nos alertas.`
            : "Este produto não possui movimentações e será excluído definitivamente."}</p>
          <div class="aviso alerta">${ic("alerta")}<div>Esta ação só pode ser desfeita por um administrador.</div></div>
        </div>
        <div class="modal-rodape"><button class="btn btn-secundario" data-fechar>Cancelar</button><button class="btn btn-perigo" id="confirmar-exc">${ic("lixeira")} Excluir produto</button></div>
      </div>`);
    $("#confirmar-exc").onclick = () => {
      if (n) p.ativo = false; else estado.produtos.splice(estado.produtos.indexOf(p), 1);
      fecharModal(); aoExcluir(); toast(n ? "Produto inativado." : "Produto excluído.");
    };
  }

  /* =============================================================
     TELA 4 — MOVIMENTAÇÃO DE ESTOQUE
     ============================================================= */
  function registrarMov({ produtoId, tipo, quantidade, observacao, data }) {
    const p = produto(produtoId);
    if (tipo === "SAIDA" && quantidade > p.quantidade) throw new Error("Estoque insuficiente");
    p.quantidade += tipo === "ENTRADA" ? quantidade : -quantidade;
    const id = Math.max(0, ...estado.movimentacoes.map(m => m.id)) + 1;
    const d = data || estado.hoje;
    estado.movimentacoes.push({ id, produtoId, tipo, quantidade, data: `${dataISO(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`, usuarioId: estado.usuarioLogado.id, observacao: observacao || "" });
  }

  function telaMovimentacoes(params) {
    if (params.get("tipo")) estado.tipoMov = params.get("tipo");
    const pre = +params.get("produto") || estado.produtoPendente || "";
    estado.produtoPendente = null;
    const html = cabecalho("Movimentações", "Registre entradas e saídas. O saldo do produto é atualizado automaticamente.") + `
      <div class="grade-mov">
        <form class="cartao" id="form-mov" novalidate>
          <div class="cartao-cab"><div><h2>Nova movimentação</h2><p>Campos com * são obrigatórios</p></div></div>
          <div class="cartao-corpo pilha">
            <div class="alternador" role="radiogroup" aria-label="Tipo de movimentação">
              <button type="button" role="radio" class="entrada" data-tipo="ENTRADA">${ic("entrada")} Entrada</button>
              <button type="button" role="radio" class="saida" data-tipo="SAIDA">${ic("saida")} Saída</button>
            </div>
            <div class="campo"><label for="m-prod">Produto *</label><select class="selecao entrada" id="m-prod"><option value="">Selecione o produto...</option>${ativos().map(p => `<option value="${p.id}" ${p.id === pre ? "selected" : ""}>${p.sku} — ${esc(p.nome)}</option>`).join("")}</select></div>
            <div class="grade-form">
              <div class="campo"><label for="m-qtd">Quantidade *</label><input class="entrada" id="m-qtd" type="number" min="1" step="1" placeholder="0" value="${params.get("qtd") || ""}"></div>
              <div class="campo"><label for="m-data">Data *</label>${campoData("m-data", dataISO(estado.hoje), "Data")}</div>
            </div>
            <div class="campo"><label for="m-obs">Observação</label><input class="entrada" id="m-obs" maxlength="255" placeholder="Ex.: Nota fiscal 4521, pedido de cliente..."></div>
            <div id="m-resumo"></div>
            <button class="btn btn-primario btn-bloco" type="submit" id="m-enviar">${ic("ok")} Registrar movimentação</button>
          </div>
        </form>
        <div class="cartao">
          <div class="cartao-cab"><div><h2>Histórico de movimentações</h2><p>Todas as entradas e saídas registradas</p></div></div>
          <div class="barra-ferramentas">
            <label class="sr-only" for="h-tipo">Tipo</label><select class="selecao" id="h-tipo"><option value="">Entradas e saídas</option><option value="ENTRADA">Somente entradas</option><option value="SAIDA">Somente saídas</option></select>
            <label class="sr-only" for="h-prod">Produto</label><select class="selecao" id="h-prod"><option value="">Todos os produtos</option>${ativos().map(p => `<option value="${p.id}">${esc(p.nome)}</option>`).join("")}</select>
            <label class="sr-only" for="h-per">Período</label><select class="selecao" id="h-per"><option value="30">Últimos 30 dias</option><option value="90">Últimos 90 dias</option><option value="">Todo o período</option></select>
          </div>
          <div class="tabela-wrap"><table class="tabela"><thead><tr><th>Data</th><th>Produto</th><th>Tipo</th><th class="num">Qtd.</th><th>Usuário</th><th>Observação</th></tr></thead><tbody id="tb-hist"></tbody></table></div>
          <div class="paginacao"><span id="h-info"></span><div id="h-pag"></div></div>
        </div>
      </div>`;
    $("#raiz").innerHTML = layout("movimentacoes", html);
    ligarLayout();

    const atualizarTipo = () => $$(".alternador button").forEach(b => { const a = b.dataset.tipo === estado.tipoMov; b.classList.toggle("ativo", a); b.setAttribute("aria-checked", a); });
    const resumo = () => {
      const p = produto(+$("#m-prod").value), q = parseInt($("#m-qtd").value, 10);
      const box = $("#m-resumo");
      $("#m-enviar").disabled = false;
      if (!p) { box.innerHTML = `<div class="aviso info">${ic("caixa")}<div>Selecione um produto para ver o saldo atual e o saldo após a movimentação.</div></div>`; return; }
      const depois = isNaN(q) ? p.quantidade : p.quantidade + (estado.tipoMov === "ENTRADA" ? q : -q);
      let aviso = "";
      if (estado.tipoMov === "SAIDA" && depois < 0) {
        aviso = `<div class="aviso critico" role="alert">${ic("xcirculo")}<div><b>Estoque insuficiente.</b> Saldo disponível: ${p.quantidade} un. A saída não pode deixar o estoque negativo.</div></div>`;
        $("#m-enviar").disabled = true;
      } else if (depois <= p.estoqueMinimo) {
        aviso = `<div class="aviso alerta">${ic("alerta")}<div>Após esta movimentação o produto ficará <b>no estoque mínimo ou abaixo dele</b> (mín. ${p.estoqueMinimo} un.) e um alerta de reposição será gerado.</div></div>`;
      } else if (estado.tipoMov === "ENTRADA" && p.quantidade <= p.estoqueMinimo) {
        aviso = `<div class="aviso ok">${ic("ok")}<div>Esta entrada normaliza o estoque e <b>resolve o alerta de reposição</b> do produto.</div></div>`;
      }
      box.innerHTML = `<div class="pilha" style="gap:12px">
        <div class="resumo-saldo"><div><span>Saldo atual</span><b>${p.quantidade}</b> un.</div>${ic("seta")}<div><span>Saldo após</span><b style="color:${depois < 0 ? "var(--critico)" : "inherit"}">${depois}</b> un.</div></div>${aviso}</div>`;
    };
    $$(".alternador button").forEach(b => b.onclick = () => { estado.tipoMov = b.dataset.tipo; atualizarTipo(); resumo(); });
    ["#m-prod", "#m-qtd"].forEach(s => $(s).addEventListener("input", resumo));
    $("#m-prod").addEventListener("change", resumo);

    const desenharHist = () => {
      const t = $("#h-tipo").value, pid = +$("#h-prod").value, dias = +$("#h-per").value;
      const limite = new Date(estado.hoje); limite.setDate(limite.getDate() - dias);
      const lista = movOrdenadas().filter(m => (!t || m.tipo === t) && (!pid || m.produtoId === pid) && (!dias || new Date(m.data) >= limite));
      $("#tb-hist").innerHTML = lista.slice(0, 10).map(m => linhaMov(m, true)).join("") || `<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--texto-2)">Nenhuma movimentação no período.</td></tr>`;
      $("#h-info").textContent = lista.length ? `Mostrando 1–${Math.min(10, lista.length)} de ${lista.length} movimentações` : "Nenhum resultado";
      $("#h-pag").innerHTML = botoesPaginas(lista.length, 10);
    };
    ["#h-tipo", "#h-prod", "#h-per"].forEach(s => $(s).addEventListener("change", desenharHist));

    $("#form-mov").addEventListener("submit", e => {
      e.preventDefault();
      const pid = +$("#m-prod").value, q = parseInt($("#m-qtd").value, 10);
      $$("#form-mov .erro").forEach(x => x.remove());
      const erros = [];
      if (!pid) erros.push(["#m-prod", "Selecione um produto."]);
      if (isNaN(q) || q < 1) erros.push(["#m-qtd", "Informe uma quantidade inteira maior que zero."]);
      const dataMov = brParaISO($("#m-data").value);
      if (!dataMov) erros.push(["#m-data", "Informe uma data válida (dd/mm/aaaa)."]);
      else if (dataMov > dataISO(estado.hoje)) erros.push(["#m-data", "A data não pode ser futura."]);
      erros.forEach(([s, msg]) => $(s).closest(".campo").insertAdjacentHTML("beforeend", `<span class="erro">${ic("alerta")}${msg}</span>`));
      if (erros.length) return;
      try {
        const [a, mth, d] = dataMov.split("-").map(Number);
        registrarMov({ produtoId: pid, tipo: estado.tipoMov, quantidade: q, observacao: $("#m-obs").value, data: new Date(a, mth - 1, d, estado.hoje.getHours(), estado.hoje.getMinutes()) });
        toast(`${estado.tipoMov === "ENTRADA" ? "Entrada" : "Saída"} de ${q} un. registrada.`);
        $("#m-qtd").value = ""; $("#m-obs").value = "";
        resumo(); desenharHist();
      } catch (err) { resumo(); }
    });
    atualizarTipo(); resumo(); desenharHist();
  }

  /* =============================================================
     TELA 5 — RELATÓRIOS
     ============================================================= */
  const RELATORIOS = {
    posicao: { titulo: "Posição de estoque", desc: "Saldo, valor e situação de todos os produtos", icone: "caixa" },
    movimentacoes: { titulo: "Movimentações por período", desc: "Entradas e saídas em um intervalo de datas", icone: "setas" },
    abaixo: { titulo: "Reposição de estoque", desc: "Produtos no mínimo ou abaixo, com sugestão de compra", icone: "alerta" },
    categoria: { titulo: "Valor por categoria", desc: "Participação de cada categoria no valor total", icone: "grafico" },
  };
  function telaRelatorios(params) {
    if (params.get("tipo") && RELATORIOS[params.get("tipo")]) estado.relatorio = params.get("tipo");
    const html = cabecalho("Relatórios", "Gere relatórios gerenciais e exporte em PDF ou Excel.",
      `<button class="btn btn-secundario" id="r-imprimir">${ic("impressora")} Imprimir</button><button class="btn btn-secundario" id="r-excel">${ic("download")} Excel</button><button class="btn btn-primario" id="r-pdf">${ic("download")} Exportar PDF</button>`) + `
      <div class="tipos-relatorio" role="tablist">${Object.entries(RELATORIOS).map(([k, r]) => `
        <button class="tipo-rel" role="tab" data-rel="${k}"><div class="kpi-icone ${k === "abaixo" ? "critico" : ""}">${ic(r.icone)}</div><div><b>${r.titulo}</b><span>${r.desc}</span></div></button>`).join("")}
      </div>
      <div class="cartao" id="rel-area"></div>`;
    $("#raiz").innerHTML = layout("relatorios", html);
    ligarLayout();
    $$("[data-rel]").forEach(b => b.onclick = () => { estado.relatorio = b.dataset.rel; desenharRel(); });
    $("#r-pdf").onclick = () => toast("Relatório exportado em PDF.");
    $("#r-excel").onclick = () => toast("Relatório exportado para Excel (.xlsx).");
    $("#r-imprimir").onclick = () => window.print();
    desenharRel();
  }
  function desenharRel(filtros = {}) {
    $$("[data-rel]").forEach(b => { const a = b.dataset.rel === estado.relatorio; b.classList.toggle("ativo", a); b.setAttribute("aria-selected", a); });
    const area = $("#rel-area"), r = RELATORIOS[estado.relatorio];
    const cab = (extra = "") => `<div class="cartao-cab"><div><h2>${r.titulo}</h2><p>Gerado em ${dataHoraBR(estado.hoje)} por ${esc(estado.usuarioLogado.nome)}</p></div><div style="display:flex;gap:10px">${extra}</div></div>`;
    const resumo = itens => `<div class="resumo-rel">${itens.map(([t, v]) => `<div><span>${t}</span><b>${v}</b></div>`).join("")}</div>`;
    const selCat = `<label class="sr-only" for="r-cat">Categoria</label><select class="selecao" id="r-cat" style="width:auto"><option value="">Todas as categorias</option>${estado.categorias.map(c => `<option value="${c.id}" ${+filtros.cat === c.id ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}</select>`;
    const k = indicadores();

    if (estado.relatorio === "posicao") {
      const lista = ativos().filter(p => !filtros.cat || p.categoriaId === +filtros.cat);
      const tot = lista.reduce((s, p) => s + p.quantidade * p.preco, 0);
      area.innerHTML = cab(selCat) + resumo([["Produtos", lista.length], ["Itens em estoque", numero(lista.reduce((s, p) => s + p.quantidade, 0))], ["Valor total", moeda(tot)], ["Precisam de reposição", lista.filter(p => p.quantidade <= p.estoqueMinimo).length]]) + `
        <div class="tabela-wrap"><table class="tabela"><thead><tr><th>SKU</th><th>Produto</th><th>Categoria</th><th class="num">Qtd.</th><th class="num">Mín.</th><th class="num">Preço unit.</th><th class="num">Valor em estoque</th><th>Situação</th></tr></thead><tbody>
        ${lista.map(p => `<tr><td class="sub" style="font-size:13px">${p.sku}</td><td class="produto-nome">${esc(p.nome)}</td><td>${esc(categoria(p.categoriaId))}</td><td class="num">${p.quantidade}</td><td class="num">${p.estoqueMinimo}</td><td class="num">${moeda(p.preco)}</td><td class="num"><b>${moeda(p.quantidade * p.preco)}</b></td><td>${seloSituacao(p)}</td></tr>`).join("")}
        </tbody><tfoot><tr><td colspan="3">Total</td><td class="num">${numero(lista.reduce((s, p) => s + p.quantidade, 0))}</td><td></td><td></td><td class="num">${moeda(tot)}</td><td></td></tr></tfoot></table></div>`;
    } else if (estado.relatorio === "movimentacoes") {
      const ini = filtros.ini || "2026-11-01", fim = filtros.fim || dataISO(estado.hoje);
      const lista = movOrdenadas().filter(m => m.data.slice(0, 10) >= ini && m.data.slice(0, 10) <= fim);
      const e = lista.filter(m => m.tipo === "ENTRADA").reduce((s, m) => s + m.quantidade, 0), s = lista.filter(m => m.tipo === "SAIDA").reduce((t, m) => t + m.quantidade, 0);
      area.innerHTML = cab(`<div style="width:160px">${campoData("r-ini", ini, "Data inicial")}</div><span style="align-self:center;color:var(--texto-2)">até</span><div style="width:160px">${campoData("r-fim", fim, "Data final")}</div>`) +
        resumo([["Movimentações", lista.length], ["Unidades de entrada", "+" + numero(e)], ["Unidades de saída", "−" + numero(s)], ["Saldo do período", (e - s >= 0 ? "+" : "−") + numero(Math.abs(e - s))]]) + `
        <div class="tabela-wrap"><table class="tabela"><thead><tr><th>Data</th><th>Produto</th><th>Tipo</th><th class="num">Qtd.</th><th>Usuário</th><th>Observação</th></tr></thead><tbody>${lista.slice(0, 12).map(m => linhaMov(m, true)).join("")}</tbody></table></div>
        <div class="paginacao"><span>${lista.length ? `Mostrando 1–${Math.min(12, lista.length)} de ${lista.length} movimentações` : "Nenhuma movimentação no período"}</span>${botoesPaginas(lista.length, 12)}</div>`;
      ["#r-ini", "#r-fim"].forEach(x => $(x).onchange = () => {
        const i = brParaISO($("#r-ini").value), f = brParaISO($("#r-fim").value);
        if (i && f && i <= f) desenharRel({ ini: i, fim: f }); else toast("Informe um período válido (dd/mm/aaaa).");
      });
      return;
    } else if (estado.relatorio === "abaixo") {
      const lista = abaixoMinimo();
      const custo = lista.reduce((s, p) => s + sugestaoCompra(p) * p.preco, 0);
      area.innerHTML = cab() + resumo([["Produtos para repor", lista.length], ["Sem estoque", lista.filter(p => p.quantidade === 0).length], ["Unidades sugeridas", numero(lista.reduce((s, p) => s + sugestaoCompra(p), 0))], ["Investimento estimado*", moeda(custo)]]) + `
        <div class="tabela-wrap"><table class="tabela"><thead><tr><th>SKU</th><th>Produto</th><th>Categoria</th><th class="num">Qtd. atual</th><th class="num">Estoque mín.</th><th class="num">Sugestão de compra</th><th class="num">Valor estimado*</th><th>Situação</th></tr></thead><tbody>
        ${lista.map(p => `<tr><td class="sub" style="font-size:13px">${p.sku}</td><td class="produto-nome">${esc(p.nome)}</td><td>${esc(categoria(p.categoriaId))}</td><td class="num qtd-baixa">${p.quantidade}</td><td class="num">${p.estoqueMinimo}</td><td class="num"><b>${sugestaoCompra(p)} un.</b></td><td class="num">${moeda(sugestaoCompra(p) * p.preco)}</td><td>${seloSituacao(p)}</td></tr>`).join("")}
        </tbody></table></div>
        <div class="paginacao"><span>* Sugestão de compra = 2 × estoque mínimo − quantidade atual. Valor estimado pelo preço de venda cadastrado.</span></div>`;
    } else {
      const dados = valorPorCategoria(), total = dados.reduce((s, d) => s + d.valor, 0);
      area.innerHTML = cab() + resumo([["Categorias", dados.length], ["Valor total", moeda(total)], ["Maior categoria", dados[0].nome], ["Participação da maior", (dados[0].valor / total * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%"]]) + `
        <div class="tabela-wrap"><table class="tabela"><thead><tr><th>Categoria</th><th class="num">Produtos</th><th class="num">Itens</th><th class="num">Valor em estoque</th><th class="num">% do total</th><th style="width:30%">Participação</th></tr></thead><tbody>
        ${dados.map(d => `<tr><td class="produto-nome">${esc(d.nome)}</td><td class="num">${d.produtos}</td><td class="num">${numero(d.itens)}</td><td class="num"><b>${moeda(d.valor)}</b></td><td class="num">${(d.valor / total * 100).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</td><td><div style="height:10px;background:#ebe6f2;border-radius:4px"><div style="height:100%;width:${d.valor / dados[0].valor * 100}%;background:var(--serie-1);border-radius:0 4px 4px 0"></div></div></td></tr>`).join("")}
        </tbody><tfoot><tr><td>Total</td><td class="num">${k.totalProdutos}</td><td class="num">${numero(k.totalItens)}</td><td class="num">${moeda(total)}</td><td class="num">100,0%</td><td></td></tr></tfoot></table></div>`;
    }
    $("#r-cat")?.addEventListener("change", e => desenharRel({ cat: e.target.value }));
  }

  /* =============================================================
     TELA 6 — CONFIGURAÇÕES
     ============================================================= */
  const ABAS_CONFIG = [
    { id: "geral", rotulo: "Dados da empresa", icone: "predio" },
    { id: "categorias", rotulo: "Categorias", icone: "tag" },
    { id: "estoque", rotulo: "Estoque e alertas", icone: "sino" },
    { id: "usuarios", rotulo: "Usuários e perfis", icone: "usuarios" },
    { id: "integracoes", rotulo: "Integrações (IA e N8N)", icone: "plug" },
  ];
  function telaConfiguracoes(params) {
    if (params.get("aba")) estado.configAba = params.get("aba");
    const html = cabecalho("Configurações", "Preferências da empresa, regras de estoque, usuários e integrações.") + `
      <div class="grade-config">
        <nav class="cartao subnav" aria-label="Seções de configuração">${ABAS_CONFIG.map(a => `<button data-aba="${a.id}">${ic(a.icone)}${a.rotulo}</button>`).join("")}</nav>
        <div id="cfg-area"></div>
      </div>`;
    $("#raiz").innerHTML = layout("configuracoes", html);
    ligarLayout();
    $$("[data-aba]").forEach(b => b.onclick = () => { estado.configAba = b.dataset.aba; desenharConfig(); });
    desenharConfig();
  }
  const chave = (id, ligado, rotulo) => `<label class="chave"><input type="checkbox" id="${id}" ${ligado ? "checked" : ""} aria-label="${rotulo}"><span></span></label>`;
  function desenharConfig() {
    $$("[data-aba]").forEach(b => { b.classList.toggle("ativo", b.dataset.aba === estado.configAba); b.toggleAttribute("aria-current", b.dataset.aba === estado.configAba); });
    const area = $("#cfg-area");
    const salvar = `<div style="display:flex;justify-content:flex-end;gap:12px;margin-top:20px"><button class="btn btn-secundario">Descartar</button><button class="btn btn-primario" data-salvar>${ic("ok")} Salvar alterações</button></div>`;
    if (estado.configAba === "geral") {
      area.innerHTML = `
        <div class="cartao secao-config"><div class="cartao-cab"><div><h2>Dados da empresa</h2><p>Aparecem no cabeçalho dos relatórios exportados</p></div></div>
          <div class="cartao-corpo grade-form">
            <div class="campo inteiro"><label for="c-razao">Razão social</label><input class="entrada" id="c-razao" value="Santana Suprimentos Ltda."></div>
            <div class="campo"><label for="c-cnpj">CNPJ</label><input class="entrada" id="c-cnpj" value="12.345.678/0001-90"></div>
            <div class="campo"><label for="c-tel">Telefone</label><input class="entrada" id="c-tel" value="(11) 4000-1234"></div>
            <div class="campo"><label for="c-email">E-mail de contato</label><input class="entrada" id="c-email" value="contato@santanasuprimentos.com.br"></div>
            <div class="campo"><label for="c-cidade">Cidade / UF</label><input class="entrada" id="c-cidade" value="São Paulo / SP"></div>
          </div></div>
        <div class="cartao secao-config"><div class="cartao-cab"><div><h2>Preferências regionais</h2><p>Formato de números, moeda e datas</p></div></div>
          <div class="cartao-corpo grade-form">
            <div class="campo"><label for="c-moeda">Moeda</label><select class="selecao entrada" id="c-moeda"><option>Real brasileiro (R$)</option></select></div>
            <div class="campo"><label for="c-fuso">Fuso horário</label><select class="selecao entrada" id="c-fuso"><option>América/São Paulo (UTC−3)</option></select></div>
            <div class="campo"><label for="c-data">Formato de data</label><select class="selecao entrada" id="c-data"><option>DD/MM/AAAA</option></select></div>
            <div class="campo"><label for="c-idioma">Idioma</label><select class="selecao entrada" id="c-idioma"><option>Português (Brasil)</option></select></div>
          </div></div>${salvar}`;
    } else if (estado.configAba === "categorias") {
      area.innerHTML = `
        <div class="cartao secao-config"><div class="cartao-cab"><div><h2>Categorias de produtos</h2><p>${estado.categorias.length} categorias cadastradas</p></div><button class="btn btn-primario" id="nova-cat">${ic("mais")} Nova categoria</button></div>
          <div class="tabela-wrap"><table class="tabela"><thead><tr><th>Categoria</th><th class="num">Produtos ativos</th><th class="num">Itens em estoque</th><th class="num">Ações</th></tr></thead><tbody>
          ${estado.categorias.map(c => { const ps = ativos().filter(p => p.categoriaId === c.id); return `<tr><td class="produto-nome">${esc(c.nome)}</td><td class="num">${ps.length}</td><td class="num">${numero(ps.reduce((s, p) => s + p.quantidade, 0))}</td><td class="num"><button class="btn-acao" aria-label="Editar ${esc(c.nome)}">${ic("lapis")}</button><button class="btn-acao perigo" aria-label="Excluir ${esc(c.nome)}" title="${ps.length ? "Categoria com produtos não pode ser excluída" : "Excluir"}" ${ps.length ? "disabled style=\"opacity:.35;cursor:not-allowed\"" : ""}>${ic("lixeira")}</button></td></tr>`; }).join("")}
          </tbody></table></div>
          <div class="paginacao"><span>Uma categoria só pode ser excluída quando não possui produtos vinculados.</span></div></div>`;
      $("#nova-cat").onclick = () => {
        abrirModal(`<form class="modal pequeno" id="form-cat" novalidate><div class="modal-cab"><h2>Nova categoria</h2><button type="button" class="btn-acao" data-fechar aria-label="Fechar">${ic("x")}</button></div>
          <div class="modal-corpo pilha"><div class="campo"><label for="cat-nome">Nome *</label><input class="entrada" id="cat-nome" maxlength="60" placeholder="Ex.: Impressoras"></div>
          <div class="campo"><label for="cat-desc">Descrição</label><input class="entrada" id="cat-desc" maxlength="255"></div></div>
          <div class="modal-rodape"><button type="button" class="btn btn-secundario" data-fechar>Cancelar</button><button class="btn btn-primario">${ic("ok")} Salvar</button></div></form>`);
        $("#form-cat").addEventListener("submit", e => {
          e.preventDefault();
          const nome = $("#cat-nome").value.trim();
          $$("#form-cat .erro").forEach(x => x.remove());
          const erro = nome.length < 3 ? "Informe o nome (mínimo 3 caracteres)." : estado.categorias.some(c => c.nome.toLowerCase() === nome.toLowerCase()) ? "Já existe uma categoria com este nome." : "";
          if (erro) { $("#cat-nome").closest(".campo").insertAdjacentHTML("beforeend", `<span class="erro">${ic("alerta")}${erro}</span>`); return; }
          estado.categorias.push({ id: Math.max(...estado.categorias.map(c => c.id)) + 1, nome });
          fecharModal(); desenharConfig(); toast("Categoria cadastrada.");
        });
      };
    } else if (estado.configAba === "estoque") {
      area.innerHTML = `
        <div class="cartao secao-config"><div class="cartao-cab"><div><h2>Regras de estoque</h2><p>Valores padrão aplicados a novos produtos</p></div></div>
          <div class="cartao-corpo grade-form">
            <div class="campo"><label for="c-min">Estoque mínimo padrão</label><input class="entrada" id="c-min" type="number" value="10"><span class="ajuda">Sugerido ao cadastrar um novo produto.</span></div>
            <div class="campo"><label for="c-mult">Multiplicador da sugestão de compra</label><input class="entrada" id="c-mult" type="number" value="2"><span class="ajuda">Sugestão = multiplicador × mínimo − quantidade atual.</span></div>
          </div></div>
        <div class="cartao secao-config"><div class="cartao-cab"><div><h2>Alertas de reposição</h2><p>Quando e como a equipe é avisada</p></div></div>
          <div class="cartao-corpo">
            <div class="linha-config"><div><b>Alerta no estoque mínimo</b><span>Gera alerta quando a quantidade fica igual ou abaixo do estoque mínimo (regra obrigatória).</span></div>${chave("a1", true, "Alerta no estoque mínimo").replace("<input", "<input disabled")}</div>
            <div class="linha-config"><div><b>Notificação por e-mail</b><span>Enviar e-mail aos gestores a cada novo alerta (via N8N).</span></div>${chave("a2", true, "Notificação por e-mail")}</div>
            <div class="linha-config"><div><b>Notificação por WhatsApp</b><span>Enviar mensagem ao responsável de compras (via N8N).</span></div>${chave("a3", false, "Notificação por WhatsApp")}</div>
            <div class="linha-config"><div><b>Resumo diário</b><span>Relatório de alertas abertos todos os dias às 08:00.</span></div>${chave("a4", true, "Resumo diário")}</div>
            <div class="linha-config"><div><b>Bloquear saída sem saldo</b><span>Impede saídas maiores que o saldo disponível (regra obrigatória).</span></div>${chave("a5", true, "Bloquear saída sem saldo").replace("<input", "<input disabled")}</div>
          </div></div>
        <div class="cartao secao-config"><div class="cartao-cab"><div><h2>Destinatários dos alertas</h2></div></div>
          <div class="cartao-corpo grade-form">
            <div class="campo inteiro"><label for="c-dest">E-mails (separados por vírgula)</label><input class="entrada" id="c-dest" value="carlos.lima@smartstock.com, compras@santanasuprimentos.com.br"></div>
          </div></div>${salvar}`;
    } else if (estado.configAba === "usuarios") {
      const perms = [["Visualizar dashboard e alertas", 1, 1, 1], ["Consultar produtos", 1, 1, 1], ["Cadastrar, editar e excluir produtos e categorias", 1, 1, 0], ["Registrar movimentações", 1, 1, 1], ["Gerar e exportar relatórios", 1, 1, 0], ["Gerenciar usuários e configurações", 1, 0, 0], ["Usar o assistente de IA (Dia 9)", 1, 1, 1]];
      const marca = v => v ? `<span class="selo ok" style="padding:3px 7px">${ic("ok")}Sim</span>` : `<span class="selo neutro" style="padding:3px 7px">${ic("x")}Não</span>`;
      area.innerHTML = `
        <div class="cartao secao-config"><div class="cartao-cab"><div><h2>Usuários</h2><p>${estado.usuarios.length} usuários ativos</p></div><button class="btn btn-primario">${ic("mais")} Convidar usuário</button></div>
          <div class="tabela-wrap"><table class="tabela"><thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Status</th><th class="num">Ações</th></tr></thead><tbody>
          ${estado.usuarios.map(u => `<tr><td><div style="display:flex;gap:10px;align-items:center"><div class="avatar" style="width:32px;height:32px;font-size:12px">${u.nome.split(" ").map(s => s[0]).join("")}</div><b>${esc(u.nome)}</b></div></td><td>${esc(u.email)}</td><td><span class="selo info">${PERFIL[u.perfil]}</span></td><td><span class="selo ok">${ic("ok")}Ativo</span></td><td class="num"><button class="btn-acao" aria-label="Editar ${esc(u.nome)}">${ic("lapis")}</button></td></tr>`).join("")}
          </tbody></table></div></div>
        <div class="cartao secao-config"><div class="cartao-cab"><div><h2>Permissões por perfil</h2><p>Controle de acesso baseado em perfis (RBAC)</p></div></div>
          <div class="tabela-wrap"><table class="tabela"><thead><tr><th>Permissão</th><th>Administrador</th><th>Gestor de estoque</th><th>Operador</th></tr></thead><tbody>
          ${perms.map(([n, a, g, o]) => `<tr><td>${n}</td><td>${marca(a)}</td><td>${marca(g)}</td><td>${marca(o)}</td></tr>`).join("")}
          </tbody></table></div></div>`;
    } else {
      area.innerHTML = `
        <div class="cartao secao-config"><div class="cartao-cab"><div><h2>Integrações</h2><p>Conexões previstas para o Dia 9 do projeto</p></div><span class="selo alerta">${ic("calendario")}Dia 9</span></div>
          <div class="cartao-corpo">
            <div class="integracao"><div class="logo-int" style="background:#f4eefc;color:#6b21a8">${ic("ia")}</div><div class="txt"><b>Agente de IA</b><span>Responde perguntas sobre o estoque e sugere compras, consultando a API do SmartStock.</span></div><span class="selo neutro">Não configurado</span><button class="btn btn-secundario">Configurar</button></div>
            <div class="integracao"><div class="logo-int" style="background:#ffe8e1;color:#c2410c">n8n</div><div class="txt"><b>N8N — Automação de fluxos</b><span>Recebe eventos (webhooks) de alerta e envia e-mail/WhatsApp; agenda relatórios diários.</span></div><span class="selo neutro">Não configurado</span><button class="btn btn-secundario">Configurar</button></div>
          </div></div>
        <div class="cartao secao-config"><div class="cartao-cab"><div><h2>Webhook de eventos</h2><p>O SmartStock envia um POST para esta URL quando um evento acontece</p></div></div>
          <div class="cartao-corpo grade-form">
            <div class="campo inteiro"><label for="c-hook">URL do webhook (N8N)</label><input class="entrada" id="c-hook" placeholder="https://seu-n8n.com/webhook/smartstock-alertas"></div>
            <div class="campo inteiro"><label>Eventos enviados</label>
              <div style="display:flex;gap:8px;flex-wrap:wrap"><span class="selo info">alerta.criado</span><span class="selo info">alerta.resolvido</span><span class="selo info">movimentacao.registrada</span><span class="selo info">produto.criado</span></div></div>
            <div class="campo inteiro"><label for="c-token">Chave de API (agente de IA e N8N)</label><input class="entrada" id="c-token" value="sk_live_••••••••••••••••" disabled><span class="ajuda">Gerada pelo sistema; usada pelo agente de IA e pelo N8N para chamar a API.</span></div>
          </div></div>${salvar}`;
    }
    $("[data-salvar]", area)?.addEventListener("click", () => toast("Configurações salvas."));
  }

  /* ---------- Roteador ---------- */
  const ROTAS = { login: telaLogin, dashboard: telaDashboard, produtos: telaProdutos, movimentacoes: telaMovimentacoes, relatorios: telaRelatorios, configuracoes: telaConfiguracoes };
  function rotear() {
    fecharModal();
    const [rota, query] = location.hash.slice(1).split("?");
    const params = new URLSearchParams(query || "");
    const tela = ROTAS[rota] || telaLogin;
    tela(params);
    document.title = `SmartStock — ${({ login: "Login", dashboard: "Dashboard", produtos: "Produtos", movimentacoes: "Movimentações", relatorios: "Relatórios", configuracoes: "Configurações" })[rota] || "Login"}`;
    if (params.get("ia") === "1") {
      $("#painel-ia")?.classList.add("aberto");
      $("#painel-ia")?.perguntar("Quais produtos preciso repor?");
    }
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", rotear);
  rotear();
})();
