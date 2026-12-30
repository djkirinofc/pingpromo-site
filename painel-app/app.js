(() => {
"use strict";
const resolvendo = new Map(); // radar: chave -> {status, em}
const URL_DB = "https://mjsncncovhlydlzbyqby.supabase.co";
const CHAVE_PUBLICA = "sb_publishable_x5YAeluiJloJYx_lDR9DJQ_-Kqx15EV"; // pública de propósito: o banco só mostra o que as regras (RLS) deixam
const CURTO = "https://pingpromobr.com.br/o";
const LOJAS = "https://djkirinofc.github.io/pingpromo-site/lojas/";
const DEMO = new URLSearchParams(location.search).has("demo");
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const brl = n => n == null || n === "" ? "" : Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const VERSAO = "50"; // sobe junto com painel-app/versao.json a cada publicação
document.querySelectorAll('link[href*="painel-app/app.css"]').forEach(l => { l.href = l.href.split("?")[0] + "?v=" + VERSAO; }); // estilo novo sem precisar de Ctrl+F5
/* aviso de atualização: avisa quando o site já publicou uma versão mais nova que a que está aberta */
(function avisoVersao() {
  if (DEMO) return; let aberto = false;
  async function checar() {
    try {
      const r = await fetch("https://pingpromobr.com.br/painel-app/versao.json?t=" + Date.now(), { cache: "no-store" }); if (!r.ok) return;
      const v = String((await r.json()).versao || ""); if (!v || v === VERSAO || aberto) return; aberto = true;
      const d = document.createElement("div"); d.setAttribute("role", "status");
      d.style.cssText = "position:fixed;left:12px;right:12px;bottom:14px;z-index:99999;background:#1b1030;color:#fff;border:2px solid #7CFF6B;border-radius:16px;padding:12px 14px;display:flex;gap:10px;align-items:center;font:600 15px system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45)";
      const t = document.createElement("span"); t.style.flex = "1"; t.textContent = "Atualização nova já está no ar (versão " + v + "). Você está na " + VERSAO + ".";
      const b = document.createElement("button"); b.textContent = "Atualizar agora"; b.style.cssText = "background:#7CFF6B;color:#1b1030;border:0;border-radius:12px;padding:10px 14px;font:800 15px system-ui,sans-serif;cursor:pointer";
      b.onclick = async () => { b.disabled = true; b.textContent = "Atualizando…"; try { const s = document.querySelector('script[src*="app.js"]'); if (s) await fetch(s.src, { cache: "reload" }); await fetch(location.href, { cache: "reload" }); } catch { /* segue */ } location.reload(); };
      d.append(t, b); document.body.appendChild(d);
    } catch { /* sem internet: tenta de novo depois */ }
  }
  checar(); setInterval(checar, 45000); document.addEventListener("visibilitychange", () => { if (!document.hidden) checar(); });
})();
const hora = s => new Date(s).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const dataCurta = s => new Date(s).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
const rel = s => { const m = Math.round((Date.now() - new Date(s)) / 6e4); if (m < 1) return "agora"; if (m < 60) return `há ${m} min`; const h = Math.round(m / 60); if (h < 24) return `há ${h} h`; return `há ${Math.round(h / 24)} d`; };
const diaTxt = s => { const d = new Date(s), h = new Date(), o = new Date(Date.now() - 864e5); const eq = (a, b) => a.toDateString() === b.toDateString();
  return eq(d, h) ? "Hoje" : eq(d, o) ? "Ontem" : d.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" }); };
const num = n => Number(n || 0).toLocaleString("pt-BR");

const LOGO = { "Shopee": "shopee.svg", "AliExpress": "aliexpress.png", "Amazon": "amazon.svg", "KaBuM": "kabum.svg", "Mercado Livre": "mercadolivre.png", "Terabyte": "terabyte.png" };
const logo = (l, c = "lg") => LOGO[l] ? `<img class="${c}" src="${LOJAS + LOGO[l]}" alt="${esc(l)}" title="${esc(l)}" onerror="this.outerHTML='<span class=\\'${c} lg0\\'>${esc((l || "?")[0])}</span>'">` : `<span class="${c} lg0">${esc((l || "?")[0])}</span>`;
const IC = {
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z", send: "M22 2L11 13M22 2l-7 20-4-9-9-4z", clock: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  box: "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8", link: "M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1",
  tag: "M20 12l-8 8-9-9V3h8zM7.5 7.5h.01", users: "M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", bot: "M12 8V4M8 4h8M5 8h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM9 14h.01M15 14h.01",
  click: "M9 9l5 12 1.8-5.2L21 14zM7.2 2.2L8 5M2.2 7.2L5 8M13.8 2.2L13 5M5 13.8L7.2 12", cash: "M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6", warn: "M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01",
  check: "M20 6L9 17l-5-5", home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10", dots: "M5 12h.01M12 12h.01M19 12h.01", refresh: "M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5", globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18", cart: "M6 6h15l-1.5 9h-12zM6 6L5 2H2M9 20a1 1 0 1 0 0 .01M18 20a1 1 0 1 0 0 .01"
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n] || ""}"/></svg>`;
const ABAS = [["resumo", "Resumo", "grid", 0, "Visão geral do que está acontecendo"], ["postar", "Postar", "send", 0, "Cole um link e veja a prévia do post"], ["timeline", "Ao vivo", "clock", 0, "Os posts chegando em tempo real"],
  ["ofertas", "Ofertas", "box", 0, "Tudo que já foi postado, com fotos e links"], ["links", "Links", "link", 0, "Links curtos e cliques de cada um"], ["cupons", "Cupons", "tag", 1, "Cole os cupons e a Central acha os códigos"],
  ["radar", "Radar", "click", 0, "Achados dos canais esperando você aprovar"], ["grupos", "Grupos", "users", 1, "Assunto e ritmo de cada grupo e canal"], ["bot", "Bot", "bot", 1, "Estado, comandos e registro do bot"], ["equipe", "Equipe", "user", 1, "Quem usa a central e o que cada um fez"], ["site", "Site", "globe", 1, "Modo de época, banner, lojas e links do site"], ["lojas", "Minhas lojas", "cart", 2, "Onde você é afiliado e suas chaves"], ["posts", "Posts programados", "send", 1, "Avisos e divulgação que saem sozinhos"]];

// cada tela: nome curto, o que dá pra fazer nela (bem simples), cor própria
const SECOES = {
  inicio:   { t: "Início", ic: "home", c1: "#34d399", c2: "#10b981", o: "Tudo o que está acontecendo, num lugar só." },
  postar:   { t: "Postar", ic: "send", c1: "#34d399", c2: "#22c55e", o: "Cole o link de um produto e aperte Publicar. Pronto!", passos: ["Cole o link", "Confira a prévia", "Aperte Publicar"] },
  radar:    { t: "Achados", ic: "click", c1: "#ffb020", c2: "#ff6b2c", o: "Ofertas que o robô achou em outros canais. Aprove as boas com um toque." },
  ofertas:  { t: "Ofertas", ic: "box", c1: "#38bdf8", c2: "#6366f1", o: "Tudo o que já foi postado. Acabou o estoque? Toque em Esgotou." },
  cupons:   { t: "Cupons", ic: "tag", c1: "#f472b6", c2: "#14b8a6", o: "Cole os cupons de uma loja e a Central publica pra você." },
  site:     { t: "Meu site", ic: "globe", c1: "#5eead4", c2: "#065f46", o: "Mude o tema do site, o banner e os links das redes." },
  resumo:   { t: "Números", ic: "grid", c1: "#22d3ee", c2: "#3b82f6", o: "Quantos cliques, postagens e vendas o PingPromoBR teve." },
  timeline: { t: "Ao vivo", ic: "clock", c1: "#fb7185", c2: "#e11d48", o: "Os posts aparecendo na hora em que saem." },
  links:    { t: "Cliques", ic: "link", c1: "#34d399", c2: "#059669", o: "Quantas pessoas clicaram em cada link." },
  grupos:   { t: "Grupos", ic: "users", c1: "#60a5fa", c2: "#2563eb", o: "Escolha o assunto e o ritmo de cada grupo e canal." },
  posts:    { t: "Robô", ic: "bot", c1: "#c084fc", c2: "#7c3aed", o: "Ligue, pause ou reinicie o robô que posta as ofertas." },
  lojas:    { t: "Minhas lojas", ic: "cart", c1: "#34d399", c2: "#0ea5e9", o: "Marque onde você é afiliado. Assim as ofertas saem com o SEU link e a comissão é sua." },
  bot:      { t: "Robô", ic: "bot", c1: "#2dd4bf", c2: "#0f766e", o: "Ligue, pause ou reinicie o robô que posta as ofertas." },
  equipe:   { t: "Equipe", ic: "user", c1: "#fbbf24", c2: "#f59e0b", o: "Quem ajuda a postar e o que cada um fez." }
};
const PRINCIPAIS = ["inicio", "postar", "radar", "ofertas", "lojas", "cupons", "site", "bot", "equipe"];
// telas que agora moram dentro de outra (aparecem como abinhas no topo da tela-mãe)
const PAI = { posts: "bot", links: "ofertas", grupos: "bot", resumo: "inicio", timeline: "inicio" };
const SUBS = { ofertas: [["ofertas", "Ofertas"], ["links", "Links e cliques"]], bot: [["bot", "Robô"], ["grupos", "Grupos e canais"], ["posts", "Posts programados"]] };
let trocouTela = true;
// endereços de verdade para cada tela (central.pingpromobr.com.br/postar, /achados...)
const ROTAS = { inicio: "/", resumo: "/", timeline: "/", postar: "/postar", radar: "/achados", ofertas: "/ofertas", links: "/ofertas/links", cupons: "/cupons", site: "/meu-site", bot: "/robo", grupos: "/robo/grupos", posts: "/robo/posts", equipe: "/equipe", lojas: "/minhas-lojas" };
const APELIDOS = { radar: "radar", site: "site", bot: "bot", lojas: "lojas", links: "links", grupos: "grupos", posts: "posts", inicio: "inicio", central: "inicio", painel: "inicio", "meu-site": "site", robo: "bot", "minhas-lojas": "lojas", achados: "radar", "ao-vivo": "inicio", numeros: "inicio" };
function abaDaUrl() {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, "")).replace(/\/+$/, ""); // links antigos com #
  const p = decodeURIComponent(location.pathname).replace(/^\/+|\/+$/g, "").replace(/\.html$/, "").replace(/^index$/, "");
  for (const c of [h, p]) { if (!c) continue; const k = Object.keys(ROTAS).find(r => ROTAS[r] === "/" + c) || APELIDOS[c] || APELIDOS[c.split("/").pop()] || APELIDOS[c.split("/")[0]]; if (k) return k; }
  return "inicio";
}
let rotaPronta = false;
function marcaUrl() { const alvo = ROTAS[aba] || "/"; if (location.pathname !== alvo || location.hash) history[rotaPronta ? "pushState" : "replaceState"]({ aba }, "", alvo + location.search); rotaPronta = true; }
window.addEventListener("popstate", () => { if (!perfil) return; aba = abaDaUrl(); pagOf = 0; trocouTela = true; fechaMais(); abrirOuDesenhar(); });
function abrirOuDesenhar() { const ok = aba === "inicio" || ABAS.some(a => a[0] === (aba) && pode(a)) || (PAI[aba] && ABAS.some(a => a[0] === PAI[aba] && pode(a))); if (!ok) aba = "inicio"; desenhar(); }
function irPara(k) { aba = k; pagOf = 0; trocouTela = true; desenhar(); window.scrollTo({ top: 0, behavior: "smooth" }); fechaMais(); }
function fechaMais() { const m = $("#mais"); if (m) m.classList.remove("on"); }
let cads = {}, cadPedido = false;
let escopo = "tudo", numAberto = false, pfs = [], pfCfg = null;
let vendo = null, euAdmin = null, ouvindo = false; // "ver como": o administrador olha o painel como outra pessoa, sem poder mexer
const LIVRE = new Set(["escopo", "numeros", "ir", "mais", "achloja", "achord", "fstatus", "selg", "rede", "serv", "voltaserv", "copiar", "csv", "sairvendo", "atualizar", "pag", "per", "fper"]);
let sb = null, perfil = null, ofertas = [], log = [], equipe = [], achados = [], cmds = [], cfg = {}, aba = "inicio", timer = null, ultimaAtu = 0;
const filtro = { busca: "", status: "", loja: "", pessoa: "", ordem: "recentes", per: 7 };
let pagOf = 0, mostrarTL = 12, selG = null, vistos = null;
const admin = () => perfil && perfil.papel === "admin";
const pode = a => a[3] === 2 ? !admin() : (!a[3] || admin()); // 2 = só a equipe
function toast(m) { const t = $("#toast"); t.textContent = m; if (/publicad|salvo|postad|enviad/i.test(m) && typeof festa === "function") festa(); t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 3600); }
const nomeDe = id => { const p = equipe.find(x => x.pessoa_id === id); return p ? (p.nome || p.email || "ID " + id) : id === "dono" || !id ? (admin() ? (perfil.nome || "Dono") : "Dono") : "ID " + id; };
const cliquesDe = o => (o.links_curtos || []).reduce((a, l) => a + (l.cliques || 0), 0);
const pessoasDe = o => [...new Set((o.links_curtos || []).map(l => l.pessoa || "dono"))];
const redesDe = o => { const c = {}; (o.mensagens || []).forEach(m => { c[m.plataforma] = (c[m.plataforma] || 0) + 1; }); return c; };
const dentro = (s, dias, ini = 0) => { const t = Date.now() - new Date(s).getTime(); return t >= ini * 864e5 && t < (ini + dias) * 864e5; };

/* ---------- demonstração ---------- */
function demo() {
  const lojas = ["Shopee", "AliExpress", "KaBuM", "Mercado Livre", "Amazon"];
  const nomes = ["Gabinete Gamer Aigo C196M, Mini-Tower, Lateral de Vidro, Rainbow, Com 3 fans, Preto, C196M-M-ATX-PC-CASE-BLACK", "Cadeira Gamer TGT Heron", "Ryzen 7 5800X3D", "Fones Bluetooth Lenovo XT53", "Xiaomi Poco F9 Ultra 512GB", "SSD NVMe 1TB Kingston", "Monitor 27 144Hz", "Mouse Logitech G203", "Teclado Mecânico Redragon", "Kit RAM 32GB DDR4"];
  ofertas = Array.from({ length: 44 }, (_, i) => ({ id: "d" + i, nome: nomes[i % 10] + (i > 9 ? " v" + (i % 4 + 1) : ""), loja: lojas[i % 6], preco: 100 + (i * 37) % 900, preco_antigo: 200 + (i * 91) % 1200, desconto: 15 + (i * 3) % 50, cupom: i % 5 === 0 ? "PING10" : null,
    status: i === 2 || i === 6 ? "esgotada" : "ativa", motivo: i === 6 ? "golpe" : null, editada: true, imagem: null, link_afiliado: "https://exemplo.com/p" + i,
    criado_em: new Date(Date.now() - i * 5.1e6 - (i % 3) * 3e6).toISOString(),
    mensagens: [{ plataforma: "d", canal: "5", mensagem: "11" }, { plataforma: "t", canal: "-100111222", mensagem: "7" }],
    links_curtos: [{ slug: "dm" + i, pessoa: i % 3 ? "dono" : "6936", cliques: (i * 7) % 23 + 1, loja: lojas[i % 6] }] }));
  log = []; for (let i = 0; i < 700; i++) { const o = ofertas[(i * 7) % 44]; log.push({ oferta_id: o.id, loja: o.loja, pessoa: o.links_curtos[0].pessoa, em: new Date(Date.now() - Math.pow(Math.random(), 1.6) * 40 * 864e5).toISOString() }); }
  achados = [{ chave: "a1", tipo: "canal", canal: "ofertasmachomoda", loja: "Shopee", titulo: "Tênis Esportivo Masculino Leve Corrida", preco_loja: 89.9, preco_post: 79.9, cupom: "MODA10", link: "https://shopee.com.br", status: "pendente", criado_em: new Date(Date.now() - 6e5).toISOString() },
    { chave: "m2", tipo: "manual", canal: "promocasinha", loja: "Mercado Livre", titulo: "Jogo de Panelas Antiaderente 5 Peças", preco_loja: 159, link: "https://mercadolivre.com.br", status: "pendente", criado_em: new Date(Date.now() - 18e5).toISOString() },
    { chave: "a3", tipo: "canal", canal: "promo_imperdivel", loja: "AliExpress", titulo: "Fone Bluetooth TWS com Cancelamento de Ruído", preco_loja: 64.5, link: "https://aliexpress.com", status: "publicada", criado_em: new Date(Date.now() - 36e5).toISOString() }];
  pfs = [["O preço mudou?", "preco-mudou"], ["Nossos canais", "nossos-canais"], ["Cupons do dia", "cupons-do-dia"], ["Boas-vindas", "boas-vindas"]].map(([t, f], i) => ({ id: i + 1, titulo: t, texto: "🚨 " + t.toUpperCase() + "\n\nTexto de exemplo do post. Site: {site}", imagem: "../posts/" + f + ".png", ativo: i !== 3, ordem: i + 1, ultimo_envio: i === 0 ? new Date(Date.now() - 864e5).toISOString() : null }));
  pfCfg = { ativo: true, hora: 12, redes: { telegram: true, discord: true, whatsapp: true } };
  cads = { "6936": { tem: ["shopee", "ml"], com_chave: ["shopee"], ml_liberado: false, ml_pedido: true } };
  equipe = [{ user_id: "1", nome: "Anthony", email: "voce@exemplo.com", papel: "admin", pessoa_id: "dono", ativo: true }, { user_id: "2", nome: "Pessoa Exemplo", email: "pessoa@exemplo.com", papel: "equipe", pessoa_id: "6936", ativo: true }, { user_id: "3", nome: "Novo Amigo", email: "novo@exemplo.com", papel: "equipe", pessoa_id: null, ativo: false }];
  const r = (n, t) => ({ nichos: n, freq: t, inicio: null, fim: null, pausado: false });
  cfg = { heartbeat_em: new Date().toISOString(), heartbeat: { telegram: true, ocupado: false }, grupos: { padrao: { por_hora: 4, inicio: 8, fim: 23 }, bloqueadas: ["cassino"], nichos: { tech: "Tecnologia", casa: "Casa", moda: "Moda", games: "Games" },
    telegram: [{ id: "-100111222", titulo: "PingPromo Ofertas", ...r(["tech"], 6) }, { id: "-100333", titulo: "Promos Hardware", ...r(["tech", "games"], 3) }],
    discord: [{ servidor: "9", nome: "PingPromo | Ofertas", pausado: false, canais: ["todas-as-ofertas", "bug-e-erro-de-preco", "hardware-pc", "perifericos", "consoles-e-jogos", "celulares-e-tablets", "casa-e-setup", "moda-e-tenis", "mercado-e-geral", "cupons-e-moedas"].map((n, i) => ({ canal: String(5 + i), nome: "🔥 | " + n, ...r(["tech"], 0) })) },
      { servidor: "10", nome: "PARACETAMOL", pausado: false, canais: ["todas-as-ofertas", "tecnologia", "games", "casa-e-cozinha", "moda"].map((n, i) => ({ canal: String(50 + i), nome: "• " + n, ...r(["tech"], 0) })) }] } };
  const gd = (f, m) => { const o = {}; for (let i = 0; i < 60; i++) { if ((i * 7 + f) % 3) continue; o[new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)] = [1 + (i % 3), Math.round((8 + (i * 13) % 40) * m * 100) / 100]; } return o; };
  cfg.ganhos = { em: new Date().toISOString(), pessoas: { dono: { shopee: gd(0, 1), aliexpress: gd(1, .2), kabum: gd(3, .4), moeda_ali: "USD" }, "6936": { shopee: gd(2, .8) } } };
  cmds = [{ id: 3, tipo: "postar", status: "ok", pessoa: "dono", criado_em: new Date().toISOString(), resultado: "Publicada em 2 servidor(es).", dados: null, payload: { link: "https://www.kabum.com.br/produto/1007404/robo" }, dados: { nome: "Robô Aspirador KABUM! smart K800", preco: 849.99, preco_antigo: 1277.77, desconto: 33, loja: "KaBuM", imagem: null, link: "https://tidd.ly/abc" } },
    { id: 2, tipo: "pausar", status: "ok", pessoa: "dono", criado_em: new Date(Date.now() - 36e5).toISOString(), resultado: "▶️ Voltou: tudo", payload: {} }];
}

/* ---------- dados ---------- */
async function paginas(q, max = 5) { let tudo = []; for (let i = 0; i < max; i++) { const r = await q().range(i * 1000, i * 1000 + 999); if (r.error) throw r.error; tudo = tudo.concat(r.data || []); if ((r.data || []).length < 1000) break; } return tudo; }
async function carregar() {
  if (DEMO) { ultimaAtu = Date.now(); return; }
  try {
    const desde = new Date(Date.now() - 62 * 864e5).toISOString();
    [ofertas, log] = await Promise.all([
      paginas(() => sb.from("ofertas").select("id,nome,imagem,preco,preco_antigo,desconto,categoria,loja,status,motivo,editada,criado_em,mensagens,link_afiliado,cupom,links_curtos(slug,pessoa,cliques,loja,criado_em)").order("criado_em", { ascending: false }), 1),
      paginas(() => sb.from("cliques_log").select("oferta_id,loja,pessoa,em").gte("em", desde).order("em", { ascending: false }), 6)]);
    const rr = await sb.from("radar_achados").select("*").order("criado_em", { ascending: false }).limit(60); achados = segura(rr.data || []);
    { const cs = await sb.from("cadastro_status").select("pessoa,dados,atualizado_em"); if (!cs.error) { cads = {}; (cs.data || []).forEach(r => cads[r.pessoa] = r.dados || {}); } }
    if (!admin()) { const n = await sb.rpc("equipe_nomes"); equipe = n.data || []; const s = await sb.rpc("bot_sinal"); cfg = { heartbeat_em: s.error ? null : s.data }; }
    if (admin()) {
      const p = await sb.from("perfis").select("*").order("criado_em"); equipe = p.data || [];
      const pf = await sb.from("posts_fixos").select("*").order("ordem").order("id"); if (!pf.error) pfs = pf.data || [];
      const pc = await sb.from("posts_fixos_cfg").select("*").eq("id", 1).maybeSingle(); if (!pc.error) pfCfg = pc.data;
      const c = await sb.from("config_bot").select("chave,valor,atualizado_em").in("chave", ["heartbeat", "grupos", "ganhos"]);
      const novo = {}; (c.data || []).forEach(r => { novo[r.chave] = r.valor; novo[r.chave + "_em"] = r.atualizado_em; }); cfg = novo;
    } else { const s = await sb.rpc("bot_sinal"); cfg = { heartbeat_em: s.error ? null : s.data }; }
    await carregaCmds(); comoEle(); ultimaAtu = Date.now();
  } catch (e) { toast("Não consegui atualizar: " + (e.message || e)); }
}
async function carregaAchados() {
  if (DEMO) return;
  const r = await sb.from("radar_achados").select("*").order("criado_em", { ascending: false }).limit(60);
  if (!r.error) achados = segura(r.data || []);
}
// achado que você já publicou/ignorou não volta para a lista enquanto o bot ainda não gravou o resultado no banco
let ocultos = new Set(); try { ocultos = new Set(JSON.parse(localStorage.getItem("pp_ocultos") || "[]")); } catch {}
function comoEle() {
  if (!vendo) return; const pid = vendo.pessoa_id || "__nada__";
  log = log.filter(c => c.pessoa === pid); const c = cads[pid]; cads = c ? { [pid]: c } : {}; cmds = cmds.filter(x => x.pessoa === pid);
}
function segura(lista) {
  const agora = Date.now();
  if (!admin()) lista = lista.filter(a => !ocultos.has(a.chave));
  for (const [k, v] of resolvendo) if (agora - v.em > 6 * 60000) resolvendo.delete(k);
  return lista.map(a => { const v = resolvendo.get(a.chave); if (!v) return a; if (a.status !== "pendente") { resolvendo.delete(a.chave); return a; } return { ...a, status: v.status, resolvido_em: new Date(v.em).toISOString() }; });
}
async function carregaCmds() {
  if (DEMO) return;
  const r = await sb.from("comandos").select("id,tipo,payload,status,resultado,dados,pessoa,criado_em,concluido_em").order("id", { ascending: false }).limit(40);
  cmds = r.data || [];
}
async function pedido(tipo, payload) {
  if (vendo) { toast(`Você está vendo como ${vendo.nome || "outra pessoa"}: aqui só dá pra olhar, nada é enviado.`); return null; }
  if (DEMO) { cmds.unshift({ id: Date.now(), tipo, payload, status: "ok", resultado: "Modo demonstração: nada foi enviado.", criado_em: new Date().toISOString(), pessoa: "dono" }); return Date.now(); }
  const r = await sb.rpc("enviar_comando", { p_tipo: tipo, p_payload: payload });
  if (r.error) { toast("Erro: " + r.error.message.replace(/^.*?: /, "")); return null; }
  return r.data;
}
async function esperaCmd(id, limite = 150) {
  if (DEMO) { await new Promise(r => setTimeout(r, 900)); return { status: "ok", resultado: "Lendo o produto...\n  Fonte XPG 850W 80 Plus Gold\n  de R$ 899,90 por R$ 649,90  |  KaBuM  |  com foto\nPublicada em 2 servidor(es). E em 2 grupo(s) do Telegram.", dados: { nome: "Fonte XPG 850W 80 Plus Gold Modular", preco: 649.9, preco_antigo: 899.9, desconto: 28, loja: "KaBuM", imagem: null, pagamento: "Preço à vista no Pix", cupom: null } }; }
  const t0 = Date.now();
  while (Date.now() - t0 < limite * 1000) {
    await new Promise(r => setTimeout(r, 1500));
    const r = await sb.from("comandos").select("id,status,resultado,dados").eq("id", id).maybeSingle();
    if (r.data && (r.data.status === "ok" || r.data.status === "erro")) return r.data;
  }
  return null;
}

/* ---------- login / casca ---------- */
function mostra(id) { $$(".tela").forEach(t => t.classList.toggle("on", t.id === id)); }
function telaLogin(msg = "") { clearInterval(timer); mostra("login"); $("#er").textContent = msg; }
$("#f").onsubmit = async e => {
  e.preventDefault(); $("#ok").disabled = true; $("#er").textContent = "";
  const { data, error } = await sb.auth.signInWithPassword({ email: $("#em").value.trim(), password: $("#se").value });
  $("#ok").disabled = false;
  if (error) { $("#er").textContent = "E-mail ou senha incorretos."; return; }
  entrar(data.user.id);
};
async function entrar(uid) {
  const { data, error } = await sb.from("perfis").select("*").eq("user_id", uid).maybeSingle();
  if (error || !data) { await sb.auth.signOut(); return telaLogin("Não achei o seu perfil. Fale com o administrador."); }
  if (!data.ativo) { await sb.auth.signOut(); return telaLogin("Sua conta ainda não foi liberada pelo administrador."); }
  perfil = data; await carregar(); abrir();
  timer = setInterval(tick, 5000);
}
async function sair() { if (sb) await sb.auth.signOut(); perfil = null; if (DEMO) location.href = "./"; else telaLogin(); }
function avatar(p, c = "") { const cl = "av " + c; return p && p.foto ? `<img class="${cl}" src="${esc(p.foto)}" alt="">` : `<span class="${cl} ini">${esc(((p && (p.nome || p.email)) || "?").trim()[0] || "?").toUpperCase()}</span>`; }
function abrir() {
  mostra("app");
  const disp = k => k === "inicio" || ABAS.some(a => a[0] === k && pode(a));
  const prin = PRINCIPAIS.filter(disp), resto = prin.slice(5);
  const B = k => { const S = SECOES[k]; return `<button data-k="${k}" style="--c1:${S.c1};--c2:${S.c2}">${ic(S.ic)}<span>${S.t}</span>${k === "radar" ? '<em class="ct" hidden></em>' : ""}</button>`; };
  $("#app").innerHTML = `<div class="app2">
    <header class="cab">
      <button class="marca2" data-k="inicio" aria-label="Início"><img src="/favicon.png?v=2" alt=""><b>PingPromo<em class="br">BR</em></b></button>
      <nav class="pilulas" id="nav">${prin.map(B).join("")}</nav>
      <div class="cab-d"><span id="rodape"></span><button class="ib" data-a="atualizar" title="Atualizar agora">${ic("refresh")}</button>
        <button class="perfilbtn" data-a="conta" aria-label="Minha conta"><span id="phf"></span><span class="pt"><b id="phn"></b><small id="phr"></small></span></button></div>
    </header>
    <div class="mais" id="mais"><div class="mais-in"><b>Mais coisas</b>${resto.map(k => { const S = SECOES[k]; return `<button data-k="${k}" style="--c1:${S.c1};--c2:${S.c2}"><span class="bolha">${ic(S.ic)}</span><span><b>${S.t}</b><small>${S.o}</small></span></button>`; }).join("")}</div></div>
    <main id="main"></main>
    <nav class="doca" id="tabbar">${prin.slice(0, 5).map(B).join("")}${resto.length ? `<button data-a="mais">${ic("dots")}<span>Mais</span></button>` : ""}</nav>
    <span id="titulo" hidden></span><span id="atu" hidden></span></div><div id="modal"></div><div id="festa"></div>`;
  if (vendo) $("#app").insertAdjacentHTML("afterbegin", `<div class="vendo-f">${ic("user")}<span>Você está vendo a Central como <b>${esc(vendo.nome || vendo.email)}</b>. Só dá pra olhar: nada que você clicar aqui é enviado.</span><button class="btn peq lima" data-a="sairvendo">Voltar pra minha conta</button></div>`);
  if (ouvindo) return abrirOuDesenhar(); ouvindo = true;
  $("#app").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b && !b.dataset.a && b.closest(".cab,.mais,.doca")) { e.stopPropagation(); irPara(b.dataset.k); } else if (!e.target.closest(".mais-in,[data-a=mais]")) fechaMais(); }, true);
  $("#app").addEventListener("click", clique);
  $("#app").addEventListener("input", entrada);
  $("#app").addEventListener("change", entrada);
  abrirOuDesenhar();
}
function cabecalho() {
  $$("#nav button,#tabbar button,#mais button").forEach(b => b.classList.toggle("on", b.dataset.k === (PAI[aba] || aba)));
  $("#phf").innerHTML = avatar(perfil); $("#phn").textContent = String(perfil.nome || "PingPromo").split(/\s+/)[0]; $("#phr").textContent = admin() ? "Administrador" : "Equipe";
  if (admin()) { const on = botOnline(); $("#rodape").innerHTML = `<span class="estado ${on ? "on" : "off"}" title="${on ? "O robô está ligado e postando" : "O robô não dá sinal há mais de 2 minutos"}"><i></i>${on ? "Robô ligado" : "Robô parado"}</span>`; }
  const nr = (achados || []).filter(x => x.status === "pendente").length;
  $$(".ct").forEach(cr => { cr.hidden = !nr; cr.textContent = nr > 99 ? "99+" : nr; });
}
function desenhar() {
  cabecalho();
  const f = { inicio: htmlInicio, resumo: htmlResumo, postar: htmlPostar, timeline: htmlTimeline, ofertas: htmlOfertas, links: htmlLinks, cupons: htmlCupons, radar: htmlRadar, grupos: htmlGrupos, bot: htmlBot, equipe: htmlEquipe, site: htmlSite, lojas: htmlLojas, posts: htmlPosts }[aba] || htmlResumo;
  if (aba === "resumo" || aba === "timeline") aba = "inicio";
  marcaUrl();
  const S = SECOES[PAI[aba] || aba] || SECOES.inicio, m = $("#main"), sub = SUBS[PAI[aba] || aba];
  const topo = aba === "inicio" ? "" : `<header class="tt2"><div><h1>${S.t}</h1><p>${S.o}</p>${sub ? `<div class="subs">${sub.map(([k, t]) => `<button class="${aba === k ? "on" : ""}" data-a="ir" data-k="${k}">${t}</button>`).join("")}</div>` : ""}</div>${aba === "radar" || aba === "ofertas" ? `<button class="btn lima" data-a="ir" data-k="postar">${ic("send")} Postar um link</button>` : ""}</header>`;
  m.className = trocouTela ? "entra" : ""; m.style.setProperty("--c1", S.c1); m.style.setProperty("--c2", S.c2);
  m.innerHTML = topo + `<div class="miolo">${f()}</div>`; trocouTela = false;
  if (aba === "inicio") animaInicio();
  if (aba === "inicio") contar();
  if (aba === "postar") pintaPrevia();
  if (aba === "cupons") pintaCupons();
}
async function tick() {
  if (document.visibilityState !== "visible" || !perfil) return;
  if (aba === "radar" && Date.now() - ultimaAtu < 45000) { await carregaAchados(); if (!document.activeElement || !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) desenhar(); return; }
  if (aba !== "radar" && Date.now() - ultimaAtu < 14000) return; // o carregamento completo é pesado: não a cada 5 s
  const antes = new Set(ofertas.map(o => o.id));
  await carregar(); cabecalho();
  if (aba === "timeline") { pintaFeed(antes); }
  else if (aba === "inicio" || aba === "resumo" || aba === "ofertas" || aba === "links") { if (!document.activeElement || !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) desenhar(); }
  else if (aba === "radar") { if (!document.activeElement || !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) desenhar(); }
  else if (aba === "bot") { if (!document.activeElement || document.activeElement.id !== "bw") desenhar(); }
  else if (aba === "postar") { const e = $("#meus"); if (e) e.innerHTML = htmlMeus(); }
}

/* ---------- peças de gráfico ---------- */
function contar() {
  $$("[data-conta]").forEach(e => { const alvo = Number(e.dataset.conta) || 0;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) { e.textContent = num(alvo); return; }
    const t0 = performance.now(); const passo = t => { const f = Math.min(1, (t - t0) / 800), v = alvo * (1 - Math.pow(1 - f, 3)); e.textContent = num(Number.isInteger(alvo) ? Math.round(v) : Math.round(v * 10) / 10); if (f < 1) requestAnimationFrame(passo); }; requestAnimationFrame(passo); });
}
const CORES = ["#34d399", "#0f766e", "#ffc857", "#38bdf8", "#ff4d5e", "#f472b6"];
function colunas(rotulos, a, b, tA, tB) { // colunas (a) + linha (b)
  const W = 760, H = 220, px = 34, py = 18, n = rotulos.length, maxA = Math.max(3, ...a), maxB = Math.max(3, ...b);
  const bw = (W - 2 * px) / n, xc = i => px + bw * i + bw / 2, yA = v => H - 26 - v / maxA * (H - 26 - py), yB = v => H - 26 - v / maxB * (H - 26 - py);
  const linha = b.map((v, i) => (i ? "L" : "M") + xc(i).toFixed(1) + " " + yB(v).toFixed(1)).join(" ");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(tA)} e ${esc(tB)} por dia"><defs><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f766e"/><stop offset="1" stop-color="#0f766e" stop-opacity=".25"/></linearGradient></defs>
    ${[0, .5, 1].map(f => `<line x1="${px}" x2="${W - px}" y1="${H - 26 - f * (H - 26 - py)}" y2="${H - 26 - f * (H - 26 - py)}" stroke="#33236b" stroke-dasharray="3 5"/><text x="${px - 6}" y="${H - 22 - f * (H - 26 - py)}" fill="#8c7ec0" font-size="10" text-anchor="end">${Math.round(maxA * f)}</text>`).join("")}
    ${a.map((v, i) => `<rect x="${xc(i) - bw * .32}" y="${yA(v)}" width="${bw * .64}" height="${Math.max(0, H - 26 - yA(v))}" rx="4" fill="url(#gb)"><title>${rotulos[i]}: ${v} ${tA}</title></rect>`).join("")}
    <path d="${linha}" fill="none" stroke="#34d399" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${b.map((v, i) => `<circle cx="${xc(i)}" cy="${yB(v)}" r="3.5" fill="#0e0623" stroke="#34d399" stroke-width="2"><title>${rotulos[i]}: ${v} ${tB}</title></circle>`).join("")}
    ${rotulos.map((r, i) => (n <= 10 || i % Math.ceil(n / 10) === 0) ? `<text x="${xc(i)}" y="${H - 8}" fill="#8c7ec0" font-size="10.5" text-anchor="middle">${r}</text>` : "").join("")}</svg>`;
}
function porHora(arr) {
  const W = 760, H = 140, px = 10, n = 24, bw = (W - 2 * px) / n, max = Math.max(3, ...arr);
  return `<svg viewBox="0 0 ${W} ${H}">${arr.map((v, i) => `<rect x="${px + bw * i + 2}" y="${H - 22 - v / max * (H - 36)}" width="${bw - 4}" height="${Math.max(2, v / max * (H - 36))}" rx="3" fill="${v === Math.max(...arr) && v ? "#34d399" : "#0f766e"}" opacity="${v ? 1 : .3}"><title>${i}h: ${v} cliques</title></rect>${i % 3 === 0 ? `<text x="${px + bw * i + bw / 2}" y="${H - 6}" fill="#8c7ec0" font-size="10" text-anchor="middle">${i}h</text>` : ""}`).join("")}</svg>`;
}
function rosca(obj) {
  const e = Object.entries(obj).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 6), tot = e.reduce((a, x) => a + x[1], 0);
  if (!tot) return '<div class="vazio">Sem cliques nesse período</div>';
  let ac = 0; const R = 52, C = 2 * Math.PI * R;
  const arcos = e.map(([k, v], i) => { const f = v / tot, d = `<circle r="${R}" cx="66" cy="66" fill="none" stroke="${CORES[i]}" stroke-width="16" stroke-dasharray="${Math.max(0, f * C - 2).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-ac * C).toFixed(1)}" transform="rotate(-90 66 66)"><title>${esc(k)}: ${v}</title></circle>`; ac += f; return d; }).join("");
  return `<div class="rosca"><svg viewBox="0 0 132 132">${arcos}<text x="66" y="64" fill="#f5f1ff" font-size="22" font-weight="800" text-anchor="middle">${num(tot)}</text><text x="66" y="82" fill="#b0a2d8" font-size="10" text-anchor="middle">cliques</text></svg>
  <div class="leg">${e.map(([k, v], i) => `<div><i style="background:${CORES[i]}"></i>${logo(k, "lg")} ${esc(k)} <span class="meta">· ${Math.round(v / tot * 100)}%</span></div>`).join("")}</div></div>`;
}
function hbarras(obj, fmt = esc) {
  const e = Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, 8), max = Math.max(1, ...e.map(x => x[1]));
  return e.map(([k, v]) => `<div class="hbar"><span>${fmt(k)}</span><div><i style="width:${v / max * 100}%"></i></div><span>${num(v)}</span></div>`).join("") || '<div class="vazio">Sem dados ainda</div>';
}
const delta = (a, b) => { if (!b && !a) return '<span class="dl eq">sem dados</span>'; if (!b) return '<span class="dl up">novo</span>'; const p = Math.round((a - b) / b * 100); return `<span class="dl ${p > 0 ? "up" : p < 0 ? "dn" : "eq"}">${p > 0 ? "▲" : p < 0 ? "▼" : "="} ${Math.abs(p)}% vs. período anterior</span>`; };
function foto(o, tam = "") { return `<div class="foto" style="${o.imagem ? `background-image:url('${esc(o.imagem)}')` : ""}${tam}">${o.imagem ? "" : "sem foto"}</div>`; }

/* ---------- posts programados (1 por dia, rodando) ---------- */
function htmlPosts() {
  const c = pfCfg || { ativo: true, hora: 12, redes: { telegram: true, discord: true, whatsapp: true } }, r = c.redes || {}, ativos = pfs.filter(x => x.ativo);
  const ult = [...pfs].filter(x => x.ultimo_envio).sort((a, b) => new Date(b.ultimo_envio) - new Date(a.ultimo_envio))[0];
  let prox = null; if (ativos.length) { const i = ult ? (ativos.findIndex(x => x.id === ult.id) + 1) % ativos.length : 0; prox = ativos[i < 0 ? 0 : i]; }
  const cfg = `<section class="cx"><div class="cx-h"><h3>${ic("clock")} Quando e onde</h3><button class="btn lima peq" data-a="pfcfg">Salvar</button></div>
    <div class="pf-cfg"><label class="chave lc-sw"><input type="checkbox" id="pfa" ${c.ativo ? "checked" : ""}><span></span><em>Postar sozinho todo dia</em></label>
      <label class="pf-h">Horário <select id="pfh">${Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${h === c.hora ? "selected" : ""}>${String(h).padStart(2, "0")}:00</option>`).join("")}</select></label>
      <div class="pf-r">${[["telegram", "Telegram"], ["discord", "Discord"], ["whatsapp", "WhatsApp"]].map(([k, n]) => `<label><input type="checkbox" data-pfr="${k}" ${r[k] !== false ? "checked" : ""}> ${n}</label>`).join("")}</div></div>
    <p class="cx-p" style="margin-top:12px">${c.ativo && prox ? `Próximo: <b>${esc(prox.titulo)}</b> às ${String(c.hora).padStart(2, "0")}:00.` : "Postagem automática desligada."} Sai 1 por dia, um diferente a cada dia. No WhatsApp o robô te manda pronto pra encaminhar.</p>
    <p class="cx-p">Atalhos no texto: <code>{site}</code> <code>{discord}</code> <code>{whatsapp}</code> <code>{telegram}</code> <code>{canais}</code> (lista os canais do Telegram com link).</p></section>`;
  const card = x => `<article class="pf ${x.ativo ? "" : "off"}" data-pf="${x.id}"><div class="pf-img">${x.imagem ? `<img src="${esc(x.imagem)}" alt="">` : '<span class="sf">sem imagem</span>'}</div>
    <div class="pf-c"><div class="pf-t"><input class="pf-ti" value="${esc(x.titulo)}" maxlength="60"><label class="chave lc-sw"><input type="checkbox" class="pf-at" ${x.ativo ? "checked" : ""}><span></span><em>${x.ativo ? "Ativo" : "Pausado"}</em></label></div>
      <textarea class="pf-tx" rows="9">${esc(x.texto)}</textarea><input class="pf-im" value="${esc(x.imagem || "")}" placeholder="Link da imagem (opcional)">
      <div class="pf-a"><span class="meta">${x.ultimo_envio ? "Último envio " + rel(x.ultimo_envio) : "Ainda não foi enviado"}</span><span style="flex:1"></span>
        <button class="btn peq" data-a="pfsobe" data-i="${x.id}" title="Subir na ordem">↑</button><button class="btn peq" data-a="pfdesce" data-i="${x.id}" title="Descer na ordem">↓</button>
        <button class="btn peq perigo" data-a="pfdel" data-i="${x.id}">Excluir</button><button class="btn peq" data-a="pfsalva" data-i="${x.id}">Salvar</button><button class="btn peq lima" data-a="pfenvia" data-i="${x.id}">${ic("send")} Enviar agora</button></div></div></article>`;
  return cfg + `<div class="pfs">${pfs.map(card).join("")}</div><button class="add-pessoa pf-novo" data-a="pfnovo"><span>+</span><b>Novo post</b><small>Texto, imagem e pronto: entra na rodada.</small></button>`;
}
async function acaoPost(d) {
  const el = d.i ? document.querySelector(`[data-pf="${d.i}"]`) : null, v = q => el && el.querySelector(q);
  if (DEMO) return toast("Modo demonstração: nada foi salvo.");
  if (d.a === "pfcfg") { const redes = {}; $$("[data-pfr]").forEach(x => redes[x.dataset.pfr] = x.checked); const r = await sb.from("posts_fixos_cfg").update({ ativo: $("#pfa").checked, hora: Number($("#pfh").value), redes }).eq("id", 1); if (r.error) return toast("Erro: " + r.error.message); await carregar(); desenhar(); return toast("Salvo"); }
  if (d.a === "pfnovo") { const r = await sb.from("posts_fixos").insert({ titulo: "Novo post", texto: "Escreva o texto aqui.", ordem: (pfs.length ? Math.max(...pfs.map(x => x.ordem)) : 0) + 1, ativo: false }); if (r.error) return toast("Erro: " + r.error.message); await carregar(); desenhar(); return toast("Criado (pausado). Escreva e ative."); }
  if (d.a === "pfsalva") { const r = await sb.from("posts_fixos").update({ titulo: v(".pf-ti").value.trim() || "Post", texto: v(".pf-tx").value, imagem: v(".pf-im").value.trim() || null, ativo: v(".pf-at").checked }).eq("id", d.i); if (r.error) return toast("Erro: " + r.error.message); await carregar(); desenhar(); return toast("Salvo"); }
  if (d.a === "pfdel") { if (!confirm("Excluir esse post? Não dá pra desfazer.")) return; const r = await sb.from("posts_fixos").delete().eq("id", d.i); if (r.error) return toast("Erro: " + r.error.message); await carregar(); desenhar(); return toast("Excluído"); }
  if (d.a === "pfsobe" || d.a === "pfdesce") { const i = pfs.findIndex(x => String(x.id) === d.i), j = d.a === "pfsobe" ? i - 1 : i + 1; if (j < 0 || j >= pfs.length) return; const A = pfs[i], B = pfs[j];
    await sb.from("posts_fixos").update({ ordem: B.ordem === A.ordem ? A.ordem + (j > i ? 1 : -1) : B.ordem }).eq("id", A.id); await sb.from("posts_fixos").update({ ordem: A.ordem }).eq("id", B.id); await carregar(); return desenhar(); }
  if (d.a === "pfenvia") { if (!confirm("Mandar esse post agora em todos os canais marcados?")) return; const id = await pedido("post_fixo", { id: Number(d.i) }); if (!id) return; toast("Enviando…"); const r = await esperaCmd(id, 120); toast(r ? (r.resultado || "Pronto").split("\n")[0] : "O robô não respondeu. Ele está ligado?"); await carregar(); return desenhar(); }
}

/* ---------- minhas lojas (cadastro de afiliado da equipe) ---------- */
const LOJAS_CAD = [
  { k: "shopee", n: "Shopee", logo: "Shopee", campos: [["app_id", "AppID (só números)"], ["secret", "Senha da API (Secret)"]], dica: "No Shopee Afiliados: Ferramentas → API aberta. Com as chaves, o robô gera o link de afiliado sozinho e mostra suas vendas." },
  { k: "aliexpress", n: "AliExpress", logo: "AliExpress", campos: [["key", "App Key"], ["secret", "App Secret"], ["tracking", "Tracking ID (opcional)"]], dica: "No AliExpress Portals: Ferramentas → API. Com as chaves, o robô gera o link de afiliado sozinho." },
  { k: "amazon", n: "Amazon", logo: "Amazon", campos: [["tag", "Tag de associado (termina em -20)"]], dica: "No Associados Amazon, a tag aparece no canto de cima (ex.: maria-20)." },
  { k: "ml", n: "Mercado Livre", logo: "Mercado Livre", campos: [], dica: "O Mercado Livre não tem chave: você gera o seu link no site de afiliados e cola no Postar. O administrador precisa autorizar uma vez." }];
function htmlLojas() {
  const me = perfil.pessoa_id, st = cads[me];
  if (!me) return `<div class="vazio-g">${ic("cart")}<b>Sua conta ainda não tem o ID do Telegram</b><small>Peça pro administrador colocar o seu ID na tela Equipe. Sem ele o robô não sabe que a oferta é sua.</small></div>`;
  if (!st && !cadPedido && !DEMO) { cadPedido = true; pedido("cadastro", { ver: true }).then(id => id && esperaCmd(id, 60)).then(() => carregar()).then(() => aba === "lojas" && desenhar()); }
  const d = st || { tem: [], com_chave: [] }, tem = new Set(d.tem || []), chave = new Set(d.com_chave || []);
  return `<div class="lojas-g">${LOJAS_CAD.map(L => { const on = tem.has(L.k);
    const selo = L.k === "ml" ? (d.ml_liberado ? '<span class="tg ok">Autorizado</span>' : on ? '<span class="tg">Esperando o administrador</span>' : "") : (chave.has(L.k) ? '<span class="tg ok">Chave guardada ✔</span>' : on ? '<span class="tg">Sem chave</span>' : "");
    return `<article class="loja-c ${on ? "on" : ""}" data-loja="${L.k}"><div class="lc-cab"><span class="lc-logo">${logo(L.logo)}</span><div><b>${L.n}</b>${selo}</div>
      <label class="chave lc-sw"><input type="checkbox" data-cadk="${L.k}" ${on ? "checked" : ""}><span></span><em>Sou afiliado</em></label></div>
      <div class="lc-corpo">${L.campos.map(([c, t]) => `<label class="lc-campo"><span>${t}</span><input data-cadc="${L.k}.${c}" autocomplete="off" spellcheck="false" placeholder="${chave.has(L.k) ? "já guardada — deixe vazio pra manter" : ""}"></label>`).join("")}<p class="meta">${L.dica}</p></div></article>`; }).join("")}</div>
    <div class="aviso-cad">${ic("check")} As chaves vão direto pro computador do robô e são apagadas do pedido na hora. Ninguém da equipe vê.</div>
    <div class="salvar-fixo"><button class="btn perigo" data-a="cadapagar">Apagar minhas chaves</button><button class="btn lima" data-a="cadsalvar">Salvar minhas lojas</button></div>`;
}
async function salvaLojas(apagar) {
  if (apagar && !confirm("Apagar todas as suas chaves? As lojas marcadas continuam.")) return;
  const tem = [...document.querySelectorAll("[data-cadk]")].filter(x => x.checked).map(x => x.dataset.cadk), payload = { tem };
  if (apagar) payload.apagar = true;
  else document.querySelectorAll("[data-cadc]").forEach(x => { const [l, c] = x.dataset.cadc.split("."); const v = x.value.trim(); if (v && tem.includes(l)) (payload[l] = payload[l] || {})[c] = v; });
  toast(apagar ? "Apagando…" : "Salvando… o robô vai testar as chaves");
  const id = await pedido("cadastro", payload); if (!id) return;
  const r = await esperaCmd(id, 120);
  if (!r) return toast("O robô não respondeu. Ele está ligado?");
  alert((r.resultado || "Pronto.").replace(/\\n/g, "\n"));
  await carregar(); desenhar();
}

/* ---------- resumo ---------- */
function festa() {
  const box = $("#festa"); if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cores = ["#34d399", "#5eead4", "#38bdf8", "#f472b6", "#ffb020"];
  for (let i = 0; i < 70; i++) { const q = document.createElement("i"); q.style.cssText = `left:${50 + (Math.random() - .5) * 30}%;background:${cores[i % cores.length]};--dx:${(Math.random() - .5) * 900}px;--dy:${-200 - Math.random() * 500}px;--r:${Math.random() * 720}deg;animation-delay:${Math.random() * .15}s`; box.appendChild(q); setTimeout(() => q.remove(), 1800); }
}
function htmlResumo() {
  const p = filtro.per, cL = log.filter(c => dentro(c.em, p)), cA = log.filter(c => dentro(c.em, p, p));
  const oP = ofertas.filter(o => dentro(o.criado_em, p)), oA = ofertas.filter(o => dentro(o.criado_em, p, p));
  const ativas = ofertas.filter(o => o.status === "ativa").length, esg = ofertas.filter(o => o.status === "esgotada" && o.motivo !== "golpe").length, golpes = ofertas.filter(o => o.motivo === "golpe").length;
  const dias = [], rot = []; for (let i = Math.min(p, 30) - 1; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5); dias.push(d.toDateString()); rot.push(dataCurta(d)); }
  const cd = dias.map(d => cL.filter(c => new Date(c.em).toDateString() === d).length), pd = dias.map(d => oP.filter(o => new Date(o.criado_em).toDateString() === d).length);
  const hrs = Array(24).fill(0); cL.forEach(c => { hrs[new Date(c.em).getHours()]++; });
  const porLoja = {}; cL.forEach(c => { porLoja[c.loja || "?"] = (porLoja[c.loja || "?"] || 0) + 1; });
  const porPessoa = {}; cL.forEach(c => { const n = nomeDe(c.pessoa || "dono"); porPessoa[n] = (porPessoa[n] || 0) + 1; });
  const cliqOf = {}; cL.forEach(c => { cliqOf[c.oferta_id] = (cliqOf[c.oferta_id] || 0) + 1; });
  const top = Object.entries(cliqOf).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, n]) => [ofertas.find(o => o.id === id), n]).filter(x => x[0]);
  const lojas = {}; oP.forEach(o => { const l = o.loja || "?"; (lojas[l] = lojas[l] || { p: 0, c: 0 }).p++; }); cL.forEach(c => { const l = c.loja || "?"; (lojas[l] = lojas[l] || { p: 0, c: 0 }).c++; });
  const G = ganhosDe(p), semLog = log.length === 0 ? '<p class="meta">O gráfico por dia começa a encher agora: o registro de cada clique foi ligado recentemente.</p>' : "";
  const K = (t, v, ico, extra) => `<div class="card kpi"><span class="ico">${ic(ico)}</span><b data-conta="${v}">0</b><span>${t}</span>${extra || ""}</div>`;
  const kp = [K("cliques", cL.length, "click", delta(cL.length, cA.length)), K("ofertas postadas", oP.length, "send", delta(oP.length, oA.length))];
  if (admin() && G.ok) kp.push(K("vendas Shopee dos links PingPromoBR", G.pp.n, "cart", delta(G.pp.n, G.ppA.n) + `<span class="meta">conta toda: ${G.sh.n}</span>`), K("comissão Shopee dos links PingPromoBR (R$)", G.pp.v, "cash", delta(G.pp.v, G.ppA.v) + `<span class="meta">conta toda: ${brl(G.shopee)}</span>`));
  else kp.push(K("ofertas no ar agora", ativas, "check", `<span class="meta">${esg} esgotadas</span>`));
  kp.push(K("marcadas como golpe", golpes, "warn"));
  const V = admin() ? htmlVendas(G) : null, linha = (n, h) => `<div class="gn" style="--n:${n}">${h}</div>`;
  const topH = `<div class="card"><h3>Ofertas que mais deram clique</h3>${top.map(([o, n]) => `<div class="rank">${foto(o)}<div style="min-width:0"><b title="${esc(o.nome)}">${esc(o.nome)}</b><span class="meta">${logo(o.loja)} ${esc(o.loja)} · ${brl(o.preco)}</span></div><b style="color:var(--lima)">${n}</b></div>`).join("") || '<div class="vazio">Sem cliques nesse período</div>'}</div>`;
  const desemp = `<div class="card"><h3>Desempenho por loja</h3><div class="scroll"><table><tr><th>Loja</th><th class="n">Postadas</th><th class="n">Cliques</th><th class="n">Média</th></tr>${Object.entries(lojas).sort((a, b) => b[1].c - a[1].c).map(([l, v]) => `<tr><td>${logo(l)} ${esc(l)}</td><td class="n">${v.p}</td><td class="n">${v.c}</td><td class="n">${v.p ? (v.c / v.p).toFixed(1) : "–"}</td></tr>`).join("") || '<tr><td colspan="4" class="vazio">Sem dados</td></tr>'}</table></div></div>`;
  const rowC = admin() ? linha(3, desemp + V.loja + `<div class="card"><h3>Cliques por pessoa</h3>${hbarras(porPessoa)}</div>`) : linha(1, desemp);
  return `<div class="barra"><div class="seg">${[[1, "Hoje"], [7, "7 dias"], [14, "14 dias"], [30, "30 dias"]].map(([v, t]) => `<button data-a="per" data-v="${v}" class="${p === v ? "on" : ""}">${t}</button>`).join("")}</div>
    <span class="meta">Os números abaixo valem para ${p === 1 ? "hoje" : "os últimos " + p + " dias"}.</span></div>
    ${linha(kp.length, kp.join(""))}
    ${linha(1, `<div class="card graf"><h3>Postagens (colunas) e cliques (linha) por dia</h3>${colunas(rot, pd, cd, "postagens", "cliques")}${semLog}</div>`)}
    ${linha(3, `<div class="card"><h3>Cliques por loja</h3>${rosca(porLoja)}</div><div class="card graf"><h3>Horário em que mais clicam</h3>${porHora(hrs)}<p class="meta" style="margin:6px 0 0">Bom pra escolher a hora de postar.</p></div>` + topH)}
    ${rowC}
    ${admin() ? linha(1, V.graf(rot, dias)) : ""}`;
}

/* ---------- vendas (relatórios das lojas) ---------- */
function ganhosDe(p) {
  const g = cfg.ganhos; if (!g || !g.pessoas) return { ok: false };
  const soma = (loja, dias, ini, pessoa) => { let n = 0, v = 0, tem = false;
    Object.entries(g.pessoas).forEach(([pe, it]) => { if (pessoa && pe !== pessoa) return; const d = it[loja]; if (!d) return; tem = true;
      Object.entries(d).forEach(([dia, [q, c]]) => { if (dentro(dia + "T12:00:00", dias, ini)) { n += q; v += c; } }); }); return { n, v: Math.round(v * 100) / 100, tem }; };
  const pp = soma("shopee_pp", p, 0), ppA = soma("shopee_pp", p, p), sh = soma("shopee", p, 0), shA = soma("shopee", p, p), al = soma("aliexpress", p, 0), alA = soma("aliexpress", p, p), kb = soma("kabum", p, 0), kbA = soma("kabum", p, p);
  const moeda = Object.values(g.pessoas).map(x => x.moeda_ali).find(Boolean) || "USD";
  return { ok: true, em: g.em, g, soma, pp, ppA, sh, al, kb, vendas: sh.n + al.n + kb.n, vendasAnt: shA.n + alA.n + kbA.n, shopee: sh.v, shopeeAnt: shA.v, ali: al.v, aliAnt: alA.v, moeda };
}
function htmlVendas(G) {
  if (!G.ok) { const m = '<div class="card"><h3>Vendas e comissão</h3><div class="faixa info">Ainda sem dados. Reinicie o bot: ele lê as vendas da Shopee e do AliExpress sozinho e atualiza a cada 15 minutos.</div></div>'; return { loja: m, graf: () => m }; }
  const p = filtro.per, g = G.g, sm = G.moeda === "USD" ? "US$" : G.moeda;
  const pessoas = Object.keys(g.pessoas).map(pe => [pe === "dono" ? "Você" : (equipe.find(x => x.pessoa_id === pe) || {}).nome || "ID " + pe, G.soma("shopee", p, 0, pe), G.soma("aliexpress", p, 0, pe), G.soma("kabum", p, 0, pe)]);
  const loja = `<div class="card"><h3>Comissão por loja</h3><div class="scroll"><table><tr><th>Loja</th><th class="n">Vendas</th><th class="n">Comissão</th></tr>
    <tr><td>${logo("Shopee")} Shopee · links PingPromoBR</td><td class="n">${G.pp.n}</td><td class="n">${G.sh.tem ? brl(G.pp.v) : "–"}</td></tr>
    <tr><td>${logo("Shopee")} Shopee · conta toda</td><td class="n">${G.sh.n}</td><td class="n">${G.sh.tem ? brl(G.shopee) : "–"}</td></tr>
    <tr><td>${logo("AliExpress")} AliExpress</td><td class="n">${G.al.n}</td><td class="n">${G.al.tem ? sm + " " + G.ali.toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "–"}</td></tr>
    <tr><td>${logo("KaBuM")} KaBuM · Awin</td><td class="n">${G.kb.n}</td><td class="n">${G.kb.tem ? brl(G.kb.v) : "–"}</td></tr></table></div>
    <h3 class="t" style="margin-top:14px">Por pessoa</h3>${pessoas.map(([n, sh, al, kb]) => `<div class="hbar" style="grid-template-columns:1fr auto"><span>${esc(n)}</span><span>${sh.n + al.n + kb.n} vendas · ${brl(sh.v + kb.v)}${al.tem ? " + " + sm + " " + al.v.toFixed(2) : ""}</span></div>`).join("")}
    <p class="meta">Mercado Livre, Amazon e Terabyte não têm relatório automático. A KaBuM vem da Awin (aparece "–" até o token da Awin ser ligado no bot). Na Shopee, os links postados a partir de agora levam a marca do PingPromo e são somados à parte; "conta toda" inclui qualquer outro link da pessoa. Comissão estimada. Atualizado ${rel(G.em)}.</p></div>`;
  const graf = (rot, dias) => { const dia = (loja, d) => { const k = new Date(d).toLocaleDateString("sv-SE"); let n = 0, v = 0; Object.values(g.pessoas).forEach(it => { const x = it[loja] && it[loja][k]; if (x) { n += x[0]; v += x[1]; } }); return [n, v]; };
    const ds = dias.map(d => new Date(d)); return `<div class="card graf"><h3>Vendas (colunas) e comissão em R$ (linha, Shopee + KaBuM) por dia</h3>${colunas(rot, ds.map(d => dia("shopee", d)[0] + dia("aliexpress", d)[0] + dia("kabum", d)[0]), ds.map(d => Math.round((dia("shopee", d)[1] + dia("kabum", d)[1]) * 100) / 100), "vendas", "R$")}</div>`; };
  return { loja, graf };
}

/* ---------- filtros / lista de ofertas ---------- */
function filtrar() {
  const b = filtro.busca.toLowerCase();
  let l = ofertas.filter(o => (!b || (o.nome || "").toLowerCase().includes(b) || (o.loja || "").toLowerCase().includes(b)) && (!filtro.loja || o.loja === filtro.loja) &&
    (!filtro.status || (filtro.status === "golpe" ? o.motivo === "golpe" : filtro.status === "esgotada" ? o.status === "esgotada" && o.motivo !== "golpe" : o.status === filtro.status)) && (!filtro.pessoa || pessoasDe(o).includes(filtro.pessoa)));
  const ord = { recentes: (a, c) => new Date(c.criado_em) - new Date(a.criado_em), cliques: (a, c) => cliquesDe(c) - cliquesDe(a), menor: (a, c) => (a.preco || 1e9) - (c.preco || 1e9), desconto: (a, c) => (c.desconto || 0) - (a.desconto || 0) }[filtro.ordem];
  return l.sort(ord);
}
function barraFiltros(ordem) {
  const lojas = [...new Set(ofertas.map(o => o.loja).filter(Boolean))].sort();
  return `<div class="barra"><input type="search" id="fb" placeholder="Buscar por nome ou loja" value="${esc(filtro.busca)}">
    <select id="fl"><option value="">Todas as lojas</option>${lojas.map(l => `<option ${filtro.loja === l ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>
    ${true ? `<select id="fp"><option value="">Todas as pessoas</option>${[...new Set(ofertas.flatMap(pessoasDe))].map(p => `<option value="${esc(p)}" ${filtro.pessoa === p ? "selected" : ""}>${esc(nomeDe(p))}</option>`).join("")}</select>` : ""}
    ${ordem ? `<select id="fo"><option value="recentes">Mais recentes</option><option value="cliques" ${filtro.ordem === "cliques" ? "selected" : ""}>Mais cliques</option><option value="menor" ${filtro.ordem === "menor" ? "selected" : ""}>Menor preço</option><option value="desconto" ${filtro.ordem === "desconto" ? "selected" : ""}>Maior desconto</option></select><button class="btn" data-a="csv">Baixar CSV</button>` : ""}</div>`;
}
function linkPost(m) {
  if (m.plataforma === "t" && /^-100\d+$/.test(m.canal || "")) return `https://t.me/c/${m.canal.slice(4)}/${m.mensagem}`;
  if (m.plataforma === "d") { const sv = ((cfg.grupos || {}).discord || []).find(s => (s.canais || []).some(c => String(c.canal) === String(m.canal))); if (sv) return `https://discord.com/channels/${sv.servidor}/${m.canal}/${m.mensagem}`; }
  return null;
}
function chipsRedes(o) {
  const ms = o.mensagens || []; const tg = ms.filter(m => m.plataforma === "t"), dc = ms.filter(m => m.plataforma === "d");
  const um = (arr, nome, cl) => { if (!arr.length) return ""; const l = linkPost(arr[0]); return l ? `<a class="chip ${cl}" href="${esc(l)}" target="_blank" rel="noopener">${nome} ×${arr.length} ↗</a>` : `<span class="chip ${cl}">${nome} ×${arr.length}</span>`; };
  return um(dc, "Discord", "rx") + um(tg, "Telegram", "az");
}
function botoesOferta(o, peq = true) {
  const golpe = o.motivo === "golpe", fim = o.status === "esgotada", link = (o.links_curtos || [])[0], c = peq ? "btn peq" : "btn";
  return (fim ? (admin() ? `<button class="${c}" data-a="reativar" data-i="${esc(o.id)}">Reativar</button>` : "") + `<button class="${c} lima" data-a="repostar" data-i="${esc(o.id)}">Postar de novo</button>`
    : `<button class="${c} amar" data-a="esgotar" data-i="${esc(o.id)}">Esgotou</button>${admin() ? `<button class="${c} perigo" data-a="golpe" data-i="${esc(o.id)}">É golpe</button>` : ""}`)
    + (link ? `<button class="${c}" data-a="copiar" data-s="${esc(link.slug)}">Copiar link</button>` : "") + (golpe ? "" : `<button class="${c}" data-a="midia" data-i="${esc(o.id)}">Mídia kit</button>`) + (o.link_afiliado ? `<a class="${c} btn" href="${esc(o.link_afiliado)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">Abrir loja ↗</a>` : "");
}
const chipStatus = o => o.motivo === "golpe" ? '<span class="chip golpe">golpe</span>' : o.status === "esgotada" ? `<span class="chip fim">esgotada${o.editada ? "" : " · editando posts…"}</span>` : '<span class="chip ok">no ar</span>';

/* ---------- ao vivo ---------- */
function htmlTimeline() {
  vistos = new Set(ofertas.map(o => o.id));
  return `<div class="barra"><span class="vivo"><i></i>Ao vivo · atualiza a cada 15 segundos</span></div>${barraFiltros(false)}<div id="feed" class="feed">${htmlFeed(new Set())}</div>`;
}
function itemFeed(o, nova) {
  const golpe = o.motivo === "golpe", fim = o.status === "esgotada", cl = cliquesDe(o);
  return `<div class="item ${golpe ? "golpe" : fim ? "fim" : "no"} ${nova ? "nova" : ""}">${foto(o)}<div style="min-width:0">
    <div class="meta">${hora(o.criado_em)} · ${rel(o.criado_em)} · ${logo(o.loja)} ${esc(o.loja || "")} · ${esc(pessoasDe(o).map(nomeDe).join(", "))}</div>
    <h4>${esc(o.nome)}</h4><div class="pr">${brl(o.preco)}${o.preco_antigo ? `<s>${brl(o.preco_antigo)}</s>` : ""}${o.desconto ? ` <span class="chip ok">-${o.desconto}%</span>` : ""}</div>
    <div style="margin:6px 0 2px">${chipStatus(o)}${chipsRedes(o)}<span class="chip">${cl} clique${cl === 1 ? "" : "s"}</span>${o.cupom ? `<span class="chip fim">cupom ${esc(o.cupom)}</span>` : ""}</div>
    <div class="acoes">${botoesOferta(o)}</div></div></div>`;
}
function htmlFeed(novas) {
  const l = filtrar(), v = l.slice(0, mostrarTL); let d = "", out = "";
  v.forEach(o => { const k = diaTxt(o.criado_em); if (k !== d) { d = k; out += `<div class="dia">${esc(k)}</div>`; } out += itemFeed(o, novas.has(o.id)); });
  if (!v.length) return '<div class="card vazio">Nenhuma oferta com esse filtro.</div>';
  return out + (l.length > v.length ? `<div class="pag"><button class="btn" data-a="maisTL">Ver mais antigos (${l.length - v.length})</button></div>` : "");
}
function pintaFeed(antes) {
  const e = $("#feed"); if (!e) return;
  const novas = new Set(ofertas.filter(o => !antes.has(o.id) && vistos && !vistos.has(o.id)).map(o => o.id));
  novas.forEach(id => vistos.add(id));
  e.innerHTML = htmlFeed(novas); if (novas.size) toast(`${novas.size} oferta${novas.size > 1 ? "s" : ""} nova${novas.size > 1 ? "s" : ""}`);
}

/* ---------- ofertas (galeria) ---------- */
function htmlOfertas() {
  const todas = filtrar(), P = 30, paginas = Math.max(1, Math.ceil(todas.length / P)); pagOf = Math.min(pagOf, paginas - 1);
  const v = todas.slice(pagOf * P, pagOf * P + P);
  const n = st => ofertas.filter(o => st === "golpe" ? o.motivo === "golpe" : st === "esgotada" ? o.status === "esgotada" && o.motivo !== "golpe" : o.status === "ativa").length;
  const abas = [["", "Todas", ofertas.length], ["ativa", "No ar", n("ativa")], ["esgotada", "Esgotadas", n("esgotada")], ["golpe", "Golpe", n("golpe")]];
  return `<div class="abas-st">${abas.map(([v2, t, q]) => `<button data-a="fstatus" data-v="${v2}" class="${(filtro.status || "") === v2 ? "on" : ""}">${t}<em>${q}</em></button>`).join("")}</div>
    ${barraFiltros(true)}
    <div class="galeria2">${v.map(o => { const cl = cliquesDe(o), fimO = o.status === "esgotada", golpe = o.motivo === "golpe", link = (o.links_curtos || [])[0];
      const desc = o.preco_antigo && o.preco ? Math.round((1 - o.preco / o.preco_antigo) * 100) : 0;
      return `<article class="ofc ${fimO ? "fim" : ""} ${golpe ? "golpe" : ""}">
        <div class="ofc-foto">${o.imagem ? `<img src="${esc(o.imagem)}" alt="" loading="lazy">` : '<span class="sf">sem foto</span>'}<span class="ofc-loja">${logo(o.loja)}</span>${desc > 0 ? `<span class="ofc-desc">-${desc}%</span>` : ""}<span class="ofc-st ${golpe ? "golpe" : fimO ? "fim" : "ok"}">${golpe ? "Golpe" : fimO ? "Esgotou" : "No ar"}</span></div>
        <div class="ofc-c"><h4 title="${esc(o.nome)}">${esc(o.nome)}</h4>
          <div class="ofc-p"><b>${brl(o.preco) || "—"}</b>${o.preco_antigo ? `<s>${brl(o.preco_antigo)}</s>` : ""}</div>
          <div class="ofc-m"><span>${ic("clock")} ${rel(o.criado_em)}</span><span>${ic("click")} ${cl}</span><span title="De quem é o link">${ic("user")} ${esc(pessoasDe(o).map(nomeDe).map(n => String(n).split(" ")[0]).join(", "))}</span></div>
          <div class="ofc-a">${fimO ? `<button class="btn lima peq" data-a="repostar" data-i="${esc(o.id)}">Postar de novo</button>${admin() ? `<button class="btn peq" data-a="reativar" data-i="${esc(o.id)}">Reativar</button>` : ""}`
            : `<button class="btn peq amar" data-a="esgotar" data-i="${esc(o.id)}">Esgotou</button>${link ? `<button class="btn peq" data-a="copiar" data-s="${esc(link.slug)}">${ic("link")} Copiar</button>` : ""}`}
            <details class="mais-of"><summary class="btn peq" aria-label="Mais ações">${ic("dots")}</summary><div class="menu-of">${golpe ? "" : `<button data-a="midia" data-i="${esc(o.id)}">Mídia kit</button>`}${o.link_afiliado ? `<a href="${esc(o.link_afiliado)}" target="_blank" rel="noopener">Abrir na loja ↗</a>` : ""}${!fimO && admin() ? `<button class="perigo" data-a="golpe" data-i="${esc(o.id)}">Marcar como golpe</button>` : ""}<div class="redes-of">${chipsRedes(o)}</div></div></details></div>
        </div></article>`; }).join("") || '<div class="vazio-g" style="grid-column:1/-1">Nenhuma oferta com esse filtro.</div>'}</div>
    <div class="pag"><button class="btn" data-a="ant" ${pagOf === 0 ? "disabled" : ""}>← Anterior</button><span>Página ${pagOf + 1} de ${paginas} · ${todas.length} ofertas</span><button class="btn" data-a="prox" ${pagOf >= paginas - 1 ? "disabled" : ""}>Próxima →</button></div>`;
}
/* ---------- links ---------- */
function htmlLinks() {
  const b = filtro.busca.toLowerCase();
  const l = ofertas.flatMap(o => (o.links_curtos || []).map(k => ({ ...k, o }))).filter(k => !b || k.slug.includes(b) || (k.o.nome || "").toLowerCase().includes(b)).sort((a, c) => (c.cliques || 0) - (a.cliques || 0));
  const tot = l.reduce((a, k) => a + (k.cliques || 0), 0), P = 20, np = Math.max(1, Math.ceil(l.length / P)); pagOf = Math.min(pagOf, np - 1);
  return `<div class="barra"><input type="search" id="fb" placeholder="Buscar link ou oferta" value="${esc(filtro.busca)}"><span class="meta">${l.length} links · ${num(tot)} cliques</span></div>
    <div class="card scroll"><table><tr><th>Link</th><th>Oferta</th><th>Loja</th><th>De quem</th><th class="n">Cliques</th><th></th></tr>${l.slice(pagOf * P, pagOf * P + P).map(k => `<tr><td><code>/o/${esc(k.slug)}</code></td><td>${esc((k.o.nome || "").slice(0, 46))}</td><td>${logo(k.o.loja)}</td><td>${esc(nomeDe(k.pessoa || "dono"))}</td><td class="n">${k.cliques || 0}</td><td><button class="btn peq" data-a="copiar" data-s="${esc(k.slug)}">Copiar</button></td></tr>`).join("") || '<tr><td colspan="6" class="vazio">Nenhum link.</td></tr>'}</table></div>
    <div class="pag"><button class="btn" data-a="ant" ${pagOf === 0 ? "disabled" : ""}>Anterior</button><span>Página ${pagOf + 1} de ${np}</span><button class="btn" data-a="prox" ${pagOf >= np - 1 ? "disabled" : ""}>Próxima</button></div>`;
}

/* ---------- postar ---------- */
const PV = { link: "", cupom: "", estado: "vazio", dados: null, texto: "", pub: null };
let tPrev = null;
const linkOk = s => /^https:\/\/\S{6,}$/.test(s);
function mockPost(d, cupom) {
  return `<div class="mp"><div class="mp-h">${logo(d.loja)}<b>PingPromoBR</b><span class="meta">hoje às ${hora(Date.now())}</span></div>
    <div class="mp-t">${esc(d.nome || "Produto")}</div>
    ${d.imagem ? `<img class="mp-i" src="${esc(d.imagem)}" alt="" style="object-fit:contain">` : '<div class="mp-i">sem foto</div>'}
    <div class="mp-pr">${d.preco ? brl(d.preco) : "Preço não encontrado"}${d.preco_antigo ? `<s>${brl(d.preco_antigo)}</s>` : ""}${d.desconto ? `<span class="desc">-${d.desconto}%</span>` : ""}</div>
    ${d.pagamento ? `<div class="meta" style="color:#949ba4">${esc(d.pagamento)}</div>` : ""}${cupom ? `<div class="mp-c">🎟️ Cupom <b>${esc(cupom)}</b></div>` : ""}
    <div class="mp-l">${esc(d.loja || "")}</div><button class="btn lima" disabled>Ver oferta</button></div>`;
}
function pintaPrevia() {
  const e = $("#pvbox"); if (!e) return;
  let h = "";
  if (PV.estado === "vazio") h = `<div class="cel-vazio">${ic("send")}<b>A prévia aparece aqui</b><small>Cole o link de um produto para ver como o post vai ficar.</small></div>`;
  else if (PV.estado === "espera" || PV.estado === "lendo") h = `<div class="cel-vazio"><span class="spin"></span><b>${PV.estado === "lendo" ? "Lendo o produto…" : "Pronto pra ler…"}</b><small>Leva uns segundos.</small></div>`;
  else if (PV.estado === "erro") h = `<div class="faixa err">Não consegui montar a prévia.<br><span class="meta" style="white-space:pre-wrap">${esc(PV.texto)}</span></div>`;
  else if (PV.dados) h = `${mockPost(PV.dados, PV.cupom || PV.dados.cupom)}<div class="faixa pre">Prévia aproximada. O post real pode ter pequenas diferenças de layout.</div>`;
  else h = `<div class="card"><pre style="white-space:pre-wrap;margin:0" class="meta">${esc(PV.texto)}</pre></div><div class="faixa pre">Prévia em texto (o bot ainda não mandou os detalhes; reinicie o bot pra ativar a prévia completa).</div>`;
  if (PV.pub === "enviando") h += '<div class="faixa info"><span class="spin"></span>Publicando…</div>';
  else if (PV.pub && PV.pub.texto) h += `<div class="faixa ${PV.pub.ok ? "pub" : "err"}">${PV.pub.ok ? "Publicado ✔" : "Não deu certo"}<br><span style="white-space:pre-wrap">${esc(PV.pub.texto)}</span></div>`;
  e.innerHTML = h; const pi = $("#pvinfo"); if (pi) pi.innerHTML = infoProduto();
  const b = $("#bpub"); if (b) b.disabled = !(PV.estado === "pronto" && PV.pub !== "enviando");
}
function agendaPrevia() {
  const l = $("#pl").value.trim(); PV.cupom = $("#pc").value.trim();
  if (l !== PV.link) { clearTimeout(tPrev); PV.link = l; PV.dados = null; PV.pub = null; PV.estado = linkOk(l) ? "espera" : "vazio"; if (linkOk(l)) tPrev = setTimeout(pedirPrevia, 800); }
  pintaPrevia();
}
async function pedirPrevia() {
  const link = PV.link; PV.estado = "lendo"; pintaPrevia();
  const id = await pedido("postar", { link, cupom: PV.cupom, prever: true });
  if (!id) { PV.estado = "erro"; PV.texto = "Não consegui enviar o pedido."; return pintaPrevia(); }
  const r = await esperaCmd(id, 120); if (PV.link !== link) return;
  if (!r || r.status !== "ok") { PV.estado = "erro"; PV.texto = (r && r.resultado) || "O bot não respondeu. Ele está ligado?"; }
  else { PV.estado = "pronto"; PV.dados = r.dados; PV.texto = r.resultado; }
  pintaPrevia();
}
async function publicarPost() {
  if (!confirm("Publicar agora nos grupos e servidores?")) return;
  PV.pub = "enviando"; pintaPrevia();
  const id = await pedido("postar", { link: PV.link, cupom: PV.cupom, prever: false });
  if (!id) { PV.pub = null; return pintaPrevia(); }
  const r = await esperaCmd(id, 300);
  PV.pub = { ok: !!r && r.status === "ok", texto: r ? (r.resultado || "").split("\n").filter(x => /Publicada|Categoria|Discord|erro|Deu/i.test(x)).join("\n") || r.resultado : "O bot não respondeu a tempo." };
  pintaPrevia(); toast(PV.pub.ok ? "Publicado" : "Não deu certo"); await carregaCmds(); const m = $("#meus"); if (m) m.innerHTML = htmlMeus(); carregar();
}
function htmlMeus() {
  const l = cmds.filter(c => c.tipo === "postar" && (c.payload || {}).prever !== true).slice(0, 6);
  const st = c => c.status === "ok" ? ["ok", "Publicado"] : c.status === "erro" ? ["err", "Deu erro"] : ["and", "Enviando…"];
  return l.length ? `<div class="envios">${l.map(c => { const [k, t] = st(c), u = (c.payload || {}).link || ""; let host = ""; try { host = new URL(u).hostname.replace(/^www\./, ""); } catch { }
    return `<div class="envio"><span class="pt-st ${k}"></span><div class="ev-t"><b>${esc(host || "link")}</b><small>${esc(u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 64))}</small></div><span class="ev-s ${k}">${t}</span><span class="ev-h">${hora(c.criado_em)}</span></div>`; }).join("")}</div>`
    : '<div class="vazio-m">Você ainda não publicou nada por aqui.</div>';
}
/* ---------- radar ---------- */
async function acaoRadar(chave, tipo) {
  if (!admin() && tipo === "radar_ignorar") { ocultos.add(chave); try { localStorage.setItem("pp_ocultos", JSON.stringify([...ocultos].slice(-300))); } catch {} achados = achados.filter(a => a.chave !== chave); toast("Ignorado (só pra você)"); return desenhar(); }
  const manual = chave.startsWith("m"), payload = { chave };
  if (tipo === "radar_publicar" && manual) { const l = ($("#rl-" + CSS.escape(chave)) || {}).value || ""; payload.link = l.trim(); if (!payload.link) return toast("Cole o seu link antes"); }
  if (tipo === "radar_publicar" && !confirm("Publicar agora nos grupos e servidores?")) return;
  const a = achados.find(x => x.chave === chave), antes = a ? a.status : null;
  const st = tipo === "radar_publicar" ? "publicada" : "ignorada"; resolvendo.set(chave, { status: st, em: Date.now() });
  if (a) { a.status = st; a.resolvido_em = new Date().toISOString(); desenhar(); } // some na hora e não volta
  toast(tipo === "radar_publicar" ? "Publicando…" : "Ignorado");
  const id = await pedido(tipo, payload);
  if (!id) { resolvendo.delete(chave); if (a) { a.status = antes; desenhar(); } return; }
  const r = await esperaCmd(id, 300);
  if (r && r.status === "ok") toast(tipo === "radar_publicar" ? "Publicado ✔" : "Ignorado");
  else if (r && r.status === "erro") { resolvendo.delete(chave); if (a) a.status = /venceu/i.test(r.resultado || "") ? "vencida" : antes; toast(((r && r.resultado) || "").split("\n").pop().slice(0, 140)); }
  else toast("Ainda publicando… ele não volta para a lista");
  await carregaAchados(); desenhar();
}

/* ---------- cupons ---------- */
const CP = { texto: "", loja: "", ate: "", link: "", tags: [], estado: "", res: "" };
const PARE = new Set(["CUPOM", "CUPONS", "OFF", "PIX", "FRETE", "GRATIS", "GRÁTIS", "ATE", "ATÉ", "COM", "PARA", "VALIDO", "VÁLIDO", "CODIGO", "CÓDIGO", "RESGATE", "USE", "NOVO", "NOVOS", "COMPRA", "COMPRAS", "MINIMO", "MÍNIMO", "DESCONTO", "REAIS", "APP", "SHOPEE", "ALIEXPRESS", "AMAZON", "KABUM", "TERABYTE", "MERCADO", "LIVRE", "HTTPS", "HTTP", "WWW", "COM.BR"]);
function acharCupons(t) {
  const txt = t.trim(); if (!txt) return [];
  const partes = txt.split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
  if (partes.length && partes.every(x => /^[A-Za-z0-9_-]{3,24}$/.test(x))) return [...new Set(partes.map(x => x.toUpperCase()))];
  const ach = new Set();
  for (const m of txt.matchAll(/(?:cupom|c[oó]digo|code|use)\s*[:\-]?\s*`?\*?([A-Za-z0-9_-]{4,24})/gi)) ach.add(m[1].toUpperCase());
  for (const m of txt.matchAll(/\b([A-Z][A-Z0-9_-]{3,23})\b/g)) { const c = m[1]; if (/\d/.test(c) || ach.size === 0) ach.add(c); }
  return [...ach].filter(c => !PARE.has(c) && !/^HTTPS?$/.test(c) && !/^\d+$/.test(c)).slice(0, 40);
}
function lojaDoTexto(t) { const x = t.toLowerCase(); return x.includes("mercado livre") || x.includes("mercadolivre") || x.includes("meli") ? "Mercado Livre" : x.includes("shopee") ? "Shopee" : x.includes("aliexpress") ? "AliExpress" : x.includes("amazon") ? "Amazon" : x.includes("kabum") ? "KaBuM" : x.includes("terabyte") ? "Terabyte" : ""; }
function validadeDoTexto(t) { const m = t.match(/(?:at[eé]|v[aá]lid[oa]s?|vence|expira)\D{0,12}(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/i) || t.match(/\b(\d{1,2}\/\d{1,2})\b/); return m ? m[1] : ""; }
function htmlCupons() {
  return `<div class="dividido"><div class="card form"><h3>Cupons</h3>
    <label>Cole os cupons (separados por vírgula ou linha) ou um textão do canal da loja<textarea id="ct" placeholder="PING10, FRETE20, BEMVINDO&#10;ou cole o texto inteiro">${esc(CP.texto)}</textarea></label>
    <div id="ctags" class="tagbox"></div>
    <label>Loja<select id="cl"><option value="">Escolha a loja</option>${Object.keys(LOGO).map(l => `<option ${CP.loja === l ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <label>Seu link da loja (opcional)<input id="ck" inputmode="url" placeholder="https://…" value="${esc(CP.link)}"></label>
    <label>Valem até (opcional)<input id="ca" placeholder="ex.: 31/12" value="${esc(CP.ate)}"></label>
    <div class="acoes"><button class="btn" data-a="cupprevia">Ver prévia do bot</button><button class="btn lima" id="cpub" data-a="cuppub" disabled>Publicar cupons</button></div></div>
    <div><div id="cprev"></div><h3 class="t" style="margin-top:18px">Últimos pedidos de cupom</h3><div id="cres">${htmlCupRes()}</div></div></div>`;
}
function htmlCupRes() { const l = cmds.filter(c => c.tipo === "cupons").slice(0, 5); return l.length ? l.map(c => `<div class="card" style="margin-bottom:8px;padding:12px"><span class="chip ${c.status === "ok" ? "ok" : c.status === "erro" ? "golpe" : "fim"}">${c.status}</span> <span class="meta">${hora(c.criado_em)}</span><pre class="meta" style="white-space:pre-wrap;margin:6px 0 0;font:12px/1.4 ui-monospace,monospace">${esc((c.resultado || "").slice(0, 600))}</pre></div>`).join("") : '<div class="meta">Nada ainda.</div>'; }
function pintaCupons() {
  const t = $("#ctags"); if (!t) return;
  t.innerHTML = CP.tags.map((c, i) => `<span class="tag">${esc(c)}<button data-a="rmtag" data-i="${i}" aria-label="Tirar ${esc(c)}">✕</button></span>`).join("") || '<span class="meta">Os códigos achados aparecem aqui.</span>';
  const e = $("#cprev"); if (!e) return;
  e.innerHTML = CP.tags.length ? `<div class="mp"><div class="mp-h">${CP.loja ? logo(CP.loja) : ""}<b>PingPromoBR</b><span class="meta">cupons</span></div><div class="mp-t">${CP.loja ? "Cupons " + esc(CP.loja) : "Cupons"}</div>
    ${CP.tags.map(c => `<div class="mp-c" style="margin:3px 6px 3px 0">🎟️ <b>${esc(c)}</b></div>`).join("")}${CP.ate ? `<div class="mp-l">Válidos até ${esc(CP.ate)}</div>` : ""}${CP.link ? `<div class="mp-l">${esc(CP.link)}</div>` : ""}<button class="btn lima" disabled>Ver cupons</button></div><div class="faixa pre">Prévia aproximada. Use "Ver prévia do bot" pra ver exatamente como o bot leu.</div>` : '<div class="card vazio">Cole os cupons e a prévia aparece aqui.</div>';
  if ($("#cpub")) $("#cpub").disabled = !(CP.tags.length && CP.loja);
}
function lerCupons(fromText) {
  CP.texto = $("#ct").value; if (fromText) { CP.tags = acharCupons(CP.texto); const l = lojaDoTexto(CP.texto); if (l) { CP.loja = l; $("#cl").value = l; } const v = validadeDoTexto(CP.texto); if (v && !$("#ca").value) { CP.ate = v; $("#ca").value = v; } }
  CP.loja = $("#cl").value; CP.link = $("#ck").value.trim(); CP.ate = $("#ca").value.trim(); pintaCupons();
}
async function enviaCupons(prever) {
  if (!CP.tags.length || !CP.loja) return toast("Cole os cupons e escolha a loja");
  if (!prever && !confirm(`Publicar ${CP.tags.length} cupom(ns) da ${CP.loja}?`)) return;
  const bloco = /[,;\n]/.test(CP.texto.trim()) && CP.texto.trim().split(/[,;\n]+/).every(x => /^[A-Za-z0-9_-]{3,24}$/.test(x.trim())) ? CP.tags.join("\n") : CP.texto;
  const id = await pedido("cupons", { texto: bloco, loja: CP.loja, link: CP.link, ate: CP.ate, prever }); if (!id) return;
  $("#cres").innerHTML = '<div class="card vazio"><span class="spin"></span>O bot está lendo…</div>';
  const r = await esperaCmd(id, 300); await carregaCmds(); $("#cres").innerHTML = htmlCupRes();
  toast(r && r.status === "ok" ? (prever ? "Prévia pronta" : "Cupons publicados") : "Não deu certo");
}

/* ---------- grupos ---------- */
function listaGrupos() {
  const g = cfg.grupos || {}; const out = [];
  (g.telegram || []).forEach(t => out.push({ k: "t:" + t.id, rede: "t", foto: t.foto, nome: t.titulo, d: t, ref: { rede: "t", id: t.id }, canal: String(t.id) }));
  (g.discord || []).forEach(s => (s.canais || []).forEach(c => out.push({ k: `d:${s.servidor}:${c.canal}`, rede: "d", foto: s.icone, nome: "#" + c.nome, sub: s.nome, d: c, ref: { rede: "d", servidor: s.servidor, canal: c.canal }, canal: String(c.canal) })));
  return out;
}
let gRede = "t", gServ = null;
const avG = (url, rede, nome, extra = "", st = "") => { const letra = esc((nome.replace("#", "")[0] || "?").toUpperCase()), cl = `av ${extra} ${rede === "t" ? "tg" : "dc"} ini`;
  return url ? `<img class="av ${extra}" src="${esc(url)}" alt="" referrerpolicy="no-referrer" style="${st}" data-fb="${cl}" data-letra="${letra}">` : `<span class="${cl}" style="${st}">${letra}</span>`; };
document.addEventListener("error", e => { const t = e.target; if (t && t.tagName === "IMG" && t.dataset.fb) { const sp = document.createElement("span"); sp.className = t.dataset.fb; sp.setAttribute("style", t.getAttribute("style") || ""); sp.textContent = t.dataset.letra; t.replaceWith(sp); } }, true);
function perfilGrupo(s, g) {
  const of = ofertas.filter(o => (o.mensagens || []).some(m => String(m.canal) === s.canal)), d = s.d;
  const primeiro = of.length ? of[of.length - 1].criado_em : null, ultimo = of.length ? of[0].criado_em : null, nichos = g.nichos || {};
  return `<div class="perfil"><div class="card lado">${avG(s.foto, s.rede, s.nome, "g", "font-size:36px")}
    <b style="font-size:18px">${esc(s.nome)}</b><span class="meta">${s.rede === "t" ? "Grupo do Telegram" : "Canal do Discord" + (s.sub ? " · " + esc(s.sub) : "")}</span>
    <span class="pill ${d.pausado ? "off" : "on"}"><i></i>${d.pausado ? "Pausado" : "Postando"}</span>
    <div class="stat"><div><b>${of.length}</b><span class="meta">posts</span></div><div><b>${of.reduce((a, o) => a + cliquesDe(o), 0)}</b><span class="meta">cliques</span></div></div>
    <div class="meta" style="text-align:left;width:100%">${primeiro ? `No bot desde ${dataCurta(primeiro)} (primeiro post)<br>Último post ${rel(ultimo)}<br>` : "Ainda sem posts registrados<br>"}Ritmo: ${d.freq ? d.freq + " por hora" : "padrão (" + (g.padrao ? g.padrao.por_hora : "?") + " por hora)"}<br>Horário: ${d.inicio != null ? d.inicio + "h" : "padrão"} – ${d.fim != null ? d.fim + "h" : "padrão"}</div>
    <div class="nichos">${(d.nichos || []).map(n => `<span class="chip rx">${esc(nichos[n] || n)}</span>`).join("") || '<span class="meta">Sem assuntos escolhidos</span>'}</div></div>
    <div class="card form" data-ref='${esc(JSON.stringify(s.ref))}' id="gcfg"><h3>Configurações</h3>
    <label>Assuntos que esse grupo recebe</label><div class="nichos">${Object.entries(nichos).map(([k, n]) => `<label><input type="checkbox" data-n="${esc(k)}" ${(d.nichos || []).includes(k) ? "checked" : ""}>${esc(n)}</label>`).join("")}</div>
    <div class="grade g3"><label>Posts por hora (0 = padrão)<input type="number" min="0" max="60" data-f="freq" value="${d.freq || 0}"></label>
    <label>Começa às (hora)<input type="number" min="0" max="23" data-f="inicio" value="${d.inicio ?? ""}" placeholder="padrão"></label>
    <label>Termina às (hora)<input type="number" min="0" max="23" data-f="fim" value="${d.fim ?? ""}" placeholder="padrão"></label></div>
    <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-f="pausado" ${d.pausado ? "checked" : ""}> Pausar esse grupo</label>
    <div class="acoes"><button class="btn lima" data-a="salvargrupo">Salvar no bot</button></div><div id="gres"></div></div></div>`;
}

function htmlGrupos() {
  const g = cfg.grupos; if (!g) return '<div class="cx"><p class="vazio-p">Ainda sem dados. Reinicie o robô no PC e atualize.</p></div>';
  const L = listaGrupos(); if (!selG || !L.some(x => x.k === selG)) selG = L[0] && L[0].k; const s = L.find(x => x.k === selG);
  const blocos = [["Telegram", L.filter(x => x.rede === "t")], ...(g.discord || []).map(sv => ["Discord · " + sv.nome, L.filter(x => x.rede === "d" && x.k.startsWith("d:" + sv.servidor + ":"))])].filter(b => b[1].length);
  const lista = `<section class="cx gr-l"><div class="cx-h"><h3>Grupos e canais</h3><span class="meta">${L.length}</span></div>${blocos.map(([t, it]) => `<div class="gr-b"><small>${esc(t)}</small>${it.map(x => `<button class="gr-i ${x.k === selG ? "on" : ""}" data-a="selg" data-k="${esc(x.k)}">${avG(x.foto, x.rede, x.nome)}<span>${esc(x.nome)}</span><i class="pt-st ${x.d && x.d.pausado ? "err" : "ok"}"></i></button>`).join("")}</div>`).join("")}
    <p class="cx-p" style="margin-top:12px">WhatsApp entra aqui quando existir.</p></section>`;
  return `<div class="gr2">${lista}<div>${s ? perfilGrupo(s, g) : '<div class="cx"><p class="vazio-p">Escolha um grupo.</p></div>'}</div></div>`;
}

/* ---------- bot ---------- */
function botOnline() { const t = cfg.heartbeat_em; return !!t && Date.now() - new Date(t).getTime() < 120000; }
function htmlBotStat() {
  const on = botOnline(), h = cfg.heartbeat || {};
  return `<span class="pill ${on ? "on" : "off"}"><i></i>${on ? "Online" : "Sem sinal"}</span><div class="meta" style="text-align:left;width:100%">${cfg.heartbeat_em ? "Último sinal " + rel(cfg.heartbeat_em) : "Ainda sem sinal: reinicie o bot no PC."}<br>Telegram: ${h.telegram ? "conectado" : "desligado"}<br>${h.ocupado ? "Trabalhando num pedido agora" : "Livre"}</div>`;
}
function htmlAudit() {
  const l = cmds.filter(c => c.tipo === "postar" && (c.payload || {}).prever !== true);
  if (!l.length) return '<div class="vazio">Nenhum post feito pela Central ainda.</div>';
  return l.map(c => { const p = equipe.find(x => x.pessoa_id === c.pessoa) || (c.pessoa === "dono" ? perfil : null), d = c.dados || {}, enviado = (c.payload || {}).link || "";
    const mesmo = d.link && enviado && d.link !== enviado;
    return `<div class="post">${avatar(p)}<div class="pc"><div class="meta"><b>${esc(nomeDe(c.pessoa))}</b> · ${diaTxt(c.criado_em)} ${hora(c.criado_em)} · ${d.loja ? logo(d.loja) + " " + esc(d.loja) : ""}</div>
      <div class="pnome">${esc(d.nome || "(produto não lido)")}</div>${d.preco ? `<div class="pr">${brl(d.preco)}${d.preco_antigo ? `<s>${brl(d.preco_antigo)}</s>` : ""}${d.desconto ? ` <span class="chip ok">-${d.desconto}%</span>` : ""}</div>` : ""}
      <div class="lk"><span class="meta">Link enviado</span><a href="${esc(enviado)}" target="_blank" rel="noopener">${esc(enviado)}</a></div>
      ${d.link ? `<div class="lk"><span class="meta">Link de afiliado usado</span><a href="${esc(d.link)}" target="_blank" rel="noopener">${esc(d.link)}</a></div>` : ""}
      ${c.status === "erro" ? `<div class="faixa err">${esc((c.resultado || "").slice(0, 200))}</div>` : ""}</div>
      ${foto(d, "width:72px;height:72px;flex:none")}<span class="chip ${c.status === "ok" ? "ok" : c.status === "erro" ? "golpe" : "fim"}">${c.status === "ok" ? "publicado" : c.status}</span></div>`; }).join("");
}
/* ---------- v35: visual de painel de empresa ---------- */
const diasAtras = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
function serie7(arr, campo) { const out = []; for (let i = 6; i >= 0; i--) { const a = diasAtras(i), b = diasAtras(i - 1); out.push(arr.filter(x => { const t = new Date(x[campo]); return t >= a && t < b; }).length); } return out; }
function spark(v, cor) { const W = 120, H = 44, mx = Math.max(1, ...v), pts = v.map((y, i) => [i * W / (v.length - 1), H - 4 - (y / mx) * (H - 10)]);
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sg${cor.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cor}" stop-opacity=".28"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W} ${H} L0 ${H} Z" fill="url(#sg${cor.slice(1)})"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`; }
function kpi(icone, cor, rot, val, sub, serie) { return `<div class="kpi2" style="--k:${cor}"><div class="k2-t"><span class="k2-i">${ic(icone)}</span>${rot}</div><div class="k2-v"><b>${val}</b>${serie ? spark(serie, cor) : ""}</div><div class="k2-s">${sub}</div></div>`; }
function variacao(h, o) { if (!o && !h) return '<span class="neutro">igual a ontem</span>'; if (!o) return '<span class="sobe">↑ novo hoje</span>'; const p = Math.round((h - o) / o * 100); return p === 0 ? '<span class="neutro">igual a ontem</span>' : `<span class="${p > 0 ? "sobe" : "desce"}">${p > 0 ? "↑" : "↓"} ${Math.abs(p)}% que ontem</span>`; }
const cxa = (t, extra, corpo, cls = "") => `<section class="cx ${cls}"><div class="cx-h"><h3>${t}</h3>${extra || ""}</div>${corpo}</section>`;
const verMais = k => `<button class="vm" data-a="ir" data-k="${k}">Ver mais</button>`;
function linhaOferta(o) { const lk = (o.links_curtos || [])[0], quem = String(pessoasDe(o).map(nomeDe)[0] || "").split(" ")[0];
  return `<div class="lo">${foto(o, "width:46px;height:46px;flex:none")}<div class="lo-t"><b>${esc(o.nome || "")}</b><small>${logo(o.loja)} ${rel(o.criado_em)}${quem ? " · " + esc(quem) : ""} · ${ic("click")} ${cliquesDe(o)}</small></div><div class="lo-d"><b>${brl(o.preco) || "—"}</b>${lk ? `<button class="btn peq" data-a="copiar" data-s="${esc(lk.slug)}">Copiar link</button>` : ""}</div></div>`; }
function htmlInicio() {
  if (escopo !== "meu") return htmlInicio2();
  const me = (admin() ? "dono" : perfil.pessoa_id) || "__nada__", O = ofertas, Lg = log;
  ofertas = O.filter(o => pessoasDe(o).includes(me)); log = Lg.filter(c => (c.pessoa || "dono") === me);
  try { return htmlInicio2(); } finally { ofertas = O; log = Lg; }
}
function htmlInicio2() {
  const hoje = diasAtras(0), ontem = diasAtras(1), eH = x => x && new Date(x) >= hoje, eO = x => x && new Date(x) >= ontem && new Date(x) < hoje;
  const oH = ofertas.filter(o => eH(o.criado_em)), oO = ofertas.filter(o => eO(o.criado_em)), cH = log.filter(c => eH(c.em)), cO = log.filter(c => eO(c.em));
  const pend = (achados || []).filter(x => x.status === "pendente" && Date.now() - new Date(x.criado_em) < 3600000), noAr = ofertas.filter(o => o.status !== "esgotada" && o.motivo !== "golpe").length, on = botOnline(), h = cfg.heartbeat || {};
  const nome1 = String((perfil && perfil.nome) || "").trim().split(/\s+/)[0], hr = new Date().getHours();
  const kp = `<div class="kpis2">${kpi("click", "#38bdf8", admin() ? "Cliques hoje" : "Seus cliques hoje", cH.length, variacao(cH.length, cO.length), serie7(log, "em"))}${kpi("send", "#5eead4", "Postagens hoje", oH.length, variacao(oH.length, oO.length), serie7(ofertas, "criado_em"))}
    ${kpi("box", "#34d399", "Ofertas no ar", noAr, `<span class="neutro">de ${ofertas.length} postadas</span>`, serie7(ofertas.filter(o => o.status !== "esgotada"), "criado_em"))}${kpi("click", "#fbbf24", "Achados esperando", pend.length, pend.length ? `<button class="lk-b" data-a="ir" data-k="radar">Ver achados →</button>` : '<span class="neutro">nada esperando</span>', serie7(achados || [], "criado_em"))}</div>`;
  const ult = [...ofertas].sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em)).slice(0, 6);
  const feed = cxa(`<span class="vivo"></span>Últimas ofertas`, verMais("ofertas"), ult.length ? `<div class="los">${ult.map(linhaOferta).join("")}</div>` : '<p class="vazio-p">Assim que o robô postar, aparece aqui.</p>');
  const robo = cxa("Robô PingPromoBR", `<span class="st2 ${on ? "on" : "off"}"><i></i>${on ? "Ligado" : "Parado"}</span>`,
    `<p class="cx-p">${cfg.heartbeat_em ? "Último sinal " + rel(cfg.heartbeat_em) : "Sem sinal. Abra o PingPromo no PC."}${on ? (h.ocupado ? " · trabalhando num pedido" : " · esperando ofertas") : ""}</p>${h.whatsapp ? `<p class="cx-p">WhatsApp: ${h.whatsapp.ligado ? `${h.whatsapp.hoje} post${h.whatsapp.hoje === 1 ? "" : "s"} no canal hoje` : "pausado"}</p>` : ""}
    ${admin() ? `<div class="cx-bts"><button class="btn peq" data-a="cmd" data-t="pausar" data-alvo="tudo" data-v="1">Pausar</button><button class="btn peq" data-a="cmd" data-t="pausar" data-alvo="tudo" data-v="0">Ligar</button><button class="btn peq" data-a="cmd" data-t="reiniciar">Reiniciar</button><button class="vm" data-a="ir" data-k="bot">Configurar</button></div>` : ""}`);
  const GT = listaGrupos(), G = GT.slice(0, 4), grupos = admin() ? cxa("Grupos e canais", `<button class="vm" data-a="ir" data-k="grupos">Ver todos (${GT.length})</button>`, G.length ? `<div class="gl">${G.map(linhaGrupo).join("")}</div>` : '<p class="vazio-p">Reinicie o robô para listar os grupos.</p>') : "";
  const porP = {}; oH.forEach(o => pessoasDe(o).forEach(p => porP[p] = (porP[p] || 0) + 1));
  const pessoas = Object.entries(porP).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const eq = cxa("Quem postou hoje", admin() ? verMais("equipe") : "", pessoas.length ? `<div class="pl">${pessoas.map(([p, n]) => { const pf = equipe.find(x => x.pessoa_id === p) || (p === "dono" && admin() ? perfil : { nome: nomeDe(p) }); return `<div class="pli">${avatar(pf)}<div><b>${esc(nomeDe(p))}</b><small>${n} post${n > 1 ? "s" : ""} hoje</small></div><span class="pon"></span></div>`; }).join("")}</div>` : '<p class="vazio-p">Ninguém postou hoje ainda.</p>');
  const lj = {}; oH.forEach(o => lj[o.loja || "?"] = (lj[o.loja || "?"] || 0) + 1); const lojas = Object.entries(lj).sort((a, b) => b[1] - a[1]);
  const lojasH = cxa("Lojas de hoje", "", lojas.length ? `<div class="lj">${lojas.map(([l, n]) => `<div class="lji">${logo(l)}<span>${esc(l)}</span><b>${n}</b></div>`).join("")}</div>` : '<p class="vazio-p">Sem postagens hoje.</p>');
  return `<div class="topo-i"><div class="ola2"><h1>${hr < 12 ? "Bom dia" : hr < 18 ? "Boa tarde" : "Boa noite"}${nome1 ? ", " + esc(nome1) : ""}</h1><p>Resumo de hoje no PingPromoBR.</p></div><div class="esc"><button class="${escopo === "tudo" ? "on" : ""}" data-a="escopo" data-v="tudo">Tudo do PingPromoBR</button><button class="${escopo === "meu" ? "on" : ""}" data-a="escopo" data-v="meu">Só os meus</button></div></div>${kp}
    <div class="ini3"><div class="col">${feed}</div><div class="col">${robo}${grupos || lojasH}</div><div class="col">${eq}${grupos ? lojasH : ""}</div></div>
    <button class="num-b ${numAberto ? "on" : ""}" data-a="numeros"><span class="k2-i" style="--k:#22d3ee">${ic("grid")}</span><span><b>Números ${escopo === "meu" ? "(só os meus)" : "(tudo)"}</b><small>Gráficos de cliques e postagens, lojas, horários${admin() ? " e comissão" : ". Os cliques são sempre só os seus"}</small></span><i>${numAberto ? "Fechar ▲" : "Abrir ▼"}</i></button>${numAberto ? `<div class="num-c">${htmlResumo()}</div>` : ""}`;
}
function linhaGrupo(s) { const p = s.d && s.d.pausado; return `<div class="gli">${avG(s.foto, s.rede, s.nome)}<div><b>${esc(s.nome)}</b><small>${s.rede === "t" ? "Telegram" : "Discord" + (s.sub ? " · " + esc(s.sub) : "")}</small></div><span class="st2 ${p ? "off" : "on"}"><i></i>${p ? "Pausado" : "Postando"}</span>${admin() ? `<button class="btn peq" data-a="ajgrupo" data-k="${esc(s.k)}">Ajustar</button>` : ""}</div>`; }
function animaInicio() { }

/* Postar */
function htmlPostar() {
  return `<div class="pg2"><section class="cx"><div class="cx-h"><h3>Nova publicação</h3></div>
      <label class="rot">Link do produto</label>
      <div class="lnk"><input id="pl" placeholder="https://… (Shopee, Mercado Livre, Amazon, AliExpress, KaBuM…)" inputmode="url" autocomplete="off" value="${esc(PV.link)}"><button class="btn" data-a="colarlink" type="button">${ic("link")} Colar link</button></div>
      <p class="dica2">${admin() ? "O robô troca pelo seu link de afiliado sozinho." : "O robô troca pelo SEU link de afiliado sozinho."}</p>
      <label class="rot">Cupom <span>(opcional)</span></label><input id="pc" class="cup2" maxlength="40" placeholder="Ex.: PINGPROMO10" autocomplete="off" value="${esc(PV.cupom)}">
      <div id="pvinfo"></div>
      <label class="rot">Vai para</label><div class="destinos">${["Telegram", "Discord", "WhatsApp", "Site"].map(n => `<span class="dest">${ic("check")} ${n}</span>`).join("")}</div>
    </section>
    <aside class="pg2-d"><section class="cx"><div class="cx-h"><h3>Pré-visualização</h3><span class="meta">como chega no canal</span></div><div class="tgprev"><div class="tg-cab"><img src="favicon.png?v=2" alt=""><div><b>PingPromoBR</b><small>canal de ofertas</small></div></div><div id="pvbox"></div></div>
      <div class="pub-bts"><button class="btn" data-a="limparpost">Limpar</button><button class="btn lima" id="bpub" data-a="publicar" disabled>${ic("send")} Publicar agora</button></div></section>
      ${cxa("Últimos envios", "", `<div id="meus">${htmlMeus()}</div>`)}</aside></div>`;
}
function infoProduto() { const d = PV.dados; if (!d) return "";
  return `<div class="prod2">${d.imagem ? `<img src="${esc(d.imagem)}" alt="">` : '<span class="sf">sem foto</span>'}<div class="prod2-d"><small>${logo(d.loja)} ${esc(d.loja || "")}</small><b>${esc(d.nome || "")}</b>
    <div class="prod2-n"><div><small>Preço</small><b>${brl(d.preco) || "—"}</b></div><div><small>Preço original</small><b>${d.preco_antigo ? brl(d.preco_antigo) : "—"}</b></div><div><small>Desconto</small><b>${d.desconto ? d.desconto + "% OFF" : "—"}</b></div></div></div></div>`; }

/* Achados */
let achLoja = "", achOrd = "rec";
function htmlRadar() {
  const tudo = achados.filter(a => a.status === "pendente" && Date.now() - new Date(a.criado_em) < 60 * 60000), fim = achados.filter(a => a.status !== "pendente").slice(0, 8);
  let pend = tudo.filter(a => !achLoja || a.loja === achLoja);
  pend = achOrd === "preco" ? pend.sort((a, b) => (a.preco_loja || a.preco_post || 9e9) - (b.preco_loja || b.preco_post || 9e9)) : pend;
  const lojas = {}, canais = {}; achados.forEach(a => { lojas[a.loja || "?"] = (lojas[a.loja || "?"] || 0) + 1; canais[a.canal] = (canais[a.canal] || 0) + 1; });
  const rot = { publicada: ["ok", "Publicado"], ignorada: ["and", "Ignorado"], vencida: ["err", "Venceu"] };
  const filtros = `<div class="cx filtros2"><div class="chips2"><button class="${!achLoja ? "on" : ""}" data-a="achloja" data-v="">Todas as lojas <em>${tudo.length}</em></button>${[...new Set(tudo.map(a => a.loja).filter(Boolean))].map(l => `<button class="${achLoja === l ? "on" : ""}" data-a="achloja" data-v="${esc(l)}">${logo(l)} ${esc(l)} <em>${tudo.filter(a => a.loja === l).length}</em></button>`).join("")}</div>
    <div class="seg2"><span>Ordenar</span><button class="${achOrd === "rec" ? "on" : ""}" data-a="achord" data-v="rec">Mais recentes</button><button class="${achOrd === "preco" ? "on" : ""}" data-a="achord" data-v="preco">Menor preço</button></div></div>`;
  const linha = a => { const manual = a.tipo === "manual", k = esc(a.chave), preco = a.preco_loja || a.preco_post, dif = a.preco_loja && a.preco_post && Math.abs(a.preco_loja - a.preco_post) > 1;
    return `<div class="tr2"><div class="td-p"><span class="th2">${a.imagem ? `<img src="${esc(a.imagem)}" alt="">` : logo(a.loja)}</span><div><b>${esc(a.titulo || "(sem título)")}</b>${a.cupom ? `<span class="cup-p">${ic("tag")} ${esc(a.cupom)}</span>` : ""}${a.aviso ? `<small class="av-p">${esc(a.aviso)}</small>` : ""}
        ${manual ? `<div class="ach-link"><span>${ic("link")}</span><input id="rl-${k}" placeholder="Cole aqui o SEU link ${a.loja ? "do " + esc(a.loja) : ""}" inputmode="url" autocomplete="off"><button class="cl-colar" data-a="colarrl" data-k="${k}" type="button">Colar</button></div>` : ""}</div></div>
      <div class="td-l">${logo(a.loja)}<span>${esc(a.loja || "")}</span></div><div class="td-c">@${esc(a.canal)}<small>${rel(a.criado_em)}</small></div>
      <div class="td-v"><b>${preco ? brl(preco) : "—"}</b>${dif ? `<small>no post deles ${brl(a.preco_post)}</small>` : ""}</div>
      <div class="td-a"><button class="btn lima peq" data-a="radpub" data-k="${k}">${ic("send")} Postar</button><a class="btn peq" href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">Ver</a><button class="btn peq fantasma" data-a="radign" data-k="${k}">Ignorar</button></div></div>`; };
  const tabela = `<section class="cx tab2"><div class="tr2 th"><div>Produto</div><div>Loja</div><div>Canal</div><div>Preço</div><div></div></div>${pend.length ? pend.map(linha).join("") : `<div class="vazio-t">${ic("click")}<b>${tudo.length ? "Nada nessa loja agora" : "Tudo em dia!"}</b><small>Quando o robô achar uma oferta boa nos canais, ela aparece aqui.</small></div>`}</section>`;
  const top = (o, f) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, v]) => `<div class="lji">${f(n)}<b>${v}</b></div>`).join("") || '<p class="vazio-p">Sem dados ainda.</p>';
  const lado = `<aside class="ach-d">${cxa("Resumo", "", `<div class="mini3"><div><b>${tudo.length}</b><small>esperando</small></div><div><b>${tudo.filter(a => a.tipo === "manual").length}</b><small>pedem seu link</small></div><div><b>${fim.filter(a => a.status === "publicada").length}</b><small>publicados</small></div></div><p class="cx-p">Achados do Mercado Livre pedem o seu link antes de postar.</p>`)}
    ${cxa("Lojas com mais achados", "", `<div class="lj">${top(lojas, l => `${logo(l)}<span>${esc(l)}</span>`)}</div>`)}${cxa("Canais que mais trazem", "", `<div class="lj">${top(canais, c => `<span>@${esc(c)}</span>`)}</div>`)}
</aside>`;
  const resolv = fim.length ? cxa("Resolvidos há pouco", "", `<div class="rs">${fim.map(a => { const [k, t] = rot[a.status] || ["and", a.status]; return `<div class="rsi"><span class="pt-st ${k}"></span><span>${esc(a.titulo || "")}</span><small>${logo(a.loja)} @${esc(a.canal)} · ${rel(a.resolvido_em || a.criado_em)}</small><em class="ev-s ${k}">${t}</em></div>`; }).join("")}</div>`) : "";
  return `<div class="ach2"><div>${filtros}${tabela}${resolv}</div>${lado}</div>`;
}

/* Robô */
function htmlBot() {
  const g = cfg.grupos || {}, bl = g.bloqueadas || [], on = botOnline(), h = cfg.heartbeat || {}, P = g.padrao || {}, W = h.whatsapp, HR = h.horario;
  const hoje = diasAtras(0), oH = ofertas.filter(o => new Date(o.criado_em) >= hoje).length, cH = log.filter(c => new Date(c.em) >= hoje).length, G = listaGrupos();
  const kp = `<div class="kpis2"><div class="kpi2 st-k ${on ? "on" : "off"}" style="--k:${on ? "#34d399" : "#ff5c7a"}"><div class="k2-t"><span class="k2-i">${ic("bot")}</span>Status do robô</div><div class="k2-v"><b class="k2-st"><i></i>${on ? "Funcionando" : "Parado"}</b></div><div class="k2-s"><span class="neutro">${cfg.heartbeat_em ? "último sinal " + rel(cfg.heartbeat_em) : "sem sinal"}</span></div></div>
    ${kpi("send", "#5eead4", "Posts hoje", oH, '<span class="neutro">em todos os canais</span>')}${kpi("click", "#38bdf8", "Cliques hoje", cH, '<span class="neutro">nos links curtos</span>')}${kpi("users", "#34d399", "Canais conectados", G.length + (W ? 1 : 0), `<span class="neutro">${(g.telegram || []).length} Telegram · ${G.filter(x => x.rede === "d").length} Discord${W ? " · 1 WhatsApp" : ""}</span>`)}</div>`;
  const cfgR = `<section class="cx"><div class="cx-h"><h3>${ic("bot")} Robô PingPromoBR</h3><div class="cx-bts"><button class="btn peq" data-a="cmd" data-t="pausar" data-alvo="tudo" data-v="1">Pausar tudo</button><button class="btn peq lima" data-a="cmd" data-t="pausar" data-alvo="tudo" data-v="0">Ligar tudo</button><button class="btn peq" data-a="cmd" data-t="testar">Fazer teste</button><button class="btn peq" data-a="cmd" data-t="reiniciar">Reiniciar</button></div></div>
    <div class="cfg3"><div><small>Ritmo padrão</small><b>${P.por_hora ? P.por_hora + " posts por hora" : "—"}</b></div><div><small>Horário das automáticas</small><b>${HR ? (HR[0] === HR[1] ? "o dia todo" : HR[0] + "h à " + HR[1] + "h") : P.inicio != null ? P.inicio + "h às " + P.fim + "h" : "—"}</b></div><div><small>Telegram</small><b>${h.telegram ? "Conectado" : "Desligado"}</b></div></div>
    <div class="cx-sep"></div><div class="cx-h"><h3>Pausar por rede</h3></div>
    <div class="redes3">${[["Telegram", "telegram", "#29a9eb"], ["Discord", "discord", "#5865f2"], ...(W ? [["WhatsApp", "whatsapp", "#25d366"]] : [])].map(([n, a, c]) => `<div class="rede3"><span class="rt-ico" style="--cr:${c}">${n[0]}</span><b>${n}${a === "whatsapp" ? `<small class="w-info">${W.ligado ? (W.ponte ? "Postando no canal" : "Sem ponte") : "Pausado"} · ${W.hoje} hoje · ${W.horario[0]}h às ${W.horario[1]}h</small>` : ""}</b><div class="seg2"><button data-a="cmd" data-t="pausar" data-alvo="${a}" data-v="1">Pausar</button><button data-a="cmd" data-t="pausar" data-alvo="${a}" data-v="0">Ligar</button></div></div>`).join("")}</div>
    <div class="cx-sep"></div><div class="cx-h"><h3>Palavras bloqueadas</h3><span class="meta">ofertas com elas nunca saem</span></div>
    <div class="tags-b">${bl.map(w => `<span class="tag-b">${esc(w)}<button data-a="bloq" data-w="${esc(w)}" aria-label="Liberar ${esc(w)}">×</button></span>`).join("") || '<span class="meta">Nenhuma ainda.</span>'}</div>
    <div class="add-b"><input id="bw" maxlength="40" placeholder="Digite uma palavra, ex.: réplica"><button class="btn" data-a="bloq" data-w="">Bloquear</button></div></section>`;
  const pausados = G.filter(x => x.d && x.d.pausado).length;
  const grupos = cxa("Grupos e canais", `<button class="vm" data-a="ir" data-k="grupos">Ver todos (${G.length})</button>`, G.length ? `<p class="cx-p" style="margin-bottom:10px">${G.length - pausados} postando${pausados ? ` · ${pausados} pausado${pausados > 1 ? "s" : ""}` : ""}</p><div class="gl">${G.slice(0, 6).map(linhaGrupo).join("")}</div>${G.length > 6 ? `<button class="btn mais-g" data-a="ir" data-k="grupos">Ver os outros ${G.length - 6} grupos e canais</button>` : ""}` : '<p class="vazio-p">Reinicie o robô para listar os grupos.</p>');
  const M = h.ml;
  const ml = `<section class="cx" id="ml-box"><div class="cx-h"><h3>${logo("Mercado Livre")} Mercado Livre automático</h3>${M ? `<span class="st2 ${M.sessao && M.playwright && M.etiqueta ? "on" : "off"}"><i></i>${!M.playwright ? "Falta instalar" : !M.sessao ? "Falta o login" : !M.etiqueta ? "Falta a etiqueta" : "Pronto"}</span>` : ""}</div>
    ${!M ? '<p class="cx-p">Reinicie o PingPromo no PC para aparecer aqui.</p>' : `
    <ol class="ml-passos"><li class="${M.playwright ? "ok" : ""}">Reiniciar o PingPromo (ele instala o necessário sozinho)</li><li class="${M.sessao ? "ok" : ""}">Dar dois cliques no <b>ML-LOGIN.bat</b> na pasta do robô, entrar na sua conta de afiliado e fechar a janela</li><li class="${M.etiqueta ? "ok" : ""}">Colar aqui a "Etiqueta em uso" do Linkbuilder</li></ol>
    <div class="ml-g"><label class="rot">Etiqueta em uso (Linkbuilder)</label><div class="lnk"><input id="ml-et" placeholder="${M.etiqueta ? "já salva — digite só se quiser trocar" : "ex.: seunome"}" autocomplete="off"></div>
      <div class="ml-sw">${[["link", "Gerar o meu link quando eu colar um link do ML", "No Postar e no Telegram: cole o link normal do produto e sai com o seu meli.la."], ["radar", "Achados do radar sem precisar do meu link", "Os achados de Mercado Livre dos outros canais saem sozinhos, como as outras lojas."], ["ofertas", "Ofertas do dia na busca automática", "O Mercado Livre entra no rodízio da busca automática (Shopee, AliExpress, Mercado Livre e KaBuM), com as melhores Ofertas do dia."]].map(([k, t, d]) => `<label class="chave lc-sw ml-op"><input type="checkbox" data-ml="${k}" ${M[k] ? "checked" : ""}><span></span><em><b>${t}</b><small>${d}</small></em></label>`).join("")}</div>
      <div class="ml-n"><label>Desconto mínimo <select id="ml-desc">${[10, 15, 20, 25, 30, 40].map(v => `<option value="${v}" ${v === M.desconto_min ? "selected" : ""}>${v}%</option>`).join("")}</select></label><label>Por rodada <select id="ml-rod">${[1, 2, 3, 5, 8].map(v => `<option value="${v}" ${v === M.por_rodada ? "selected" : ""}>${v}</option>`).join("")}</select></label></div>
      <div class="cx-bts"><button class="btn lima peq" data-a="mlsalva">Salvar</button><button class="btn peq" data-a="mlroda">Buscar ofertas agora</button></div>
      <label class="rot">Testar: cole um link de produto do ML</label><div class="lnk"><input id="ml-teste" placeholder="https://www.mercadolivre.com.br/..." inputmode="url"><button class="btn" data-a="mlteste">Gerar link</button></div>
      <p class="cx-p" style="margin-top:10px">${M.links_hoje} link(s) gerado(s) hoje${M.ultima_rodada ? " · última busca: " + esc(M.ultima_rodada) : ""}</p>${M.ultimo_erro ? `<p class="ml-err">${esc(M.ultimo_erro)}</p>` : ""}
      <p class="cx-p">Não é um recurso oficial do Mercado Livre: se ele reclamar ou mudar a página, é só desligar aqui.</p></div>`}</section>`;
  return `${kp}<div class="bot2"><div>${cfgR}${ml}</div><div>${grupos}</div></div>${cxa("Atividade recente", "", `<div class="audit" id="audit">${htmlAudit()}</div>`, "mt")}`;
}

/* ---------- site (o que aparece em pingpromobr.com.br) ---------- */
const SITE_LOJAS = ["Shopee", "AliExpress", "Amazon", "Mercado Livre", "KaBuM"];
let siteCfg = null, siteCarregando = false;
async function carregaSite() {
  if (siteCarregando) return; siteCarregando = true;
  try {
    if (!window.PPModos) await new Promise((ok, no) => { const sc = document.createElement("script"); sc.src = "https://pingpromobr.com.br/modos.js?t=" + Math.floor(Date.now() / 60000); sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
    if (DEMO) siteCfg = { modo: "auto" };
    else { const r = await sb.from("site_config").select("dados").eq("id", 1).maybeSingle(); if (r.error) throw r.error; siteCfg = (r.data && r.data.dados) || {}; }
  } catch (e) { siteCfg = siteCfg || {}; toast("Não consegui ler a configuração do site. Confira a internet e abra a aba de novo."); }
  siteCarregando = false; if (aba === "site") desenhar();
}
function previaFaixa() {
  const M = window.PPModos, v = ($("#st-modo") || {}).value || "auto", txt = (($("#st-faixa") || {}).value || "").trim(), box = $("#previa-faixa"); if (!box) return;
  const m = M ? M.escolher({ modo: v }) : null, f = (txt || (m ? m.faixa : "")).replace(/^[^\p{L}\p{N}]+/u, ""), [a, ...b] = f.split(":");
  const mk = box.closest(".mock") || box; mk.style.setProperty("--c1", m ? m.cor : "#34d399"); mk.style.setProperty("--c2", m ? m.cor2 : "#0d9488"); mk.classList.toggle("sem-tema", !m);
  box.innerHTML = f && !($("#st-faixaoff") || {}).checked ? `<div>${b.length ? `<b>${esc(a)}</b>:${esc(b.join(":"))}` : esc(f)}</div>` : `<div style="color:var(--apagado)">Sem faixa no topo</div>`;
}
function htmlSite() {
  if (!siteCfg) { carregaSite(); return '<div class="card"><span class="meta">Carregando…</span></div>'; }
  const c = siteCfg, M = window.PPModos, auto = M ? M.automatico() : null, L = c.links || {}, oc = c.lojasOcultas || [], modo = c.modo || "auto";
  const ARCO = "linear-gradient(135deg,#e40303,#ff8c00,#ffed00,#008026,#24408e,#732982)";
  const cartao = (v, nome, sub, c1, c2, extra = "", arco = false) => `<button type="button" class="modo" data-a="stmodo" data-v="${v}" aria-pressed="${modo === v}" style="--c1:${c1};--c2:${c2}"><div class="cor"${arco ? ` style="background:${ARCO}"` : ""}></div><b>${esc(nome)}</b><small>${esc(sub)}</small>${extra}</button>`;
  const cartoes = [cartao("auto", "Automático", auto ? "Agora: " + auto.nome : "Troca sozinho nas datas", "#34d399", "#0d9488", auto ? '<span class="ag">AGORA</span>' : ""), cartao("nenhum", "Nenhum", "Site sem tema", "#2a2f3b", "#14121d"),
    ...(M ? (M.ordenados ? M.ordenados() : M.LISTA).map(m => cartao(m.id, m.nome.replace(/^Especial /, ""), M.quando(m) + (m.campanha ? " · " + m.campanha : ""), m.cor, m.cor2, auto && auto.id === m.id ? '<span class="ag">NO AR</span>' : "", m.arco)) : [])].join("");
  const fd = d => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), hj = new Date(); hj.setHours(0, 0, 0, 0);
  const cal = M && M.calendario ? `<div class="cal"><b class="cal-t">Como fica o ano no Automático</b><p class="meta">Em ordem. Onde diz "Site normal", o site fica sem tema.</p>${M.calendario().map(r => { const agora = hj >= r.ini && hj <= r.fim;
    return `<div class="cal-i ${r.modo ? "" : "normal"} ${agora ? "agora" : ""}"><i style="${r.modo ? (r.modo.arco ? "background:" + ARCO : `background:linear-gradient(135deg,${r.modo.cor},${r.modo.cor2})`) : ""}"></i><span>${r.modo ? esc(r.modo.nome.replace(/^Especial /, "")) : "Site normal"}</span><small>${fd(r.ini)}${+r.ini === +r.fim ? "" : " a " + fd(r.fim)}</small>${agora ? '<em>agora</em>' : ""}</div>`; }).join("")}</div>` : "";
  const campo = (rot, id, val, ph = "", tipo = "text") => `<label>${rot}<input id="${id}" type="${tipo}" value="${esc(val ?? "")}" placeholder="${esc(ph)}" autocomplete="off"></label>`;
  const chave = (id, rot, sub, on) => `<label class="chave"><span>${rot}<small>${sub}</small></span><input type="checkbox" id="${id}" ${on ? "checked" : ""}></label>`;
  setTimeout(previaFaixa, 0);
  const mock = `<aside class="site-p"><div class="mock"><div class="mk-bar"><i></i><i></i><i></i><span>pingpromobr.com.br</span></div><div class="previa-faixa" id="previa-faixa"></div>
    <div class="mk-cab"><img src="favicon.png?v=2" alt=""><b>PingPromoBR</b><span></span><span></span><span></span></div>
    <div class="mk-hero"><div><small class="mk-selo">Maior desconto do dia</small><b class="mk-pct">-60%</b><p>Smart TV 32" Full HD</p><em>R$ 887,99</em></div><div class="mk-img"></div></div>
    <div class="mk-lojas"><i></i><i></i><i></i><i></i><i></i></div></div><p class="meta" style="text-align:center;margin-top:10px">Prévia de como o site fica com o tema escolhido</p></aside>`;
  return `<div class="site-g"><div class="site-f"><div class="card form" style="margin-bottom:14px"><h3>Tema de época do site</h3><p class="meta" style="margin-top:-6px">Escolha um tema. No <b>Automático</b>, o site troca sozinho nas datas de cada um.</p>
      <input type="hidden" id="st-modo" value="${esc(modo)}"><div class="modos">${cartoes}</div>${cal}
      ${campo("Texto da faixa no topo (deixe vazio para usar o do tema)", "st-faixa", c.faixa, "Ex.: Frete grátis em tudo hoje!")}
      ${chave("st-faixaoff", "Esconder a faixa do topo", "O tema continua, só some a faixa", c.faixaOff)}
      ${chave("st-efeitos", "Efeitos animados no banner", "Neve, brilhos, confete ou corações conforme o tema", c.efeitos !== false)}</div>
    <div class="card form" style="margin-bottom:14px"><h3>Banner de destaques</h3>
      <label>Quais ofertas entram<select id="st-per">${[["hoje", "Maiores descontos de hoje"], ["24h", "Maiores descontos das últimas 24 h"], ["3d", "Maiores descontos dos últimos 3 dias"]].map(([v, t]) => `<option value="${v}" ${(c.heroPeriodo || "hoje") === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      ${campo("Máximo de slides (1 a 12)", "st-max", c.heroMax || 8, "8", "number")}
      <label>Ofertas fixas no começo do banner (uma por linha: cole o link da oferta no site)<textarea id="st-fix" rows="3" placeholder="https://pingpromobr.com.br/#oferta/shopee-123">${esc((c.fixados || []).join("\n"))}</textarea></label></div>
    <div class="card form" style="margin-bottom:14px"><h3>Lojas no site</h3><p class="meta" style="margin-top:-6px">Lojas sem oferta no dia já somem sozinhas. Toque para esconder uma de propósito.</p>
      <div class="lojas-sel">${SITE_LOJAS.map(l => `<label><input type="checkbox" class="st-oc" value="${esc(l)}" ${oc.includes(l) ? "checked" : ""}>${logo(l)} ${esc(l)}</label>`).join("")}</div></div>
    <div class="card form"><h3>Redes sociais</h3><p class="meta" style="margin-top:-6px">Vazio = usa o link que já está no site. Instagram e TikTok só aparecem depois de preenchidos.</p>
      ${campo("WhatsApp (canal)", "st-wa", L.wa, "https://whatsapp.com/channel/...")}${campo("Telegram", "st-tg", L.tg, "https://t.me/pingpromobr")}${campo("Discord", "st-dc", L.dc, "https://discord.gg/...")}${campo("Instagram", "st-ig", L.ig, "https://instagram.com/...")}${campo("TikTok", "st-tt", L.tt, "https://tiktok.com/@...")}</div>
    <div class="salvar-fixo"><a class="btn" href="https://pingpromobr.com.br/" target="_blank" rel="noopener">Abrir o site</a><button class="btn lima" data-a="salvasite">Salvar e publicar</button></div></div>${mock}</div>`;
}
async function salvaSite() {
  const v = id => ($("#" + id) || {}).value || "", lk = id => { const x = v(id).trim(); return /^https?:\/\//i.test(x) ? x : ""; };
  const fix = v("st-fix").split(/\n+/).map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/#oferta\/([^\s?#]+)/); return m ? decodeURIComponent(m[1]) : x; }).slice(0, 12);
  const dados = { ...siteCfg, modo: v("st-modo") || "auto", faixa: v("st-faixa").trim().slice(0, 140), faixaOff: !!($("#st-faixaoff") || {}).checked, efeitos: !!($("#st-efeitos") || {}).checked,
    heroPeriodo: v("st-per") || "hoje", heroMax: Math.min(12, Math.max(1, parseInt(v("st-max"), 10) || 8)), fixados: fix,
    lojasOcultas: $$(".st-oc").filter(x => x.checked).map(x => x.value), links: { wa: lk("st-wa"), tg: lk("st-tg"), dc: lk("st-dc"), ig: lk("st-ig"), tt: lk("st-tt") } };
  if (DEMO) { siteCfg = dados; return toast("Modo demonstração: nada foi salvo."); }
  const r = await sb.from("site_config").upsert({ id: 1, dados, atualizado_em: new Date().toISOString() });
  if (r.error) return toast("Não salvou: " + r.error.message);
  siteCfg = dados; toast("Salvo. O site já mostra (quem estiver com ele aberto vê ao recarregar).");
}

/* ---------- equipe ---------- */
function htmlEquipe() {
  const G = ganhosDe(30), ult = pid => { const o = ofertas.find(x => pessoasDe(x).includes(pid || "dono")); return o ? rel(o.criado_em) : "nunca"; };
  const cards = equipe.map(p => { const pid = p.pessoa_id || "", c30 = log.filter(c => dentro(c.em, 30) && (c.pessoa || "dono") === (pid || "dono")).length, o30 = ofertas.filter(o => dentro(o.criado_em, 30) && pessoasDe(o).includes(pid || "dono")).length;
    const com = G.ok ? G.soma("shopee", 30, 0, pid || "dono") : null, eu = p.user_id === perfil.user_id;
    return `<article class="pessoa2 ${p.ativo ? "" : "off"}"><div class="p2-cab">${avatar(p, "m")}<div><b>${esc(p.nome || "—")}${eu ? ' <small class="voce">você</small>' : ""}</b><small>${esc(p.email)}</small></div></div>
      <div class="p2-tags"><span class="tg ${p.papel === "admin" ? "adm" : ""}">${p.papel === "admin" ? "Administrador" : "Equipe"}</span><span class="tg ${p.ativo ? "ok" : "no"}">${p.ativo ? "Liberado" : "Bloqueado"}</span><span class="tg">Telegram: ${esc(p.pessoa_id || "não ligado")}</span></div>
      ${(() => { const c = cads[p.pessoa_id]; if (!p.pessoa_id || p.papel === "admin") return ""; const L = { shopee: "Shopee", aliexpress: "AliExpress", amazon: "Amazon", ml: "Mercado Livre" };
        const lojas = c && c.tem && c.tem.length ? c.tem.map(x => `<span class="tg ${x !== "ml" && (c.com_chave || []).includes(x) ? "ok" : ""}">${L[x] || x}${x !== "ml" && (c.com_chave || []).includes(x) ? " ✔" : ""}</span>`).join("") : '<span class="meta">Ainda não marcou as lojas dele em "Minhas lojas"</span>';
        const ml = c && c.ml_liberado ? `<button class="btn peq" data-a="mlaut" data-p="${esc(p.pessoa_id)}" data-v="0">Tirar Mercado Livre</button>` : `<button class="btn peq ${c && c.ml_pedido ? "lima" : ""}" data-a="mlaut" data-p="${esc(p.pessoa_id)}" data-v="1">${c && c.ml_pedido ? "Pediu ML: autorizar" : "Autorizar Mercado Livre"}</button>`;
        return `<div class="p2-lojas"><small>Afiliado em</small><div class="p2-tags">${lojas}</div>${ml}</div>`; })()}
      <div class="p2-num"><div><b>${o30}</b><small>posts (30 d)</small></div><div><b>${c30}</b><small>cliques</small></div><div><b>${com && com.tem ? brl(com.v) : "–"}</b><small>comissão</small></div><div><b>${ult(pid)}</b><small>último post</small></div></div>
      <div class="p2-a"><button class="btn peq" data-a="renomear" data-u="${esc(p.user_id)}">Mudar nome</button><button class="btn peq" data-a="idtg" data-u="${esc(p.user_id)}">ID do Telegram</button>
      ${eu ? "" : `<button class="btn peq" data-a="vercomo" data-u="${esc(p.user_id)}">${ic("user")} Ver como ${esc(String(p.nome || "ele").split(" ")[0])}</button><button class="btn peq ${p.ativo ? "amar" : "lima"}" data-a="acesso" data-u="${esc(p.user_id)}" data-v="${p.ativo ? "0" : "1"}">${p.ativo ? "Bloquear" : "Liberar"}</button><button class="btn peq perigo" data-a="removerpessoa" data-u="${esc(p.user_id)}">Remover</button>`}</div></article>`; }).join("");
  return `<div class="equipe-g">${cards}<button class="add-pessoa" data-a="novapessoa"><span>+</span><b>Adicionar pessoa</b><small>Ela posta com o próprio link de afiliado e vê só as ofertas dela.</small></button></div>`;
}
/* ---------- modais ---------- */
function abreModal(h) { const m = $("#modal"); m.innerHTML = `<div class="janela" role="dialog">${h}</div>`; m.classList.add("on"); m.onclick = e => { if (e.target === m) fechaModal(); }; }
function fechaModal() { const m = $("#modal"); m.classList.remove("on"); m.innerHTML = ""; }
function modalConta() {
  abreModal(`<div style="display:grid;justify-items:center;gap:6px;margin-bottom:12px">${avatar(perfil, "g")}<b style="font-size:18px">${esc(perfil.nome || "")}</b><span class="meta">${esc(perfil.email || "")} · ${admin() ? "Administrador" : "Equipe"}</span></div>
    <div class="form"><label>Foto (JPG, PNG ou WebP)<input id="cf" type="file" accept="image/jpeg,image/png,image/webp"></label><label>Nome<input id="cn" value="${esc(perfil.nome || "")}" maxlength="60"></label>
    <label>Nova senha (deixe em branco pra não mudar)<input id="cs" type="password" autocomplete="new-password" minlength="8" placeholder="mínimo 8 caracteres"></label>
    <div class="acoes" style="justify-content:space-between"><button class="btn lima" data-a="salvarconta">Salvar</button><button class="btn" data-a="fechar">Fechar</button><button class="btn perigo" data-a="sair">Sair da conta</button></div></div>`);
}
function modalPessoa() {
  abreModal(`<h2>Adicionar pessoa</h2><div class="form"><label>E-mail<input id="ne" type="email" autocomplete="off"></label><label>Nome<input id="nn" maxlength="60"></label>
    <label>ID do Telegram (liga os links de afiliado dela)<input id="np" inputmode="numeric"></label><label>Senha inicial (mínimo 8)<div class="acoes"><input id="ns" type="text" autocomplete="off" style="flex:1"><button class="btn" data-a="gerasenha" type="button">Gerar</button></div></label>
    <div class="meta">Passe o e-mail e a senha pra pessoa. Ela pode trocar a senha em "Minha conta".</div>
    <div class="acoes"><button class="btn lima" data-a="criarpessoa">Criar conta</button><button class="btn" data-a="fechar">Cancelar</button></div></div>`);
}
async function reduzFoto(file) {
  const img = await createImageBitmap(file), lado = Math.min(img.width, img.height), c = document.createElement("canvas");
  c.width = c.height = 256; c.getContext("2d").drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 256, 256);
  return new Promise(r => c.toBlob(r, "image/jpeg", 0.85));
}

/* ---------- eventos ---------- */
function entrada(e) {
  if (e.target && (e.target.id === "st-faixa" || e.target.id === "st-faixaoff")) { previaFaixa(); return; }
  const t = e.target, id = t.id;
  if (id === "pl" || id === "pc") return agendaPrevia();
  if (id === "ct") return lerCupons(true);
  if (id === "cl" || id === "ck" || id === "ca") return lerCupons(false);
  const mapa = { fb: "busca", fs: "status", fl: "loja", fp: "pessoa", fo: "ordem" };
  if (mapa[id]) { filtro[mapa[id]] = t.value; pagOf = 0; mostrarTL = 12; const pos = t.selectionStart; desenhaFiltro(); if (id === "fb") { const n = $("#fb"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { /* ok */ } } }
}
function desenhaFiltro() { if (aba === "timeline") { const f = $("#feed"); f.innerHTML = htmlFeed(new Set()); } else desenhar(); }
async function clique(e) {
  const btn = e.target.closest("[data-a]"); if (!btn) return; const d = btn.dataset; if (btn.tagName === "A" && d.a) e.preventDefault();
  const g = id => ($(id) ? $(id).value.trim() : "");
  if (vendo && !LIVRE.has(d.a)) return toast(`Você está vendo como ${vendo.nome || "outra pessoa"}: aqui só dá pra olhar.`);
  switch (d.a) {
    case "vercomo": { const p = equipe.find(x => x.user_id === d.u); if (!p) return; euAdmin = perfil; vendo = p; perfil = { ...p, papel: "equipe" }; aba = "inicio"; cadPedido = true; achados = []; await carregar(); abrir(); window.scrollTo(0, 0); return; }
    case "sairvendo": { perfil = euAdmin; vendo = null; euAdmin = null; cadPedido = false; aba = "equipe"; await carregar(); abrir(); return toast("De volta à sua conta"); }
    case "radpub": return acaoRadar(d.k, "radar_publicar");
    case "radign": return acaoRadar(d.k, "radar_ignorar");
    case "atualizar": await carregar(); desenhar(); return toast("Atualizado");
    case "salvasite": return salvaSite();
    case "ir": return irPara(d.k);
    case "colarlink": try { const t = await navigator.clipboard.readText(); $("#pl").value = t.trim(); agendaPrevia(); } catch { $("#pl").focus(); toast("Aperte Ctrl+V no campo do link"); } return;
    case "colarrl": try { const t = await navigator.clipboard.readText(); const i = $("#rl-" + CSS.escape(d.k)); if (i) i.value = t.trim(); } catch { toast("Aperte Ctrl+V no campo"); } return;
    case "fstatus": filtro.status = d.v; pagOf = 0; return desenhar();
    case "mais": { const m = $("#mais"); if (m) m.classList.toggle("on"); return; }
    case "stmodo": { const h = $("#st-modo"); if (h) h.value = d.v; $$(".modo").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === d.v)); previaFaixa(); return; }
    case "conta": return modalConta();
    case "fechar": return fechaModal();
    case "sair": return sair();
    case "per": filtro.per = Number(d.v); return desenhar();
    case "maisTL": mostrarTL += 12; return desenhaFiltro();
    case "ant": pagOf = Math.max(0, pagOf - 1); return desenhar();
    case "prox": pagOf++; return desenhar();
    case "limparpost": PV.link = ""; PV.cupom = ""; PV.estado = "vazio"; PV.dados = null; PV.pub = null; return desenhar();
    case "publicar": return publicarPost();
    case "pfcfg": case "pfnovo": case "pfsalva": case "pfdel": case "pfsobe": case "pfdesce": case "pfenvia": return acaoPost(d);
    case "mlsalva": case "mlroda": case "mlteste": {
      const pl = {}; $$("[data-ml]").forEach(x => pl[x.dataset.ml] = x.checked);
      const et = ($("#ml-et") || {}).value; if (et && et.trim()) pl.etiqueta = et.trim();
      pl.desconto_min = Number(($("#ml-desc") || {}).value || 20); pl.por_rodada = Number(($("#ml-rod") || {}).value || 3);
      if (d.a === "mlroda") pl.rodar_agora = true;
      if (d.a === "mlteste") { const t = (($("#ml-teste") || {}).value || "").trim(); if (!/^https:\/\/.*mercadoli/.test(t)) return toast("Cole um link de produto do Mercado Livre"); pl.testar = t; }
      const id = await pedido("ml_config", pl); if (!id) return; toast(d.a === "mlsalva" ? "Salvando…" : "O robô está abrindo o navegador…");
      const r = await esperaCmd(id, 150); const msg = r ? (r.resultado || "Pronto") : "O robô não respondeu. Ele está ligado?";
      if (d.a === "mlteste") alert(msg); else toast(msg.split("\n")[0]); await carregar(); return desenhar();
    }
    case "escopo": escopo = d.v; return desenhar();
    case "numeros": numAberto = !numAberto; desenhar(); if (numAberto) setTimeout(() => { const n = $(".num-b"); if (n) n.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50); return;
    case "achloja": achLoja = d.v; return desenhar();
    case "achord": achOrd = d.v; return desenhar();
    case "ajgrupo": { const k = d.k; gRede = k.startsWith("d:") ? "d" : "t"; gServ = gRede === "d" ? k.split(":")[1] : null; selG = k; return irPara("grupos"); }
    case "cadsalvar": return salvaLojas(false);
    case "cadapagar": return salvaLojas(true);
    case "mlaut": { if (!confirm(d.v === "1" ? "Autorizar essa pessoa a publicar Mercado Livre com o link dela?" : "Tirar a autorização do Mercado Livre?")) return; const id = await pedido("ml_autorizar", { pessoa: d.p, sim: d.v === "1" }); if (!id) return; const r = await esperaCmd(id, 60); toast((r && r.resultado) || "O robô não respondeu. Ele está ligado?"); await carregar(); return desenhar(); }
    case "csv": return baixaCsv();
    case "selg": selG = d.k; return desenhar();
    case "rede": gRede = d.v; selG = null; gServ = null; return desenhar();
    case "serv": gServ = d.k; selG = null; return desenhar();
    case "voltaserv": gServ = null; selG = null; return desenhar();
    case "rmtag": CP.tags.splice(Number(d.i), 1); return pintaCupons();
    case "cupprevia": return enviaCupons(true);
    case "cuppub": return enviaCupons(false);
    case "midia": {
      const o = ofertas.find(x => x.id === d.i); if (!o) return;
      if (!window.PPMidia) { btn.disabled = true; try { await new Promise((ok, no) => { const sc = document.createElement("script"); sc.charset = "utf-8"; sc.src = "https://pingpromobr.com.br/painel-app/midia.js?v=6&t=" + Math.floor(Date.now() / 60000); sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); }); } catch { btn.disabled = false; return toast("Não consegui carregar o gerador. Confira a internet e tente de novo"); } btn.disabled = false; }
      const lk = (o.links_curtos || [])[0]; return window.PPMidia.abrir(o, { toast, outras: ofertas, link: lk ? `${CURTO}/${lk.slug}` : (o.link_afiliado || "") });
    }
    case "copiar": { const u = `${CURTO}/${d.s}`; try { await navigator.clipboard.writeText(u); toast("Link copiado"); } catch { prompt("Copie o link:", u); } return; }
    case "cmd": {
      if (d.t === "reiniciar" && !confirm("Reiniciar o bot? Ele fica uns segundos fora do ar.")) return;
      const id = await pedido(d.t, d.t === "pausar" ? { alvo: d.alvo, valor: d.v === "1" } : {}); if (!id) return;
      toast("Enviado pro bot"); const r = await esperaCmd(id, 60); await carregaCmds(); const a = $("#audit"); if (a) a.innerHTML = htmlAudit();
      if (d.t === "pausar" && r && r.status === "ok") { await carregar(); desenhar(); } return toast(r ? (r.status === "ok" ? "Feito" : "Deu erro") : "O bot ainda não respondeu");
    }
    case "bloq": { const w = d.w || g("#bw"); if (!w) return toast("Digite a palavra"); const id = await pedido("bloquear", { palavra: w }); if (!id) return; await esperaCmd(id, 30); await carregar(); return desenhar(); }
    case "salvargrupo": {
      const c = $("#gcfg"), p = { ...JSON.parse(c.dataset.ref) };
      p.nichos = $$("[data-n]:checked", c).map(x => x.dataset.n); $$("[data-f]", c).forEach(x => { p[x.dataset.f] = x.type === "checkbox" ? x.checked : x.value; });
      const id = await pedido("config_grupo", p); if (!id) return; $("#gres").innerHTML = '<span class="spin"></span>Enviando pro bot…';
      const r = await esperaCmd(id, 60); const ok = r && r.status === "ok";
      if (ok) { const s = listaGrupos().find(x => x.k === selG); if (s) { s.d.nichos = p.nichos; s.d.freq = Number(p.freq) || 0; s.d.inicio = p.inicio === "" ? null : Number(p.inicio); s.d.fim = p.fim === "" ? null : Number(p.fim); s.d.pausado = !!p.pausado; } desenhar(); }
      toast(ok ? "Salvo no bot" : "Não deu certo"); const q = $("#gres"); if (q) q.innerHTML = `<div class="faixa ${ok ? "pub" : "err"}">${esc(r ? r.resultado || "" : "O bot não respondeu.")}</div>`; return;
    }
    case "salvarconta": {
      if (DEMO) return toast("No modo demonstração não salva"); btn.disabled = true; let url = null; const arq = $("#cf").files[0];
      if (arq) { const blob = await reduzFoto(arq), caminho = perfil.user_id + "/avatar.jpg"; const up = await sb.storage.from("avatares").upload(caminho, blob, { upsert: true, contentType: "image/jpeg" });
        if (up.error) { btn.disabled = false; return toast("Não consegui enviar a foto: " + up.error.message); } url = sb.storage.from("avatares").getPublicUrl(caminho).data.publicUrl + "?v=" + Date.now(); }
      const r = await sb.rpc("atualizar_meu_perfil", { p_nome: $("#cn").value, p_foto: url }); if (r.error) { btn.disabled = false; return toast("Erro: " + r.error.message); }
      const senha = $("#cs").value; if (senha) { if (senha.length < 8) { btn.disabled = false; return toast("A senha precisa de 8 ou mais caracteres"); } const s = await sb.auth.updateUser({ password: senha }); if (s.error) { btn.disabled = false; return toast("Senha: " + s.error.message); } }
      const novo = await sb.from("perfis").select("*").eq("user_id", perfil.user_id).maybeSingle(); if (novo.data) perfil = novo.data; fechaModal(); await carregar(); desenhar(); return toast("Perfil salvo");
    }
    case "novapessoa": return modalPessoa();
    case "gerasenha": { const a = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"; $("#ns").value = Array.from(crypto.getRandomValues(new Uint8Array(12)), x => a[x % a.length]).join(""); return; }
    case "criarpessoa": {
      const corpo = { acao: "criar", email: g("#ne"), nome: g("#nn"), pessoa_id: g("#np"), senha: g("#ns") };
      if (!corpo.email || corpo.senha.length < 8) return toast("Preencha o e-mail e uma senha de 8+ caracteres"); if (DEMO) return toast("Demonstração");
      btn.disabled = true; const r = await sb.functions.invoke("equipe-admin", { body: corpo }); btn.disabled = false;
      const erro = r.error ? (r.data && r.data.erro) || r.error.message : null; if (erro) return toast("Erro: " + erro);
      fechaModal(); await carregar(); desenhar(); return toast("Conta criada e liberada. Passe o e-mail e a senha pra pessoa");
    }
    case "removerpessoa": {
      const p = equipe.find(x => x.user_id === d.u); if (!confirm("Apagar a conta de " + (p.email || "") + "? Não dá pra desfazer.")) return; if (DEMO) return toast("Demonstração");
      const r = await sb.functions.invoke("equipe-admin", { body: { acao: "remover", user_id: d.u } }); const erro = r.error ? (r.data && r.data.erro) || r.error.message : null; if (erro) return toast("Erro: " + erro);
      await carregar(); desenhar(); return toast("Conta removida");
    }
    case "renomear": case "idtg": {
      const p = equipe.find(x => x.user_id === d.u); const campo = d.a === "renomear" ? "nome" : "pessoa_id";
      const n = prompt(d.a === "renomear" ? "Nome de " + (p.email || "") + ":" : "ID do Telegram de " + (p.nome || p.email) + " (só números):", p[campo] || ""); if (n === null) return;
      if (DEMO) { p[campo] = n || null; return desenhar(); }
      const r = await sb.from("perfis").update({ [campo]: n.trim().slice(0, 60) || null }).eq("user_id", d.u); if (r.error) return toast("Erro: " + r.error.message);
      await carregar(); desenhar(); return toast("Atualizado");
    }
    case "acesso": {
      if (DEMO) { equipe.find(x => x.user_id === d.u).ativo = d.v === "1"; return desenhar(); }
      const r = await sb.from("perfis").update({ ativo: d.v === "1" }).eq("user_id", d.u); if (r.error) return toast("Erro: " + r.error.message);
      await carregar(); desenhar(); return toast(d.v === "1" ? "Acesso liberado" : "Acesso bloqueado");
    }
    case "repostar": {
      const o = ofertas.find(x => x.id === d.i); if (!o) return;
      if (o.status === "esgotada" && confirm("Reativar essa oferta na Central e no site antes de postar de novo?")) { if (!DEMO) await sb.rpc("reativar_oferta", { p_id: o.id }); await carregar(); }
      PV.link = o.link_afiliado || ""; PV.cupom = o.cupom || ""; PV.dados = null; PV.pub = null; PV.estado = linkOk(PV.link) ? "espera" : "vazio"; aba = "postar"; desenhar(); window.scrollTo(0, 0);
      if (linkOk(PV.link)) pedirPrevia(); return toast("Confira a prévia e clique em Publicar agora");
    }
    case "esgotar": case "golpe": case "reativar": {
      const o = ofertas.find(x => x.id === d.i); if (!o) return;
      const txt = { esgotar: "Marcar como ESGOTADA?", golpe: "Marcar como GOLPE?", reativar: "Reativar essa oferta?" }[d.a];
      if (!confirm(`${txt}\n\n${o.nome}${d.a === "reativar" ? "" : "\n\nO bot edita os posts no Discord e no Telegram em até 2 minutos."}`)) return;
      btn.disabled = true;
      if (DEMO) { o.status = d.a === "reativar" ? "ativa" : "esgotada"; o.motivo = d.a === "golpe" ? "golpe" : null; } else {
        const r = await sb.rpc({ esgotar: "marcar_esgotada", golpe: "marcar_golpe", reativar: "reativar_oferta" }[d.a], { p_id: o.id }); if (r.error) { btn.disabled = false; return toast("Erro: " + r.error.message); } await carregar(); }
      desenhar(); return toast(d.a === "reativar" ? "Reativada na Central e no site. Posts já editados não voltam sozinhos: use Postar de novo" : d.a === "golpe" ? "Marcada como golpe" : "Marcada como esgotada");
    }
  }
}
function baixaCsv() {
  const l = filtrar(), q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = ["data;loja;nome;preco;preco_antigo;desconto;status;cliques", ...l.map(o => [o.criado_em, o.loja, o.nome, o.preco, o.preco_antigo, o.desconto, o.motivo === "golpe" ? "golpe" : o.status, cliquesDe(o)].map(q).join(";"))].join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })); a.download = "ofertas.csv"; a.click(); toast("Planilha baixada");
}

/* ---------- início ---------- */
(async () => {
  aba = abaDaUrl();
  if ("serviceWorker" in navigator && !DEMO) navigator.serviceWorker.register("/sw.js").catch(() => {});
  document.title = "PingPromoBR · Central"; document.querySelectorAll("link[rel~=icon]").forEach(l => l.href = "/favicon.png?v=2"); { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/PingPromo(?!BR)/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/PingPromo(?!BR)/g, "PingPromoBR"); }
  { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = "#0e1014"; }
  if (DEMO) { $("#aviso").hidden = false; perfil = { papel: "admin", nome: "Demonstração", ativo: true, user_id: "1", email: "demo@exemplo.com" }; if (/equipe/.test(location.search)) Object.assign(perfil, { papel: "equipe", pessoa_id: "6936", nome: "Pessoa Exemplo" }); demo(); return abrir(); }
  if (!window.supabase) return telaLogin("Não consegui carregar o sistema de login. Verifique a internet.");
  sb = window.supabase.createClient(URL_DB, CHAVE_PUBLICA); window.PPSb = sb;
  const { data } = await sb.auth.getSession();
  if (data.session) entrar(data.session.user.id); else telaLogin();
})();
})();
