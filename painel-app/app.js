(() => {
"use strict";
const URL_DB = "https://mjsncncovhlydlzbyqby.supabase.co";
const CHAVE_PUBLICA = "sb_publishable_x5YAeluiJloJYx_lDR9DJQ_-Kqx15EV"; // pública de propósito: o banco só mostra o que as regras (RLS) deixam
const CURTO = "https://pingpromo.luizluan49.workers.dev/o";
const DEMO = new URLSearchParams(location.search).has("demo");
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const brl = n => n == null || n === "" ? "" : Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const hora = s => new Date(s).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const diaTxt = s => { const d = new Date(s), h = new Date(); const ontem = new Date(Date.now() - 864e5);
  const mesmo = (a, b) => a.toDateString() === b.toDateString();
  return mesmo(d, h) ? "Hoje" : mesmo(d, ontem) ? "Ontem" : d.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" }); };
const REDES = { d: "Discord", t: "Telegram", w: "WhatsApp" };

let sb = null, perfil = null, ofertas = [], log = [], equipe = [], aba = "resumo", timer = null, cmds = [], cfg = {}, pulso = null, espera = null;
let mostrar = 15, paginaOf = 0;
const POR_PAGINA = 20;
const filtro = { busca: "", status: "", loja: "", pessoa: "", periodo: "7" };
const admin = () => perfil && perfil.papel === "admin";

function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); setTimeout(() => t.classList.remove("on"), 3000); }
const nomeDe = id => { const p = equipe.find(x => x.pessoa_id === id); return p ? (p.nome || p.email) : id === "dono" ? "Dono" : (id || "Dono"); };
const cliquesDe = o => (o.links_curtos || []).reduce((a, l) => a + (l.cliques || 0), 0);
const pessoasDe = o => [...new Set((o.links_curtos || []).map(l => l.pessoa || "dono"))];
const redesDe = o => { const c = {}; (o.mensagens || []).forEach(m => { c[m.plataforma] = (c[m.plataforma] || 0) + 1; }); return c; };

/* ---------- dados de demonstração ---------- */
function demo() {
  const lojas = ["Shopee", "AliExpress", "KaBuM", "Mercado Livre", "Terabyte"];
  const nomes = ["Fonte XPG 850W 80 Plus Gold", "Cadeira Gamer TGT Heron", "Ryzen 7 5800X3D", "Fones Bluetooth Lenovo XT53", "Xiaomi Poco F9 Ultra 512GB", "SSD NVMe 1TB Kingston", "Monitor 27 144Hz", "Mouse Logitech G203", "Teclado Mecânico Redragon", "Kit RAM 32GB DDR4"];
  ofertas = nomes.map((n, i) => ({ id: "d" + i, nome: n, loja: lojas[i % 5], preco: 100 + i * 83.9, preco_antigo: 200 + i * 120, desconto: 20 + i * 4, categoria: "Hardware",
    status: i === 2 ? "esgotada" : i === 6 ? "esgotada" : "ativa", motivo: i === 6 ? "golpe" : null, editada: true, imagem: null,
    criado_em: new Date(Date.now() - i * 2.7e6 - (i > 5 ? 864e5 : 0)).toISOString(),
    mensagens: [{ plataforma: "d" }, { plataforma: "d" }, { plataforma: "t" }, { plataforma: "t" }],
    links_curtos: [{ slug: "demo" + i, pessoa: i % 3 ? "dono" : "6936", cliques: (i * 7) % 23 + 1, loja: lojas[i % 5] }] }));
  cfg = { heartbeat_em: new Date().toISOString(), grupos: { padrao: { por_hora: 4, inicio: 8, fim: 23 }, bloqueadas: ["cassino"], nichos: { tech: "Tecnologia", casa: "Casa", moda: "Moda" },
    telegram: [{ id: "1", titulo: "PingPromo Ofertas", nichos: ["tech"], freq: 6, inicio: null, fim: null, pausado: false }],
    discord: [{ servidor: "9", nome: "PingPromo", pausado: false, canais: [{ canal: "5", nome: "ofertas", nichos: ["tech", "casa"], freq: 0, inicio: 9, fim: 22, pausado: false }] }] } };
  log = []; for (let i = 0; i < 160; i++) { const o = ofertas[i % 10]; log.push({ slug: "demo", oferta_id: o.id, loja: o.loja, pessoa: "dono", em: new Date(Date.now() - Math.random() * 9 * 864e5).toISOString() }); }
  equipe = [{ user_id: "1", nome: "Anthony", email: "voce@exemplo.com", papel: "admin", pessoa_id: "dono", ativo: true }, { user_id: "2", nome: "Pessoa Exemplo", email: "pessoa@exemplo.com", papel: "equipe", pessoa_id: "6936", ativo: false }];
}

/* ---------- login ---------- */
function mostra(id) { document.querySelectorAll(".tela").forEach(t => t.classList.toggle("on", t.id === id)); }
function telaLogin(msg = "") { clearInterval(timer); mostra("login"); $("#er").textContent = msg; }
$("#f").onsubmit = async e => {
  e.preventDefault(); $("#ok").disabled = true; $("#er").textContent = "";
  const { data, error } = await sb.auth.signInWithPassword({ email: $("#em").value.trim(), password: $("#se").value });
  $("#ok").disabled = false;
  if (error) { $("#er").textContent = "E-mail ou senha incorretos."; return; }
  entrar(data.user.id);
};
$("#sai").onclick = async () => { if (sb) await sb.auth.signOut(); perfil = null; if (DEMO) location.href = "./"; else telaLogin(); };
$("#at").onclick = async () => { await carregar(); desenhar(); toast("Atualizado"); };

async function entrar(uid) {
  const { data, error } = await sb.from("perfis").select("*").eq("user_id", uid).maybeSingle();
  if (error || !data) { await sb.auth.signOut(); return telaLogin("Não achei o seu perfil. Fale com o administrador."); }
  if (!data.ativo) { await sb.auth.signOut(); return telaLogin("Sua conta ainda não foi liberada pelo administrador."); }
  perfil = data; await carregar(); abrir();
  timer = setInterval(async () => { if (document.visibilityState === "visible") { await carregar(); desenhar(); } }, 60000);
}
async function carregar() {
  if (DEMO) return;
  const desde = new Date(Date.now() - 30 * 864e5).toISOString();
  const [o, l] = await Promise.all([
    sb.from("ofertas").select("id,link_afiliado,cupom,nome,imagem,preco,preco_antigo,desconto,categoria,loja,status,motivo,editada,criado_em,mensagens,links_curtos(slug,pessoa,cliques,loja)").order("criado_em", { ascending: false }).limit(400),
    sb.from("cliques_log").select("oferta_id,loja,pessoa,em").gte("em", desde).order("em", { ascending: false }).limit(5000)]);
  if (o.error) return toast("Não consegui atualizar: " + o.error.message);
  ofertas = o.data || []; log = l.data || [];
  if (admin()) { const p = await sb.from("perfis").select("*").order("criado_em"); equipe = p.data || [];
    const c = await sb.from("config_bot").select("chave,valor,atualizado_em").in("chave", ["heartbeat", "grupos"]);
    cfg = {}; (c.data || []).forEach(r => { cfg[r.chave] = r.valor; cfg[r.chave + "_em"] = r.atualizado_em; }); }
  await carregaCmds();
}
async function carregaCmds() {
  if (DEMO) return;
  const r = await sb.from("comandos").select("id,tipo,payload,status,resultado,pessoa,criado_em").order("id", { ascending: false }).limit(12);
  cmds = r.data || [];
}

function abrir() {
  mostra("app"); $("#avh").src = perfil.foto || "favicon.png"; $("#nome").textContent = perfil.nome || "PingPromo"; $("#papel").textContent = admin() ? "Administrador" : "Equipe";
  desenhar();
}

/* ---------- abas ---------- */
function desenhar() {
  const abas = [["resumo", "Resumo"], ["postar", "Postar"], ["timeline", "Linha do tempo"], ["ofertas", "Ofertas"], ...(admin() ? [["cupons", "Cupons"], ["grupos", "Grupos"], ["bot", "Bot"], ["equipe", "Equipe"]] : []), ["conta", "Minha conta"]];
  $("#nav").innerHTML = abas.map(([k, n]) => `<button data-k="${k}" class="${aba === k ? "on" : ""}">${n}</button>`).join("");
  $("#nav").querySelectorAll("button").forEach(b => b.onclick = () => { aba = b.dataset.k; desenhar(); window.scrollTo(0, 0); });
  const m = $("#main");
  m.innerHTML = aba === "resumo" ? htmlResumo() : aba === "timeline" ? htmlTimeline() : aba === "ofertas" ? htmlOfertas() : aba === "equipe" ? htmlEquipe() : aba === "conta" ? htmlConta() : aba === "postar" ? htmlPostar() : aba === "cupons" ? htmlCupons() : aba === "grupos" ? htmlGrupos() : aba === "bot" ? htmlBot() : htmlResumo();
  ligar(); contar();
}
let _abaAnt = "";
function contar() {
  const novo = _abaAnt !== aba; _abaAnt = aba;
  document.querySelectorAll("[data-conta]").forEach(e => { const alvo = Number(e.dataset.conta) || 0;
    if (!novo || matchMedia("(prefers-reduced-motion:reduce)").matches) { e.textContent = alvo.toLocaleString("pt-BR"); return; }
    const t0 = performance.now(); const passo = t => { const f = Math.min(1, (t - t0) / 900), v = alvo * (1 - Math.pow(1 - f, 3)); e.textContent = (Number.isInteger(alvo) ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString("pt-BR"); if (f < 1) requestAnimationFrame(passo); }; requestAnimationFrame(passo); });
}

function cliquesPorDia(dias, so) {
  const n = {}; for (let i = dias - 1; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5); n[d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })] = 0; }
  log.filter(c => !so || so(c)).forEach(c => { const k = new Date(c.em).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }); if (k in n) n[k]++; });
  return n;
}
function barras(obj) {
  const e = Object.entries(obj), W = 700, H = 170, pad = 8, max = Math.max(3, ...e.map(x => x[1]));
  const x = i => pad + i * (W - 2 * pad) / Math.max(1, e.length - 1), y = v => H - 22 - v / max * (H - 44);
  const pts = e.map(([k, v], i) => [x(i), y(v)]);
  const linha = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = linha + ` L${pts[pts.length - 1][0]} ${H - 22} L${pts[0][0]} ${H - 22} Z`;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Cliques por dia">
    <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b6f23d" stop-opacity=".45"/><stop offset="1" stop-color="#7c3aed" stop-opacity="0"/></linearGradient>
    <linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#b6f23d"/></linearGradient></defs>
    ${[0, .5, 1].map(f => `<line x1="0" x2="${W}" y1="${H - 22 - f * (H - 44)}" y2="${H - 22 - f * (H - 44)}" stroke="#3a2870" stroke-dasharray="3 5"/>`).join("")}
    <path d="${area}" fill="url(#ga)"/><path d="${linha}" fill="none" stroke="url(#gl)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#12082b" stroke="#b6f23d" stroke-width="2" vector-effect="non-scaling-stroke"><title>${e[i][0]}: ${e[i][1]} cliques</title></circle>`).join("")}
    ${pts.map((p, i) => i % 2 === 0 || e.length < 9 ? `<text x="${p[0]}" y="${H - 5}" fill="#b7a9dc" font-size="11" text-anchor="middle">${e[i][0].slice(0, 5)}</text>` : "").join("")}</svg>`;
}
const CORES = ["#b6f23d", "#7c3aed", "#ffc857", "#38bdf8", "#ff4d5e", "#f472b6"];
function rosca(obj) {
  const e = Object.entries(obj).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 6), tot = e.reduce((a, x) => a + x[1], 0);
  if (!tot) return '<div class="vazio">Sem cliques ainda</div>';
  let ac = 0; const R = 52, C = 2 * Math.PI * R;
  const arcos = e.map(([k, v], i) => { const f = v / tot, d = `<circle r="${R}" cx="66" cy="66" fill="none" stroke="${CORES[i]}" stroke-width="16" stroke-dasharray="${(f * C - 2).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-ac * C).toFixed(1)}" transform="rotate(-90 66 66)"><title>${esc(k)}: ${v}</title></circle>`; ac += f; return d; }).join("");
  return `<div class="rosca"><svg viewBox="0 0 132 132">${arcos}<text x="66" y="64" fill="#f5f1ff" font-size="22" font-weight="800" text-anchor="middle">${tot}</text><text x="66" y="82" fill="#b7a9dc" font-size="10" text-anchor="middle">cliques</text></svg>
  <div class="leg">${e.map(([k, v], i) => `<div><i style="background:${CORES[i]}"></i>${esc(k)} <span class="meta">· ${Math.round(v / tot * 100)}%</span></div>`).join("")}</div></div>`;
}
function hbarras(obj, fmt = esc) {
  const e = Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, 8), max = Math.max(1, ...e.map(x => x[1]));
  return e.map(([k, v]) => `<div class="hbar"><span>${fmt(k)}</span><div><i style="width:${v / max * 100}%"></i></div><span>${v}</span></div>`).join("") || '<div class="vazio">Sem dados ainda</div>';
}

function htmlResumo() {
  const hoje = new Date().toDateString();
  const cHoje = log.filter(c => new Date(c.em).toDateString() === hoje).length;
  const c7 = log.filter(c => Date.now() - new Date(c.em) < 7 * 864e5).length;
  const total = ofertas.reduce((a, o) => a + cliquesDe(o), 0);
  const ativas = ofertas.filter(o => o.status === "ativa").length;
  const golpes = ofertas.filter(o => o.motivo === "golpe").length;
  const posts24 = ofertas.filter(o => Date.now() - new Date(o.criado_em) < 864e5).length;
  const porLoja = {}; ofertas.forEach(o => { porLoja[o.loja || "?"] = (porLoja[o.loja || "?"] || 0) + cliquesDe(o); });
  const porPessoa = {}; ofertas.forEach(o => (o.links_curtos || []).forEach(l => { const p = nomeDe(l.pessoa || "dono"); porPessoa[p] = (porPessoa[p] || 0) + (l.cliques || 0); }));
  const top = [...ofertas].sort((a, b) => cliquesDe(b) - cliquesDe(a)).slice(0, 6);
  const c14 = log.filter(c => Date.now() - new Date(c.em) < 14 * 864e5).length, posts14 = ofertas.filter(o => Date.now() - new Date(o.criado_em) < 14 * 864e5).length, taxa = posts14 ? Math.round(c14 / posts14 * 10) / 10 : 0;
  const semLog = log.length === 0 ? '<p class="meta">O gráfico por dia começa a encher a partir de hoje: o registro de cada clique foi ligado agora.</p>' : "";
  return `<div class="grade g4">
    <div class="card num"><b data-conta="${cHoje}">0</b><span>cliques hoje</span><small>${c7} nos últimos 7 dias</small></div>
    <div class="card num"><b data-conta="${total}">0</b><span>cliques no total</span></div>
    <div class="card num"><b data-conta="${posts24}">0</b><span>ofertas postadas em 24h</span><small>${ativas} ativas agora</small></div>
    <div class="card num"><b data-conta="${golpes}">0</b><span>marcadas como golpe</span></div></div>
    <div class="grade g2" style="margin-top:12px">
    <div class="card hero"><div class="tot"><b data-conta="${c14}">0</b><span>cliques nos últimos 14 dias</span><span>·</span><b data-conta="${posts14}" style="color:var(--texto)">0</b><span>ofertas postadas</span><span>·</span><b data-conta="${taxa}" data-suf="" style="color:var(--amar)">0</b><span>cliques por oferta (média)</span></div>${barras(cliquesPorDia(14))}${semLog}</div>
    <div class="card"><h3>Cliques por loja</h3>${rosca(porLoja)}</div>
    <div class="card"><h3>Ofertas que mais deram clique</h3>${hbarras(Object.fromEntries(top.map(o => [o.nome.slice(0, 22), cliquesDe(o)])), s => esc(s))}</div>
    ${admin() ? `<div class="card"><h3>Cliques por pessoa</h3>${hbarras(porPessoa)}</div>` : ""}</div>`;
}

function htmlTimeline() {
  const lim = Date.now() - Number(filtro.periodo) * 864e5;
  const todas = filtrar().filter(o => new Date(o.criado_em) > lim), lista = todas.slice(0, mostrar);
  let dia = "", html = "";
  for (const o of lista) {
    const d = diaTxt(o.criado_em); if (d !== dia) { dia = d; html += `<div class="dia">${esc(d)}</div>`; }
    html += post(o);
  }
  return `<h2>Tudo que saiu nas redes</h2>${barraFiltros(true)}<div class="linha">${html || '<div class="vazio">Nada nesse período.</div>'}</div>${todas.length > mostrar ? `<div class="pag"><button class="btn" data-a="mais">Mostrar mais ${Math.min(15, todas.length - mostrar)}</button><span>${mostrar} de ${todas.length}</span></div>` : todas.length ? `<div class="pag">${todas.length} no total</div>` : ""}`;
}
function post(o) {
  const golpe = o.motivo === "golpe", fim = o.status === "esgotada";
  const redes = Object.entries(redesDe(o)).map(([k, v]) => `<span class="chip">${REDES[k] || k} ×${v}</span>`).join("");
  const chip = golpe ? '<span class="chip golpe">golpe</span>' : fim ? `<span class="chip fim">esgotada${o.editada ? "" : " · editando posts…"}</span>` : '<span class="chip ok">no ar</span>';
  const link = (o.links_curtos || [])[0];
  const botoes = (fim ? (admin() ? `<button class="btn" data-a="reativar" data-i="${esc(o.id)}">Reativar</button>` : "") + `<button class="btn lima" data-a="repostar" data-i="${esc(o.id)}">Postar de novo</button>`
    : `<button class="btn amar" data-a="esgotar" data-i="${esc(o.id)}">Esgotou</button>${admin() ? `<button class="btn perigo" data-a="golpe" data-i="${esc(o.id)}">É golpe</button>` : ""}`)
    + (link ? `<button class="btn" data-a="copiar" data-s="${esc(link.slug)}">Copiar link</button>` : "");
  return `<div class="post c ${golpe ? "golpe" : fim ? "fim" : ""}"><div class="foto" style="${o.imagem ? `background-image:url('${esc(o.imagem)}')` : ""}"></div><div style="min-width:0">
    <div class="meta">${hora(o.criado_em)} · ${esc(o.loja)} · ${brl(o.preco)}${admin() ? " · " + esc(pessoasDe(o).map(nomeDe).join(", ")) : ""}</div>
    <h4 title="${esc(o.nome)}">${esc(o.nome)}</h4>
    <div>${chip}${redes}<span class="chip">${cliquesDe(o)} ${cliquesDe(o) === 1 ? "clique" : "cliques"}</span></div></div>
    <div class="acoes">${botoes}</div></div>`;
}

function filtrar() {
  return ofertas.filter(o => (!filtro.status || (filtro.status === "golpe" ? o.motivo === "golpe" : o.status === filtro.status))
    && (!filtro.loja || o.loja === filtro.loja) && (!filtro.pessoa || pessoasDe(o).includes(filtro.pessoa))
    && (!filtro.busca || (o.nome || "").toLowerCase().includes(filtro.busca.toLowerCase())));
}
function barraFiltros(comPeriodo) {
  const lojas = [...new Set(ofertas.map(o => o.loja).filter(Boolean))], pessoas = [...new Set(ofertas.flatMap(pessoasDe))];
  const sel = (id, v, ops) => `<select id="${id}">${ops.map(([k, n]) => `<option value="${esc(k)}" ${String(v) === String(k) ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>`;
  return `<div class="filtros"><input id="fb" placeholder="Buscar oferta" value="${esc(filtro.busca)}">
    ${sel("fs", filtro.status, [["", "Todas"], ["ativa", "No ar"], ["esgotada", "Esgotadas"], ["golpe", "Golpes"]])}
    ${sel("fl", filtro.loja, [["", "Todas as lojas"], ...lojas.map(l => [l, l])])}
    ${admin() ? sel("fp", filtro.pessoa, [["", "Todas as pessoas"], ...pessoas.map(p => [p, nomeDe(p)])]) : ""}
    ${comPeriodo ? sel("fd", filtro.periodo, [["1", "Hoje"], ["7", "7 dias"], ["30", "30 dias"]]) : ""}</div>`;
}

function htmlOfertas() {
  const todas = filtrar(), paginas = Math.max(1, Math.ceil(todas.length / POR_PAGINA)); if (paginaOf >= paginas) paginaOf = paginas - 1;
  const l = todas.slice(paginaOf * POR_PAGINA, (paginaOf + 1) * POR_PAGINA);
  return `<h2>Ofertas</h2>${barraFiltros(false)}<div class="card scroll"><table><tr><th>Oferta</th><th>Loja</th><th class="n">Preço</th><th class="n">Cliques</th><th>Situação</th><th></th></tr>${
    l.map(o => `<tr><td>${esc(o.nome.slice(0, 60))}</td><td>${esc(o.loja)}</td><td class="n">${brl(o.preco)}</td><td class="n">${cliquesDe(o)}</td>
    <td>${o.motivo === "golpe" ? "golpe" : o.status === "ativa" ? "no ar" : "esgotada"}</td>
    <td>${o.status === "ativa" ? `<button class="btn" data-a="esgotar" data-i="${esc(o.id)}">Esgotou</button>` : admin() ? `<button class="btn" data-a="reativar" data-i="${esc(o.id)}">Reativar</button>` : ""}</td></tr>`).join("") || '<tr><td colspan="6" class="vazio">Nenhuma oferta.</td></tr>'}</table></div>
    <div class="pag"><button class="btn" data-a="ant" ${paginaOf === 0 ? "disabled" : ""}>Anterior</button><span>Página ${paginaOf + 1} de ${paginas} · ${todas.length} ofertas</span><button class="btn" data-a="prox" ${paginaOf >= paginas - 1 ? "disabled" : ""}>Próxima</button></div>`;
}

function htmlEquipe() {
  return `<h2>Equipe</h2><div class="card scroll"><table><tr><th>Nome</th><th>E-mail</th><th>Papel</th><th>Acesso</th><th></th></tr>${
    equipe.map(p => `<tr><td>${avatar(p)} ${esc(p.nome || "—")} <button class="btn" style="padding:2px 8px;font-size:12px" data-a="renomear" data-u="${esc(p.user_id)}">Editar nome</button></td><td>${esc(p.email)}</td><td>${p.papel === "admin" ? "Administrador" : "Equipe"}</td><td>${p.ativo ? "Liberado" : "Aguardando"}</td>
    <td>${p.user_id === perfil.user_id ? "" : `<button class="btn ${p.ativo ? "perigo" : "lima"}" data-a="acesso" data-u="${esc(p.user_id)}" data-v="${p.ativo ? "0" : "1"}">${p.ativo ? "Bloquear" : "Liberar"}</button> <button class="btn perigo" data-a="removerpessoa" data-u="${esc(p.user_id)}">Remover</button>`}</td></tr>`).join("")}</table></div>
    <h2 style="margin-top:18px">Nova pessoa na equipe</h2><div class="card form">
      <label>E-mail<input id="ne" type="email" autocomplete="off"></label><label>Nome<input id="nn" maxlength="60"></label>
      <label>ID do Telegram da pessoa (liga os links dela às chaves de afiliado)<input id="np" inputmode="numeric"></label>
      <label>Senha inicial (mín. 8)<input id="ns" type="text" autocomplete="off"></label>
      <button class="btn lima" data-a="criarpessoa">Criar conta</button></div>
    <div class="soon" style="display:none"><b>Como entrar alguém na equipe:</b> o cadastro público está desligado de propósito. Você cria a conta da pessoa no Supabase (Authentication → Users → Add user), ela aparece aqui e você libera. Criar contas por aqui precisa de uma chave secreta, que não pode ficar no navegador; isso vai por uma função segura na próxima etapa.</div>`;
}

function avatar(p, g) {
  if (p.foto) return `<img class="av${g ? " g" : ""}" src="${esc(p.foto)}" alt="" style="vertical-align:middle">`;
  return `<span class="av ini${g ? " g" : ""}" style="display:inline-grid;vertical-align:middle${g ? ";font-size:30px" : ""}">${esc((p.nome || p.email || "?").trim()[0] || "?").toUpperCase()}</span>`;
}
function htmlConta() {
  return `<h2>Minha conta</h2><div class="card form">
    <div>${avatar(perfil, true)}</div>
    <label>Foto (JPG, PNG ou WebP)<input id="cf" type="file" accept="image/jpeg,image/png,image/webp"></label>
    <label>Nome<input id="cn" value="${esc(perfil.nome || "")}" maxlength="60"></label>
    <div class="meta">${esc(perfil.email || "")} · ${admin() ? "Administrador" : "Equipe"}</div>
    <button class="btn lima" data-a="salvarconta">Salvar</button></div>`;
}
async function reduzFoto(file) {
  const img = await createImageBitmap(file), lado = Math.min(img.width, img.height), c = document.createElement("canvas");
  c.width = c.height = 256; c.getContext("2d").drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 256, 256);
  return new Promise(r => c.toBlob(r, "image/jpeg", 0.85));
}

const ROT = { postar: "Postar link", cupons: "Cupons", testar: "Teste do bot", reiniciar: "Reiniciar", pausar: "Pausar/voltar", bloquear: "Palavra bloqueada", config_grupo: "Ajuste de grupo" };
const STT = { pendente: ["Na fila", "fim"], executando: ["Rodando…", "fim"], ok: ["Pronto", "ok"], erro: ["Deu erro", "golpe"] };
function lerResultado(t) {
  const L = String(t || "").split("\n").map(x => x.trim()).filter(Boolean);
  const r = { prev: /^Prévia/.test(L[0] || ""), nome: "", preco: "", loja: "", foto: "", cupom: "", fim: [] };
  L.forEach(l => { let m;
    if (/^Prévia|^Lendo o produto|^Cancelado/.test(l)) return;
    if ((m = l.match(/^(de R\$ [\d.,]+ por R\$ [\d.,]+|R\$ [\d.,]+)\s*\|\s*(.+?)\s*\|\s*(.+)$/))) { r.preco = m[1]; r.loja = m[2]; r.foto = m[3]; return; }
    if ((m = l.match(/^Cupom: (.+)$/))) { r.cupom = m[1]; return; }
    if (!r.nome && !/^(Publicada|Categoria|Com o cupom|Troquei|Não|ATENÇÃO|Sem )/.test(l)) { r.nome = l; return; }
    r.fim.push(l); });
  return r;
}
function cartaoResultado(c) {
  const r = lerResultado(c.resultado), erro = c.status === "erro";
  const [t, k] = STT[c.status] || [c.status, ""];
  const pr = (r.preco.match(/^de (R\$ [\d.,]+) por (R\$ [\d.,]+)$/) || null);
  const preco = pr ? `<div class="pr">${esc(pr[2])}<s>${esc(pr[1])}</s></div>` : r.preco ? `<div class="pr">${esc(r.preco)}</div>` : "";
  const faixa = erro ? '<div class="faixa err">Não deu certo.</div>' : c.status !== "ok" ? "" : r.prev ? '<div class="faixa pre">Só uma prévia: nada foi publicado. Se estiver bom, clique em Publicar.</div>' : (c.tipo === "postar" || c.tipo === "cupons") ? '<div class="faixa pub">Publicado.</div>' : "";
  return `<div class="card" style="margin-bottom:10px"><span class="chip ${k}">${t}</span> <b>${esc(ROT[c.tipo] || c.tipo)}</b> <span class="meta">· ${hora(c.criado_em)}${admin() ? " · " + esc(nomeDe(c.pessoa)) : ""}</span>
    ${r.nome ? `<div class="pv" style="margin-top:10px"><div class="foto" style="display:grid;place-items:center;font-size:11px;color:var(--suave);text-align:center">${/com foto/i.test(r.foto) ? "com foto" : "sem foto"}</div><div><h4>${esc(r.nome)}</h4>${preco}<span class="sel ok">${esc(r.loja)}</span>${r.cupom ? `<span class="sel ok">Cupom ${esc(r.cupom)}</span>` : ""}</div></div>` : ""}
    ${r.fim.length ? `<div class="meta" style="margin-top:8px">${r.fim.map(esc).join("<br>")}</div>` : ""}${faixa}</div>`;
}
function htmlCmds() {
  if (!cmds.length) return `<div class="vazio">Nada enviado ainda.</div>`;
  return cmds.map(c => (c.tipo === "postar" || c.tipo === "cupons") && c.resultado && c.status !== "erro" ? cartaoResultado(c) : (() => { const [t, k] = STT[c.status] || [c.status, ""];
    return `<div class="card" style="margin-bottom:10px"><span class="chip ${k}">${t}</span> <b>${esc(ROT[c.tipo] || c.tipo)}</b> <span class="meta">· ${hora(c.criado_em)}${admin() ? " · " + esc(nomeDe(c.pessoa)) : ""}</span>
    ${c.resultado ? `<div class="meta" style="margin-top:8px;white-space:pre-wrap">${esc(c.resultado)}</div>` : ""}</div>`; })()).join("");
}
function botOnline() { const h = cfg.heartbeat; const t = h && (h.em || h.t || cfg.heartbeat_em); return t && Date.now() - new Date(t).getTime() < 120000; }
async function enviar(tipo, payload, btn) {
  if (DEMO) { cmds.unshift({ id: Date.now(), tipo, payload, status: "ok", resultado: "Modo demonstração: nada foi enviado.", criado_em: new Date().toISOString(), pessoa: "dono" }); atualizaRes(); return toast("Demonstração"); }
  if (btn) btn.disabled = true;
  const r = await sb.rpc("enviar_comando", { p_tipo: tipo, p_payload: payload });
  if (btn) btn.disabled = false;
  if (r.error) return toast("Erro: " + r.error.message.replace(/^.*?: /, ""));
  toast("Enviado pro bot"); await carregaCmds(); atualizaRes(); vigia();
}
function atualizaRes() { const e = $("#res"); if (e) e.innerHTML = htmlCmds(); }
function vigia() {
  clearInterval(espera); let n = 0;
  espera = setInterval(async () => { n++; await carregaCmds(); atualizaRes();
    if (!cmds.some(c => c.status === "pendente" || c.status === "executando") || n > 100) { clearInterval(espera); if (aba === "grupos" || aba === "bot") { await carregar(); desenhar(); } } }, 3000);
}
function htmlPostar() {
  return `<h2>Postar</h2><div class="grade g2"><div class="card form">
    <label>Link do produto<input id="pl" placeholder="https://…" inputmode="url"></label>
    <label>Cupom (opcional)<input id="pc" maxlength="40"></label>
    <div class="acoes"><button class="btn" data-a="postar" data-p="1">Prévia</button><button class="btn lima" data-a="postar" data-p="0">Publicar</button></div>
    <div class="meta">A prévia mostra o que o bot faria sem publicar nada. ${admin() ? "" : "Seu link de afiliado é usado nos posts."}</div>
    ${!DEMO && !admin() ? "" : ""}</div>
    <div><h3>Pedidos recentes</h3><div id="res">${htmlCmds()}</div></div></div>`;
}
function htmlCupons() {
  return `<h2>Cupons</h2><div class="grade g2"><div class="card form">
    <label>Texto dos cupons (cole aqui)<textarea id="ct" rows="7" style="background:var(--painel2);border:1px solid var(--linha);border-radius:10px;padding:11px 12px;width:100%;color:inherit;font:inherit"></textarea></label>
    <label>Loja<select id="cl"><option>AliExpress</option><option>Shopee</option><option>Mercado Livre</option><option>Amazon</option><option>KaBuM</option><option>Terabyte</option></select></label>
    <label>Seu link da loja<input id="ck" placeholder="https://…" inputmode="url"></label>
    <label>Valem até (opcional)<input id="ca" placeholder="ex.: 31/12"></label>
    <div class="acoes"><button class="btn" data-a="cupom" data-p="1">Prévia</button><button class="btn lima" data-a="cupom" data-p="0">Publicar</button></div></div>
    <div><h3>Pedidos recentes</h3><div id="res">${htmlCmds()}</div></div></div>`;
}
function htmlBot() {
  const on = botOnline(); const bl = (cfg.grupos && cfg.grupos.bloqueadas) || [];
  return `<h2>Bot</h2><div class="grade g2"><div class="card"><h3>Estado</h3>
    <p><span class="chip ${on ? "ok" : "golpe"}">${on ? "Online" : "Sem sinal"}</span> <span class="meta">${cfg.heartbeat_em ? "último sinal às " + hora(cfg.heartbeat_em) : "ainda sem sinal: reinicie o bot no PC"}</span></p>
    <div class="acoes">
      <button class="btn amar" data-a="cmd" data-t="pausar" data-alvo="tudo" data-v="1">Pausar tudo</button>
      <button class="btn lima" data-a="cmd" data-t="pausar" data-alvo="tudo" data-v="0">Voltar tudo</button>
      <button class="btn" data-a="cmd" data-t="pausar" data-alvo="telegram" data-v="1">Pausar Telegram</button>
      <button class="btn" data-a="cmd" data-t="pausar" data-alvo="telegram" data-v="0">Voltar Telegram</button>
      <button class="btn" data-a="cmd" data-t="pausar" data-alvo="discord" data-v="1">Pausar Discord</button>
      <button class="btn" data-a="cmd" data-t="pausar" data-alvo="discord" data-v="0">Voltar Discord</button></div>
    <div class="acoes" style="margin-top:14px"><button class="btn" data-a="cmd" data-t="testar">Testar agora</button><button class="btn perigo" data-a="cmd" data-t="reiniciar">Reiniciar bot</button></div></div>
    <div class="card form"><h3>Palavras bloqueadas</h3><div>${bl.length ? bl.map(w => `<span class="chip">${esc(w)} <a href="#" data-a="bloq" data-w="${esc(w)}" style="text-decoration:none">✕</a></span>`).join("") : '<span class="meta">Nenhuma.</span>'}</div>
    <input id="bw" maxlength="40" placeholder="palavra"><button class="btn" data-a="bloq" data-w="">Bloquear / liberar</button></div>
    <div style="grid-column:1/-1"><h3>Pedidos recentes</h3><div id="res">${htmlCmds()}</div></div></div>`;
}
function htmlGrupos() {
  const g = cfg.grupos; if (!g) return `<h2>Grupos</h2><div class="card vazio">Ainda sem dados. Reinicie o bot no PC (console <b>3</b> + Enter) e atualize.</div>`;
  const nichos = g.nichos || {};
  const cartao = (rede, ref, titulo, d) => `<div class="card gp" data-r="${rede}" data-ref='${esc(JSON.stringify(ref))}'><b>${esc(titulo)}</b> ${d.pausado ? '<span class="chip fim">pausado</span>' : ""}
    <div style="margin:8px 0">${Object.entries(nichos).map(([k, n]) => `<label class="chip" style="cursor:pointer"><input type="checkbox" data-n="${esc(k)}" ${(d.nichos || []).includes(k) ? "checked" : ""} style="width:auto;margin-right:4px">${esc(n)}</label>`).join("")}</div>
    <div class="grade g4"><label class="meta">Posts por hora<input type="number" min="0" max="60" data-f="freq" value="${d.freq || 0}"></label>
    <label class="meta">Começa às<input type="number" min="0" max="23" data-f="inicio" value="${d.inicio ?? ""}" placeholder="padrão"></label>
    <label class="meta">Termina às<input type="number" min="0" max="23" data-f="fim" value="${d.fim ?? ""}" placeholder="padrão"></label>
    <label class="meta">Pausado<br><input type="checkbox" data-f="pausado" ${d.pausado ? "checked" : ""} style="width:auto;margin-top:12px"></label></div>
    <div class="acoes"><button class="btn lima" data-a="salvargrupo">Salvar</button></div></div>`;
  return `<h2>Grupos</h2><p class="meta">Padrão do bot: ${g.padrao ? g.padrao.por_hora + " posts/hora, das " + g.padrao.inicio + "h às " + g.padrao.fim + "h" : ""}. Posts por hora 0 = usar o padrão.</p>
    <h3>Telegram</h3><div class="grade g2">${(g.telegram || []).map(t => cartao("t", { id: t.id }, t.titulo, t)).join("") || '<div class="vazio">Nenhum grupo.</div>'}</div>
    <h3 style="margin-top:18px">Discord</h3><div class="grade g2">${(g.discord || []).flatMap(sv => (sv.canais || []).map(c => cartao("d", { servidor: sv.servidor, canal: c.canal }, sv.nome + " · #" + c.nome, c))).join("") || '<div class="vazio">Nenhum canal.</div>'}</div>
    <div style="margin-top:18px"><h3>Pedidos recentes</h3><div id="res">${htmlCmds()}</div></div>`;
}

/* ---------- eventos ---------- */
function ligar() {
  const m = $("#main");
  const liga = (id, k) => { const e = $(id); if (e) e.oninput = () => { filtro[k] = e.value; mostrar = 15; paginaOf = 0; const f = id === "#fb"; desenhar(); if (f) { const n = $("#fb"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }; };
  liga("#fb", "busca"); liga("#fs", "status"); liga("#fl", "loja"); liga("#fp", "pessoa"); liga("#fd", "periodo");
  m.querySelectorAll("[data-a]").forEach(b => b.onclick = e => { e.preventDefault(); acao(b.dataset, b); });
}
async function rpc(fn, args) {
  if (DEMO) return {};
  const r = await sb.rpc(fn, args); if (r.error) toast("Erro: " + r.error.message); return r;
}
async function acao(d, btn) {
  if (d.a === "mais") { mostrar += 15; return desenhar(); }
  if (d.a === "ant") { paginaOf = Math.max(0, paginaOf - 1); return desenhar(); }
  if (d.a === "prox") { paginaOf++; return desenhar(); }
  if (d.a === "salvarconta") {
    if (DEMO) return toast("No modo demonstração não salva");
    btn.disabled = true; let url = null;
    const arq = $("#cf").files[0];
    if (arq) {
      const blob = await reduzFoto(arq), caminho = perfil.user_id + "/avatar.jpg";
      const up = await sb.storage.from("avatares").upload(caminho, blob, { upsert: true, contentType: "image/jpeg" });
      if (up.error) { btn.disabled = false; return toast("Não consegui enviar a foto: " + up.error.message); }
      url = sb.storage.from("avatares").getPublicUrl(caminho).data.publicUrl + "?v=" + Date.now();
    }
    const r = await sb.rpc("atualizar_meu_perfil", { p_nome: $("#cn").value, p_foto: url });
    btn.disabled = false; if (r.error) return toast("Erro: " + r.error.message);
    const novo = await sb.from("perfis").select("*").eq("user_id", perfil.user_id).maybeSingle(); if (novo.data) perfil = novo.data;
    await carregar(); abrir(); aba = "conta"; desenhar(); return toast("Perfil salvo");
  }
  if (d.a === "renomear") {
    const p = equipe.find(x => x.user_id === d.u); const n = prompt("Nome de " + (p.email || "") + ":", p.nome || ""); if (n === null) return;
    if (DEMO) { p.nome = n; return desenhar(); }
    const r = await sb.from("perfis").update({ nome: n.trim().slice(0, 60) }).eq("user_id", d.u);
    if (r.error) return toast("Erro: " + r.error.message);
    await carregar(); desenhar(); return toast("Nome atualizado");
  }
  const g = (id) => ($(id) ? $(id).value.trim() : "");
  if (d.a === "repostar") { const o = ofertas.find(x => x.id === d.i); if (!o) return;
    if (o.status === "esgotada" && confirm("Reativar essa oferta no painel e no site antes de postar de novo?")) { await rpc("reativar_oferta", { p_id: o.id }); await carregar(); }
    aba = "postar"; desenhar(); window.scrollTo(0, 0); const l = (o.links_curtos || [])[0]; const campo = $("#pl"); if (campo) campo.value = o.link_afiliado || ""; const cp = $("#pc"); if (cp && o.cupom) cp.value = o.cupom;
    return toast("Confira o link e clique em Prévia ou Publicar"); }
  if (d.a === "postar") { const link = g("#pl"); if (!/^https:\/\//.test(link)) return toast("Cole um link que comece com https://");
    if (d.p === "0" && !confirm("Publicar agora nos grupos?")) return;
    return enviar("postar", { link, cupom: g("#pc"), prever: d.p === "1" }, btn); }
  if (d.a === "cupom") { if (!g("#ct")) return toast("Cole o texto dos cupons");
    if (d.p === "0" && !confirm("Publicar esses cupons agora?")) return;
    return enviar("cupons", { texto: $("#ct").value, loja: g("#cl"), link: g("#ck"), ate: g("#ca"), prever: d.p === "1" }, btn); }
  if (d.a === "cmd") {
    if (d.t === "reiniciar" && !confirm("Reiniciar o bot? Fica uns segundos fora do ar.")) return;
    const p = d.t === "pausar" ? { alvo: d.alvo, valor: d.v === "1" } : {};
    return enviar(d.t, p, btn); }
  if (d.a === "bloq") { const w = d.w || g("#bw"); if (!w) return toast("Digite a palavra"); return enviar("bloquear", { palavra: w }, btn); }
  if (d.a === "salvargrupo") {
    const card = btn.closest(".gp"), ref = JSON.parse(card.dataset.ref), p = { rede: card.dataset.r, ...ref };
    p.nichos = [...card.querySelectorAll("[data-n]:checked")].map(x => x.dataset.n);
    card.querySelectorAll("[data-f]").forEach(x => { p[x.dataset.f] = x.type === "checkbox" ? x.checked : x.value; });
    return enviar("config_grupo", p, btn); }
  if (d.a === "criarpessoa") {
    const corpo = { acao: "criar", email: g("#ne"), nome: g("#nn"), pessoa_id: g("#np"), senha: g("#ns") };
    if (!corpo.email || corpo.senha.length < 8) return toast("Preencha e-mail e uma senha de 8+ caracteres");
    if (DEMO) return toast("Demonstração");
    btn.disabled = true; const r = await sb.functions.invoke("equipe-admin", { body: corpo }); btn.disabled = false;
    const erro = r.error ? (r.data && r.data.erro) || r.error.message : null; if (erro) return toast("Erro: " + erro);
    await carregar(); desenhar(); return toast("Conta criada e liberada. Passe o e-mail e a senha pra pessoa"); }
  if (d.a === "removerpessoa") {
    const p = equipe.find(x => x.user_id === d.u); if (!confirm("Apagar a conta de " + (p.email || "") + "? Não dá pra desfazer.")) return;
    if (DEMO) return toast("Demonstração");
    const r = await sb.functions.invoke("equipe-admin", { body: { acao: "remover", user_id: d.u } });
    const erro = r.error ? (r.data && r.data.erro) || r.error.message : null; if (erro) return toast("Erro: " + erro);
    await carregar(); desenhar(); return toast("Conta removida"); }
  if (d.a === "copiar") {
    const u = `${CURTO}/${d.s}`;
    try { await navigator.clipboard.writeText(u); toast("Link copiado"); } catch { prompt("Copie o link:", u); }
    return;
  }
  if (d.a === "acesso") {
    if (DEMO) { const p = equipe.find(x => x.user_id === d.u); p.ativo = d.v === "1"; return desenhar(); }
    const r = await sb.from("perfis").update({ ativo: d.v === "1" }).eq("user_id", d.u);
    if (r.error) return toast("Erro: " + r.error.message);
    await carregar(); desenhar(); return toast(d.v === "1" ? "Acesso liberado" : "Acesso bloqueado");
  }
  const o = ofertas.find(x => x.id === d.i); if (!o) return;
  const txt = { esgotar: "Marcar como ESGOTADA?", golpe: "Marcar como GOLPE?", reativar: "Reativar essa oferta?" }[d.a];
  const extra = d.a === "reativar" ? "" : "\n\nO bot edita os posts no Discord e no Telegram em até 2 minutos.";
  if (!confirm(`${txt}\n\n${o.nome}${extra}`)) return;
  btn.disabled = true;
  const fn = { esgotar: "marcar_esgotada", golpe: "marcar_golpe", reativar: "reativar_oferta" }[d.a];
  const r = await rpc(fn, { p_id: o.id });
  if (r.error) { btn.disabled = false; return; }
  if (DEMO) { o.status = d.a === "reativar" ? "ativa" : "esgotada"; o.motivo = d.a === "golpe" ? "golpe" : null; } else await carregar();
  desenhar(); toast(d.a === "reativar" ? "Reativada no painel e no site. Posts já editados no Discord/Telegram não voltam sozinhos" : d.a === "golpe" ? "Marcada como golpe" : "Marcada como esgotada");
}

/* ---------- início ---------- */
if ("serviceWorker" in navigator && !DEMO) navigator.serviceWorker.register("sw.js").catch(() => {});
(async () => {
  if (DEMO) { $("#aviso").hidden = false; perfil = { papel: "admin", nome: "Demonstração", ativo: true, user_id: "1" }; demo(); return abrir(); }
  if (!window.supabase) return telaLogin("Não consegui carregar o sistema de login. Verifique a internet.");
  sb = window.supabase.createClient(URL_DB, CHAVE_PUBLICA);
  const { data } = await sb.auth.getSession();
  if (data.session) entrar(data.session.user.id); else telaLogin();
})();
})();
