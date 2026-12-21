/* PingPromo · Mídia kit: imagens (story/status, feed 4:5, feed 1:1), vídeo vertical de 15 s em MP4, legendas e .zip.
   Tudo é gerado aqui no navegador. Nada é enviado a servidor nenhum; as fotos dos produtos só passam pelo
   endereço /img do painel quando a loja não libera o uso direto. */
(() => {
"use strict";
const SITE = "https://pingpromobr.com.br";
const BASE_JS = (document.currentScript && document.currentScript.src ? document.currentScript.src : SITE + "/painel-app/midia.js").replace(/midia\.js.*$/, "");
const FILA = { ocupado: false }; // uma historinha por vez, em qualquer janela
const TEMPO_MAX_S = 300; // passou disso, desiste e fica com os cards estáticos
const LOJAS = SITE + "/lojas/";
const IMG_PROXY = "https://painel.pingpromobr.com.br/img?u=";
const MUXER = "https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.js";
const LOGO = { "Shopee": "shopee.svg", "AliExpress": "aliexpress.png", "Amazon": "amazon.svg", "KaBuM": "kabum.svg", "Mercado Livre": "mercadolivre.png", "Terabyte": "terabyte.png" };
const C = { fundo: "#0e0623", painel: "#1a0d3b", painel2: "#241451", texto: "#f5f1ff", suave: "#b0a2d8", lima: "#b6f23d", roxo: "#7c3aed", amar: "#ffc857" };
const FONTE = 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';

/* ---------- formatos (posições em pixels de cada arte) ---------- */
const FORMATOS = [
  { id: "story", arq: "story-status", nome: "Story e Status", w: 1080, h: 1920, L: {
    cab: { y: 190 }, card: { x: 90, y: 330, w: 900, h: 690 }, carimbo: { x: 915, y: 385, r: 108 },
    nome: { x: 90, y: 1075, w: 900, fs: 60, lh: 72, n: 2 }, de: { x: 90, y: 1252, fs: 46 }, preco: { x: 90, y: 1470, w: 900, fs: 210 },
    cupom: { x: 90, y: 1545, w: 900, h: 84 }, cta: { x: 90, y: 1655, w: 900, h: 108 }, rodape: { x: 90, y: 1800, w: 900 } } },
  { id: "retrato", arq: "feed-retrato-4x5", nome: "Feed 4:5", w: 1080, h: 1350, L: {
    cab: { y: 66 }, card: { x: 90, y: 180, w: 900, h: 500 }, carimbo: { x: 925, y: 245, r: 90 },
    nome: { x: 90, y: 715, w: 900, fs: 52, lh: 62, n: 2 }, de: { x: 90, y: 852, fs: 40 }, preco: { x: 90, y: 1030, w: 900, fs: 160 },
    cupom: { x: 90, y: 1100, w: 430, h: 80 }, cta: { x: 90, y: 1100, w: 900, h: 100, meio: true }, rodape: { x: 90, y: 1242, w: 900 } } },
  { id: "quadrado", arq: "feed-quadrado-1x1", nome: "Feed 1:1", w: 1080, h: 1080, L: {
    cab: { y: 40, x0: 50, x1: 1030 }, card: { x: 50, y: 150, w: 470, h: 640 }, carimbo: { x: 100, y: 215, r: 84 },
    nome: { x: 560, y: 160, w: 470, fs: 46, lh: 56, n: 4 }, de: { x: 560, y: 410, fs: 36 }, preco: { x: 560, y: 560, w: 470, fs: 130 },
    cupom: { x: 560, y: 600, w: 470, h: 76 }, cta: { x: 50, y: 830, w: 980, h: 100 }, rodape: { x: 50, y: 972, w: 980 } } },
];
const VIDEO = { w: 1080, h: 1920, fps: 30, dur: 15 };

/* ---------- utilidades ---------- */
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const outCubic = x => 1 - Math.pow(1 - x, 3);
const outBack = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const an = (t, ini, dur) => t == null ? 1 : lim((t - ini) / dur);
const brl = n => Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dorme = ms => new Promise(r => setTimeout(r, ms));
const semAcento = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const nomeArq = s => semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "oferta";
const descontoDe = o => o.desconto ? Math.round(o.desconto) : (o.preco_antigo && o.preco && o.preco_antigo > o.preco ? Math.round((1 - o.preco / o.preco_antigo) * 100) : 0);

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function quebrar(ctx, txt, w, n) {
  const pal = String(txt || "").replace(/\s+/g, " ").trim().split(" "); const out = []; let i = 0;
  while (i < pal.length && out.length < n) {
    let l = pal[i++];
    while (i < pal.length && ctx.measureText(l + " " + pal[i]).width <= w) l += " " + pal[i++];
    out.push(l);
  }
  if (i < pal.length && out.length) { let l = out[out.length - 1]; while (l.length > 1 && ctx.measureText(l + "…").width > w) l = l.slice(0, -1); out[out.length - 1] = l.replace(/[\s,.\-–]+$/, "") + "…"; }
  return out;
}
function ajustar(ctx, txt, fsMax, w, peso) {
  let fs = fsMax; ctx.font = `${peso} ${fs}px ${FONTE}`;
  while (fs > 20 && ctx.measureText(txt).width > w) { fs -= 4; ctx.font = `${peso} ${fs}px ${FONTE}`; }
  return fs;
}
function carregar(url) {
  return new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => no(new Error("imagem")); i.src = url; });
}
async function carregarFoto(url) {
  if (!url) return null;
  try { return await carregar(url); } catch { /* a loja não libera: tenta pelo painel */ }
  if (/^https:/.test(url)) { try { return await carregar(IMG_PROXY + encodeURIComponent(url)); } catch { /* sem foto */ } }
  return null;
}
function carregarScript(src) {
  return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src + (src.includes("?") ? "&" : "?") + "t=" + Math.floor(Date.now() / 60000); s.onload = ok; s.onerror = () => no(new Error("script")); document.head.appendChild(s); });
}
const blobDe = (cv, tipo = "image/png", q) => new Promise(r => cv.toBlob(r, tipo, q));

/* ---------- desenho ---------- */
function fundo(ctx, W, H, t, c) {
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, "#1d0c49"); g.addColorStop(.55, C.fundo); g.addColorStop(1, "#08031a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const k = t == null ? 0 : t;
  const glow = (x, y, r, cor) => { const rg = ctx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, cor); rg.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); };
  glow(W * (0.1 + 0.05 * Math.sin(k * 0.5)), H * 0.04, W * 1.0, "rgba(124,58,237,.55)");
  glow(W * 0.98, H * (0.97 - 0.03 * Math.sin(k * 0.4)), W * 0.8, "rgba(182,242,61,.15)");
  // ondas de "ping" saindo do carimbo de desconto
  const cx = c.x, cy = c.y; const fase = t == null ? 0.15 : (t * 0.28) % 1;
  ctx.save(); ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const f = (fase + i / 4) % 1, r = c.r * 1.2 + f * W * 0.85;
    ctx.globalAlpha = (1 - f) * 0.34; ctx.strokeStyle = C.lima; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}
function cabecalho(ctx, F, M, o) {
  const y = F.L.cab.y, x0 = F.L.cab.x0 ?? F.L.card.x, x1 = F.L.cab.x1 ?? (F.L.card.x + F.L.card.w);
  ctx.save();
  const d = 64; ctx.save(); ctx.beginPath(); ctx.arc(x0 + d / 2, y + d / 2, d / 2, 0, Math.PI * 2); ctx.clip();
  if (M.marca) ctx.drawImage(M.marca, x0, y, d, d); else { ctx.fillStyle = C.lima; ctx.fillRect(x0, y, d, d); } ctx.restore();
  ctx.fillStyle = C.texto; ctx.font = `800 40px ${FONTE}`; ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillText("PingPromo", x0 + d + 16, y + d / 2 + 1);
  // loja
  const h = 64; let w = 150, lg = M.lojaLogo;
  if (lg) { const r = (lg.naturalWidth || 1) / (lg.naturalHeight || 1); w = Math.min(230, Math.max(90, (h - 22) * r)) + 36; }
  else { ctx.font = `700 28px ${FONTE}`; w = ctx.measureText(o.loja || "").width + 44; }
  rr(ctx, x1 - w, y, w, h, h / 2); ctx.fillStyle = "#fff"; ctx.fill();
  if (lg) { const hh = h - 22, ww = hh * ((lg.naturalWidth || 1) / (lg.naturalHeight || 1)); ctx.drawImage(lg, x1 - w + (w - Math.min(ww, w - 36)) / 2, y + 11, Math.min(ww, w - 36), hh); }
  else { ctx.fillStyle = "#1b0b3f"; ctx.textAlign = "center"; ctx.font = `700 28px ${FONTE}`; ctx.fillText(o.loja || "", x1 - w / 2, y + h / 2 + 1); }
  ctx.restore();
}
function cartaoProduto(ctx, c, M, t) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 60; ctx.shadowOffsetY = 26; rr(ctx, c.x, c.y, c.w, c.h, 46); ctx.fillStyle = "#fff"; ctx.fill();
  ctx.shadowColor = "transparent"; rr(ctx, c.x, c.y, c.w, c.h, 46); ctx.clip();
  if (M.foto) {
    const pad = 38, zoom = 1 + (t == null ? 0 : 0.05 * t / VIDEO.dur), bw = c.w - pad * 2, bh = c.h - pad * 2;
    const r = Math.min(bw / M.foto.naturalWidth, bh / M.foto.naturalHeight) * zoom, w = M.foto.naturalWidth * r, h = M.foto.naturalHeight * r;
    ctx.drawImage(M.foto, c.x + (c.w - w) / 2, c.y + (c.h - h) / 2, w, h);
  } else { ctx.fillStyle = "#9a8fc0"; ctx.font = `600 38px ${FONTE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("sem foto", c.x + c.w / 2, c.y + c.h / 2); }
  ctx.restore();
}
function carimbo(ctx, s, pct, esc, rot) {
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(rot); ctx.scale(esc, esc);
  ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  ctx.beginPath(); ctx.arc(0, 0, s.r + 12, 0, Math.PI * 2); ctx.fillStyle = C.fundo; ctx.fill(); ctx.shadowColor = "transparent";
  ctx.beginPath(); ctx.arc(0, 0, s.r, 0, Math.PI * 2); ctx.fillStyle = C.lima; ctx.fill();
  ctx.fillStyle = "#1b0b3f"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  const fs = ajustar(ctx, `-${pct}%`, s.r * 0.9, s.r * 1.45, 900); ctx.fillText(`-${pct}%`, 0, fs * 0.28);
  ctx.font = `800 ${Math.round(s.r * 0.25)}px ${FONTE}`; ctx.fillText("OFF", 0, fs * 0.28 + s.r * 0.36);
  ctx.restore();
}
function pilulaCupom(ctx, p, codigo, off) {
  ctx.save(); ctx.translate(off, 0);
  rr(ctx, p.x, p.y, p.w, p.h, p.h / 2); ctx.fillStyle = "rgba(255,200,87,.1)"; ctx.fill();
  ctx.setLineDash([14, 10]); ctx.lineWidth = 3; ctx.strokeStyle = C.amar; ctx.stroke(); ctx.setLineDash([]);
  ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillStyle = C.suave; ctx.font = `600 28px ${FONTE}`; ctx.fillText("Cupom", p.x + 34, p.y + p.h / 2 + 1);
  ctx.fillStyle = C.amar; const fs = ajustar(ctx, codigo, 40, p.w - 190, 800); ctx.textAlign = "right"; ctx.fillText(codigo, p.x + p.w - 34, p.y + p.h / 2 + 2);
  ctx.restore();
}
function botaoSite(ctx, p, esc) {
  ctx.save(); ctx.translate(p.x + p.w / 2, p.y + p.h / 2); ctx.scale(esc, esc);
  ctx.shadowColor = "rgba(182,242,61,.35)"; ctx.shadowBlur = 36;
  rr(ctx, -p.w / 2, -p.h / 2, p.w, p.h, p.h / 2); ctx.fillStyle = C.lima; ctx.fill(); ctx.shadowColor = "transparent";
  ctx.fillStyle = "#1b0b3f"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  ctx.font = `600 ${Math.round(p.h * 0.25)}px ${FONTE}`; ctx.fillText("Todas as ofertas em", 0, -p.h * 0.08);
  const fs = ajustar(ctx, "www.pingpromobr.com.br", Math.round(p.h * 0.4), p.w - 60, 900); ctx.fillText("www.pingpromobr.com.br", 0, p.h * 0.30);
  ctx.restore();
}
function dataHora(s) {
  const d = new Date(s || Date.now()); const p = n => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} às ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/* t = null: arte parada, tudo no lugar. t em segundos: quadro do vídeo. */
function desenhar(ctx, F, o, M, t) {
  const { w: W, h: H, L } = F, vid = t != null;
  ctx.save(); ctx.clearRect(0, 0, W, H);
  fundo(ctx, W, H, t, { x: L.carimbo.x, y: L.carimbo.y, r: L.carimbo.r });
  // cabeçalho
  { const a = an(t, 0, .5); ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - outCubic(a)) * -30); cabecalho(ctx, F, M, o); ctx.restore(); }
  // foto do produto
  { const a = an(t, .2, .8), e = vid ? 0.8 + 0.2 * outBack(a) : 1, c = L.card, boia = vid ? Math.sin(t * 1.6) * 8 * lim((t - 1)) : 0;
    ctx.save(); ctx.globalAlpha = lim(a * 2); ctx.translate(c.x + c.w / 2, c.y + c.h / 2 + boia); ctx.scale(e, e); ctx.translate(-(c.x + c.w / 2), -(c.y + c.h / 2));
    cartaoProduto(ctx, c, M, t); ctx.restore(); }
  // nome
  { const a = an(t, 1, .6), n = L.nome; ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - outCubic(a)) * 36);
    ctx.fillStyle = C.texto; ctx.font = `800 ${n.fs}px ${FONTE}`; ctx.textAlign = "left"; ctx.textBaseline = "top";
    quebrar(ctx, o.nome, n.w, n.n).forEach((l, i) => ctx.fillText(l, n.x, n.y + i * n.lh)); ctx.restore(); }
  // preço
  const temPreco = o.preco != null && o.preco !== "";
  const antigo = o.preco_antigo && Number(o.preco_antigo) > Number(o.preco) ? Number(o.preco_antigo) : 0;
  if (antigo) { const a = an(t, 1.8, .5), d = L.de; ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - outCubic(a)) * 24);
    ctx.font = `600 ${d.fs}px ${FONTE}`; ctx.fillStyle = C.suave; ctx.textAlign = "left"; ctx.textBaseline = "top";
    const tx = "de " + brl(antigo), w = ctx.measureText(tx).width; ctx.fillText(tx, d.x, d.y);
    ctx.strokeStyle = "#ff4d5e"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(d.x + ctx.measureText("de ").width, d.y + d.fs * 0.55); ctx.lineTo(d.x + w, d.y + d.fs * 0.55); ctx.stroke(); ctx.restore(); }
  { const p = L.preco, a = an(t, antigo ? 1.9 : 1.6, .5); ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    let valor = temPreco ? Number(o.preco) : 0;
    if (vid && antigo && temPreco) valor = antigo + (Number(o.preco) - antigo) * outCubic(an(t, 2.4, 1.3));
    const texto = temPreco ? brl(valor) : "Veja na loja"; const fsTxt = ajustar(ctx, temPreco ? brl(Number(o.preco)) : texto, p.fs, p.w, 900);
    const pulso = vid && t > 3.9 ? 1 + 0.025 * Math.sin((t - 3.9) * 4) : 1;
    ctx.translate(p.x, p.y); ctx.scale(pulso, pulso); ctx.font = `900 ${fsTxt}px ${FONTE}`;
    ctx.shadowColor = "rgba(182,242,61,.38)"; ctx.shadowBlur = 44; ctx.fillStyle = C.lima; ctx.fillText(texto, 0, 0); ctx.restore(); }
  // carimbo de desconto
  const pct = descontoDe(o);
  if (pct > 0) { const a = an(t, 3.7, .45), e = vid ? (a <= 0 ? 0 : 1 + (1 - outBack(a)) * 1.2) : 1;
    if (!vid || a > 0) { ctx.save(); ctx.globalAlpha = vid ? lim(a * 3) : 1; carimbo(ctx, L.carimbo, pct, vid ? (a >= 1 ? 1 : (2.2 - 1.2 * outBack(a))) : 1, (-8 - (vid ? (1 - a) * 12 : 0)) * Math.PI / 180); ctx.restore(); } }
  // cupom e botão
  const cupom = o.cupom ? String(o.cupom).toUpperCase() : "";
  if (cupom) { const a = an(t, 5, .5); ctx.save(); ctx.globalAlpha = a; pilulaCupom(ctx, L.cupom, cupom, (1 - outCubic(a)) * 160); ctx.restore(); }
  { const a = an(t, cupom ? 6.4 : 5, .5), p = { ...L.cta }; if (p.meio && cupom) { p.x = 550; p.w = 440; p.y = L.cupom.y; p.h = L.cupom.h; }
    else if (p.meio) { p.y = L.cupom.y; }
    ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - outCubic(a)) * 60); botaoSite(ctx, p, vid && t > 8 ? 1 + 0.018 * Math.sin((t - 8) * 5) : 1); ctx.restore(); }
  // rodapé
  { ctx.save(); ctx.globalAlpha = an(t, 1.5, .8) * 0.85; ctx.fillStyle = C.suave; ctx.font = `500 26px ${FONTE}`; ctx.textAlign = "left"; ctx.textBaseline = "top";
    const r = L.rodape; const tx = `Preço de ${dataHora(o.criado_em)}. Pode mudar sem aviso. Posso receber comissão pelas compras.`;
    quebrar(ctx, tx, r.w, 2).forEach((l, i) => ctx.fillText(l, r.x, r.y + i * 34)); ctx.restore(); }
  ctx.restore();
}

/* ---------- legendas ---------- */
function hashtags(o) {
  const base = ["promoção", "ofertas", "desconto", "achadinhos", "pingpromo", "promobr"];
  const loja = semAcento(o.loja || "").toLowerCase().replace(/[^a-z0-9]/g, ""); const cat = semAcento(o.categoria || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return [...new Set([...(loja ? [loja] : []), ...(cat ? [cat] : []), ...base])].slice(0, 10).map(t => "#" + t).join(" ");
}
function legendas(o, link) {
  const preco = o.preco != null && o.preco !== "" ? brl(o.preco) : "", ant = o.preco_antigo && Number(o.preco_antigo) > Number(o.preco) ? brl(o.preco_antigo) : "", pct = descontoDe(o);
  const quando = dataHora(o.criado_em), cupom = o.cupom ? String(o.cupom).toUpperCase() : "";
  const linhaPreco = preco ? `💰 ${preco}${ant ? ` (de ${ant}${pct ? `, ${pct}% OFF` : ""})` : ""}` : "";
  const aviso = `Preço de ${quando}, pode mudar. Posso receber comissão pelas compras.`;
  return [
    ["Instagram (feed e Reels)", [`🔥 ${o.nome}`, "", linhaPreco, `🏬 ${o.loja || ""}`, cupom ? `🎟️ Cupom: ${cupom}` : "", "", "👉 Mais ofertas em www.pingpromobr.com.br (link na bio)", "", aviso, "", hashtags(o)].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n")],
    ["TikTok", [`🔥 ${o.nome}`, linhaPreco, cupom ? `🎟️ Cupom: ${cupom}` : "", "👉 www.pingpromobr.com.br", "", hashtags(o).split(" ").slice(0, 6).join(" ")].filter(Boolean).join("\n")],
    ["Status do WhatsApp e Telegram", [`🔥 ${o.nome}`, linhaPreco, `🏬 ${o.loja || ""}`, cupom ? `🎟️ Cupom: ${cupom}` : "", link ? `👉 ${link}` : "", "", aviso].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n")],
  ];
}

/* ---------- zip (sem compressão: PNG e MP4 já vêm comprimidos) ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u8 => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function fazerZip(arquivos) {
  const enc = new TextEncoder(), partes = [], central = []; let off = 0; const d = new Date();
  const dosT = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dosD = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const a of arquivos) {
    const nome = enc.encode(a.nome), crc = crc32(a.dados), tam = a.dados.length;
    const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(10, dosT, true); lh.setUint16(12, dosD, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, tam, true); lh.setUint32(22, tam, true); lh.setUint16(26, nome.length, true);
    partes.push(new Uint8Array(lh.buffer), nome, a.dados);
    const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(12, dosT, true); ch.setUint16(14, dosD, true);
    ch.setUint32(16, crc, true); ch.setUint32(20, tam, true); ch.setUint32(24, tam, true); ch.setUint16(28, nome.length, true); ch.setUint32(42, off, true);
    central.push(new Uint8Array(ch.buffer), nome); off += 30 + nome.length + tam;
  }
  let tamC = 0; central.forEach(p => { tamC += p.length; });
  const fim = new DataView(new ArrayBuffer(22)); fim.setUint32(0, 0x06054b50, true); fim.setUint16(8, arquivos.length, true); fim.setUint16(10, arquivos.length, true); fim.setUint32(12, tamC, true); fim.setUint32(16, off, true);
  return new Blob([...partes, ...central, new Uint8Array(fim.buffer)], { type: "application/zip" });
}

/* ---------- vídeo ---------- */
async function gerarVideo(o, M, progresso, cancelado, opc = {}) {
  const desenhoV = opc.desenho || desenhar, durV = opc.dur || VIDEO.dur;
  const F = { w: VIDEO.w, h: VIDEO.h, L: FORMATOS[0].L }, N = VIDEO.fps * durV;
  const cv = document.createElement("canvas"); cv.width = F.w; cv.height = F.h; const ctx = cv.getContext("2d");
  // 1) MP4 direto pelo navegador (WebCodecs): mais rápido que o tempo real
  if (window.VideoEncoder && window.VideoFrame) {
    try {
      await carregarScript(MUXER); if (!window.Mp4Muxer) throw new Error("muxer");
      let cfg = null;
      for (const codec of ["avc1.640028", "avc1.4d0028", "avc1.42002a"]) {
        const c = { codec, width: F.w, height: F.h, bitrate: 5_000_000, framerate: VIDEO.fps, avc: { format: "avc" } };
        try { const s = await VideoEncoder.isConfigSupported(c); if (s.supported) { cfg = c; break; } } catch { /* próximo */ }
      }
      if (!cfg) throw new Error("sem H.264");
      const esc = opc.audio && window.PPVoz ? await PPVoz.codecAudio() : null;
      const muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: "avc", width: F.w, height: F.h }, ...(esc ? { audio: { codec: esc.muxCodec, numberOfChannels: 2, sampleRate: PPVoz.SR } } : {}), fastStart: "in-memory" });
      if (esc) await PPVoz.codificar(opc.audio, esc, (ch, meta) => muxer.addAudioChunk(ch, meta));
      let erro = null; const enc = new VideoEncoder({ output: (ch, meta) => muxer.addVideoChunk(ch, meta), error: e => { erro = e; } }); enc.configure(cfg);
      for (let i = 0; i < N; i++) {
        if (cancelado()) { try { enc.close(); } catch { /* ok */ } return null; }
        if (erro) throw erro;
        desenhoV(ctx, F, o, M, i / VIDEO.fps);
        const fr = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / VIDEO.fps), duration: Math.round(1e6 / VIDEO.fps) }); enc.encode(fr, { keyFrame: i % VIDEO.fps === 0 }); fr.close();
        while (enc.encodeQueueSize > 6) await dorme(4);
        if (i % 6 === 0) { progresso(i / N); await dorme(0); }
      }
      await enc.flush(); if (erro) throw erro; muxer.finalize(); enc.close();
      const r = { blob: new Blob([muxer.target.buffer], { type: "video/mp4" }), ext: "mp4", comAudio: !!esc };
      if (opc.audio && !esc) { r.audioSolto = PPVoz.paraWav(opc.audio); r.aviso = "Este navegador não grava áudio dentro do MP4. Baixei o vídeo e o áudio separados: junte os dois no CapCut ou no editor do Instagram."; }
      return r;
    } catch (e) { console.warn("Vídeo MP4 direto não deu certo, tentando gravar em tempo real", e); }
  }
  // 2) plano B: grava a tela do canvas em tempo real (15 s)
  if (window.MediaRecorder && cv.captureStream) {
    const tipos = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"], tipo = tipos.find(x => MediaRecorder.isTypeSupported(x));
    if (tipo) {
      const rec = new MediaRecorder(cv.captureStream(VIDEO.fps), { mimeType: tipo, videoBitsPerSecond: 5_000_000 }), blocos = []; rec.ondataavailable = e => { if (e.data.size) blocos.push(e.data); };
      const fim = new Promise(r => { rec.onstop = r; }); rec.start(500); const ini = performance.now();
      while (true) {
        const t = (performance.now() - ini) / 1000; if (t >= durV || cancelado()) break;
        desenhoV(ctx, F, o, M, t); progresso(t / durV); await new Promise(r => requestAnimationFrame(r));
      }
      rec.stop(); await fim; if (cancelado()) return null;
      const mp4 = /mp4/.test(tipo), rr = { blob: new Blob(blocos, { type: mp4 ? "video/mp4" : "video/webm" }), ext: mp4 ? "mp4" : "webm", aviso: mp4 ? "" : "Este navegador só gera WebM: o Instagram pode recusar. Abra o painel no Chrome mais recente ou no Safari para sair em MP4." };
      if (opc.audio && window.PPVoz) { rr.audioSolto = PPVoz.paraWav(opc.audio); rr.aviso = (rr.aviso ? rr.aviso + " " : "") + "O vídeo saiu sem som neste navegador. Baixei o áudio separado: junte os dois no CapCut ou no editor do Instagram."; }
      return rr;
    }
  }
  return { erro: "Este navegador não consegue gerar vídeo. Use o Chrome ou o Safari mais recentes." };
}

/* ---------- janela ---------- */
const h = (tag, attrs = {}, ...filhos) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } filhos.flat().forEach(f => e.append(f && f.nodeType ? f : document.createTextNode(f ?? ""))); return e; };
const baixar = (blob, nome) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const podeCompartilhar = (blob, nome) => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([blob], nome, { type: blob.type })] })); } catch { return false; } };

/* motor Remotion local (pasta video-engine, INICIAR.bat): só funciona no navegador do próprio PC */
const MOTOR = "http://127.0.0.1:3737", LNA = { targetAddressSpace: "loopback" }; // Chrome pede permissão "acessar apps no seu dispositivo"; é só permitir
const blobB64 = b => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(String(f.result).split(",")[1]); f.onerror = no; f.readAsDataURL(b); });
async function gerarRemoto(pack, o, B, audio, progresso, cancelado) {
  const hs = pack.historinha, md = hs.modelo, PH = window.PPHistoria, v = hs.cenas.find(c => c.tipo === "veredito");
  const modelo = md === "pode" ? "pode" : md === "historia" ? "historia" : (md === "versus" && pack.versus ? "versus" : "oferta");
  const of = { ...pack.oferta, nome: o.nome, nome_curto: PH.falaNome(o.nome), imagem: o.imagem || "", parcelamento: o.parcelamento || "", cupom: pack.oferta.cupom };
  const corpo = { modelo, oferta: of, falas: hs.cenas.map(c => ({ fala: c.fala, inicio_s: c.inicio_s, fim_s: c.fim_s, voz_s: c.voz_s, tipo: c.tipo })), duracao_s: hs.duracao_s };
  if (modelo === "historia") corpo.cenas = hs.cenas.map(c => ({ fala: c.fala, inicio_s: c.inicio_s, fim_s: c.fim_s, voz_s: c.voz_s, tipo: c.tipo, titulo: c.titulo, sub: c.sub, pose: c.pose, meta: c.meta, ok: c.ok, alt: c.alt, emo: c.emo, itens: c.itens }));
  if (modelo === "versus") corpo.versus = { nome_curto: PH.falaNome(pack.versus.nome || ""), preco: pack.versus.preco, loja: pack.versus.loja, imagem: (B && B.imagem) || "" };
  if (modelo === "pode" && v) { corpo.veredito = v.veredito; corpo.linhas = v.linhas; }
  if (audio) corpo.audio_b64 = await blobB64(PPVoz.paraWav(audio));
  const r = await fetch(MOTOR + "/renderizar", { ...LNA, method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  const j = await r.json(); if (!r.ok) return { erro: j.erro || "O motor recusou o pedido." };
  for (;;) {
    if (cancelado()) return null; await new Promise(ok => setTimeout(ok, 1500));
    const s = await (await fetch(MOTOR + "/status/" + j.id, LNA)).json();
    progresso(s.progresso || 0);
    if (s.status === "erro") return { erro: "O motor falhou: " + s.erro };
    if (s.status === "pronto") break;
  }
  const blob = await (await fetch(MOTOR + "/videos/" + j.id + ".mp4", LNA)).blob();
  return { blob, ext: "mp4" };
}

async function abrir(o, ext = {}) {
  const toast = ext.toast || (() => {}), link = ext.link || "", base = nomeArq(o.nome);
  if (document.querySelector(".mk-fundo")) return;
  let fechou = false; const arquivos = {}; // nome -> Blob
  const itens = [...FORMATOS.map(f => ({ id: f.id, titulo: f.nome, dica: `${f.w}x${f.h}`, nome: `${base}-${f.arq}.png`, tipo: "img" })), { id: "video", titulo: "Vídeo Stories e Status", dica: "1080x1920, 15 s, sem som", nome: `${base}-video-stories-status.mp4`, tipo: "video" }, { id: "foto", titulo: "Foto do produto", dica: "original", nome: `${base}-foto-produto.png`, tipo: "img" }];
  const els = {}; const status = h("span", { class: "meta", id: "mk-st" }, "Preparando…");
  const btnZip = h("button", { class: "btn lima", disabled: "disabled" }, "Baixar tudo (.zip)");
  const grade = h("div", { class: "mk-grade" });
  itens.forEach(it => {
    const area = h("div", { class: "mk-prev" + (it.id === "video" || it.id === "story" ? " alto" : "") }, h("span", { class: "meta" }, "gerando…"));
    const barra = h("i"), acoes = h("div", { class: "mk-acoes" });
    els[it.id] = { area, barra, acoes, it };
    grade.append(h("figure", { class: "mk-item" }, area, h("figcaption", {}, h("b", {}, it.titulo), h("span", { class: "meta" }, it.dica), h("div", { class: "mk-barra" }, barra), acoes)));
  });
  const legBox = h("div", { class: "mk-leg" });
  legendas(o, link).forEach(([titulo, texto]) => {
    const ta = h("textarea", { readonly: "readonly", rows: "6" }); ta.value = texto;
    legBox.append(h("div", { class: "mk-leg-i" }, h("div", { class: "mk-leg-t" }, h("b", {}, titulo), h("button", { class: "btn peq", onclick: async () => { try { await navigator.clipboard.writeText(ta.value); toast("Legenda copiada"); } catch { ta.select(); toast("Copie com o menu do celular"); } } }, "Copiar")), ta));
  });
  const histBox = h("div", { class: "mk-hist" }, h("span", { class: "meta" }, "Carregando o roteiro…"));
  let pack = null;
  const fundoEl = h("div", { class: "mk-fundo", role: "presentation" }, h("div", { class: "mk card", role: "dialog", "aria-modal": "true", "aria-label": "Mídia kit", tabindex: "-1" },
    h("div", { class: "mk-topo" }, h("div", {}, h("h3", {}, "Mídia kit"), h("span", { class: "meta" }, o.nome)), h("button", { class: "btn peq", onclick: () => fechar() }, "Fechar")),
    o.status === "esgotada" ? h("div", { class: "mk-aviso" }, "Essa oferta está marcada como esgotada. Confira antes de postar.") : "",
    grade, h("h4", {}, "Legendas prontas"), legBox, h("h4", {}, "Vídeo Reels, TikTok e Shorts (historinha com voz e música) · versão 25"), histBox, h("div", { class: "mk-rod" }, btnZip, status)));
  const tecla = e => { if (e.key === "Escape") fechar(); };
  function fechar() { fechou = true; document.removeEventListener("keydown", tecla); fundoEl.remove(); document.body.style.overflow = ""; }
  document.addEventListener("keydown", tecla); document.body.style.overflow = "hidden"; document.body.appendChild(fundoEl); fundoEl.querySelector(".mk")?.focus();

  function pronto(id, blob, nome, extra) {
    arquivos[nome] = blob; const e = els[id]; e.barra.parentElement.hidden = true; e.area.textContent = "";
    const url = URL.createObjectURL(blob);
    e.area.append(id === "video" ? h("video", { src: url, controls: "controls", playsinline: "playsinline", loop: "loop", muted: "muted" }) : h("img", { src: url, alt: e.it.titulo }));
    e.acoes.append(h("button", { class: "btn peq", onclick: () => baixar(blob, nome) }, "Baixar"));
    if (podeCompartilhar(blob, nome)) e.acoes.append(h("button", { class: "btn peq lima", onclick: async () => { try { await navigator.share({ files: [new File([blob], nome, { type: blob.type })], title: o.nome }); } catch { /* cancelou */ } } }, "Compartilhar"));
    if (extra) e.acoes.append(h("span", { class: "meta" }, extra));
    atualizarZip();
  }
  function falhou(id, msg) { const e = els[id]; e.barra.parentElement.hidden = true; e.area.textContent = ""; e.area.append(h("span", { class: "meta" }, msg)); atualizarZip(); }
  let pendentes = itens.length;
  function atualizarZip() { pendentes = itens.filter(it => !els[it.id].area.querySelector("img,video") && !els[it.id].area.textContent.startsWith("gerando")).length; const prontos = Object.keys(arquivos).length;
    btnZip.disabled = !prontos; status.textContent = els.video.area.textContent.startsWith("gerando") || els.video.area.querySelector(".meta")?.textContent === "gerando…" ? "Gerando o vídeo, pode deixar esta janela aberta…" : (prontos ? `${prontos} arquivos prontos` : ""); }
  btnZip.addEventListener("click", async () => {
    const lista = []; for (const [nome, blob] of Object.entries(arquivos)) lista.push({ nome, dados: new Uint8Array(await blob.arrayBuffer()) });
    const txt = legendas(o, link).map(([t, x]) => `=== ${t} ===\n${x}`).join("\n\n\n") + "\n"; lista.push({ nome: `${base}-legendas.txt`, dados: new TextEncoder().encode("\ufeff" + txt) });
    if (pack) lista.push({ nome: `${base}-media-kit.json`, dados: new TextEncoder().encode(JSON.stringify(pack, (k, v) => (k[0] === "_" ? undefined : v), 2)) });
    baixar(fazerZip(lista), `pingpromo-${base}-midia-kit.zip`); toast("Zip baixado");
  });


  let DIC_BASE = {}, DIC_CB = {};
  const aplicarDic = () => window.PPHistoria.registrarPronuncias(PPVoz.vozAtual() === "chatterbox" ? { ...DIC_BASE, ...DIC_CB } : DIC_BASE);
  async function montarHistoria() {
    try {
      if (!window.PPObj) await carregarScript(BASE_JS + "objetos.js?v=1");
      if (!window.PPToon) await carregarScript(BASE_JS + "toon.js?v=8");
      if (!window.PPHistoria) await carregarScript(BASE_JS + "historia.js?v=21");
      if (!window.PPVoz) await carregarScript(BASE_JS + "voz.js?v=5");
      try { const r = await fetch(BASE_JS + "taxonomia.json?t=" + Math.floor(Date.now() / 60000)); if (r.ok) window.PPHistoria.registrarTaxonomia(await r.json()); } catch { /* sem taxonomia: usa o reconhecimento antigo */ }
      try { const r = await fetch(BASE_JS + "tipos.json?t=" + Math.floor(Date.now() / 60000)); if (r.ok) { const rep = window.PPHistoria.registrarTipos(await r.json()); if (rep.erros.length) console.warn("tipos.json com erro:", rep.erros); } } catch { /* sem tipos extras */ }
      try { const r = await fetch(BASE_JS + "pronuncias.json?t=" + Math.floor(Date.now() / 60000)); if (r.ok) DIC_BASE = await r.json(); } catch { /* sem pronuncias extras */ }
      try { const r = await fetch(BASE_JS + "pronuncias-chatterbox.json?t=" + Math.floor(Date.now() / 60000)); if (r.ok) DIC_CB = await r.json(); } catch { /* sem pronuncias do Chatterbox */ }
      try { const r = await fetch(BASE_JS + "rodada3-vozes-pronuncias.json?t=" + Math.floor(Date.now() / 60000)); if (r.ok) DIC_CB = { ...(await r.json()), ...DIC_CB }; } catch { /* dicionário da rodada 3 ainda não existe */ }
    } catch { histBox.textContent = "Não consegui carregar o gerador de historinha. As artes acima continuam valendo."; return; }
    if (fechou) return;
    const PH = window.PPHistoria, copia = async (txt, msg) => { try { await navigator.clipboard.writeText(txt); toast(msg); } catch { toast("Copie com o menu do celular"); } };
    const area = (txt, rows, ro = true) => { const ta = h("textarea", { rows: String(rows) }); if (ro) ta.setAttribute("readonly", "readonly"); ta.value = txt; return ta; };
    let modelo = "historia", variante = 0, B = null; const parInfo = h("div", { class: "meta" });
    const todas = (ext.outras || []).filter(x => x.id !== o.id && x.preco && x.status !== "esgotada" && x.loja !== "Amazon").sort((a, c) => (c.categoria === o.categoria) - (a.categoria === o.categoria) || new Date(c.criado_em) - new Date(a.criado_em)).slice(0, 60);
    const mesmas = todas.filter(x => PH.mesmoTipo(o, x)), outras = (mesmas.length ? mesmas : todas).slice(0, 60);
    const sel = h("select", { class: "mk-sel" }, Object.entries(PH.modelosDisponiveis(outras.length > 0)).map(([k, v]) => h("option", { value: k }, v)));
    const selB = h("select", { class: "mk-sel", hidden: "hidden" }, [h("option", { value: "auto" }, mesmas.length ? "Escolher sozinho (mesmo tipo)" : "Escolher sozinho (melhor par)"), ...outras.map(x => h("option", { value: x.id }, `${String(x.nome).slice(0, 48)} (${x.loja}, ${brl(x.preco)})`))]);
    const escolheB = () => { B = selB.value === "auto" ? PH.melhorPar(o, outras) : (outras.find(x => x.id === selB.value) || null); if (modelo === "versus") parInfo.textContent = B ? `Comparando com: ${String(B.nome).slice(0, 70)} (${B.loja}, ${brl(B.preco)})` : "Não achei oferta parecida para comparar. Escolha uma na lista."; };
    const roteiroBox = h("textarea", { rows: "9" }), info = h("div", { class: "meta" }), avisosBox = h("div"), legBoxH = h("div", { class: "mk-leg" });
    const barra = h("i"), caixa = h("div", { class: "mk-barra", hidden: "hidden" }, barra), saida = h("div", { class: "mk-prev alto", hidden: "hidden" }), msg = h("span", { class: "meta" }, "Sai em MP4 com voz e música, só quando você pedir. Um por vez. Na primeira vez baixa a voz (dezenas de MB) e guarda no navegador.");
    const btn = h("button", { class: "btn lima" }, "Gerar vídeo com voz e música"), btnR = h("button", { class: "btn lima" }, "Gerar com o motor do PC (Remotion)");
    /* voz e música: o que você escolher vale para todos os vídeos até mudar */
    const selVoz = h("select", { class: "mk-sel" }, PPVoz.OPCOES_VOZ.map(v => h("option", { value: v.id }, v.nome)));
    selVoz.value = PPVoz.vozAtual(); selVoz.addEventListener("change", () => PPVoz.usarVoz(selVoz.value));
    const btnVoz = h("button", { class: "btn peq" }, "Ouvir voz"), msgVoz = h("span", { class: "meta" });
    btnVoz.addEventListener("click", async () => {
      if (btnVoz.disabled) return; btnVoz.disabled = true; aplicarDic(); msgVoz.textContent = PPVoz.vozAtual() === "chatterbox" ? "Pedindo a voz ao seu PC…" : "Preparando a voz (a primeira vez baixa o modelo)…";
      try {
        const b = await PPVoz.amostra("Será que esse produto vale a pena? Vamos ver os números. Na AliExpress ele está saindo por trezentos e cinquenta reais.", PH.falar, p => { msgVoz.textContent = `Baixando a voz… ${Math.round(p * 100)}%`; });
        const c = new (window.AudioContext || window.webkitAudioContext)(), s2 = c.createBufferSource(); s2.buffer = c.createBuffer(1, b.length, b.sampleRate); s2.buffer.copyToChannel(b.getChannelData(0), 0); s2.connect(c.destination); s2.start(); msgVoz.textContent = "Tocando…"; s2.onended = () => { msgVoz.textContent = ""; try { c.close(); } catch { /* ok */ } };
      } catch (e) { console.warn(e); msgVoz.textContent = PPVoz.vozAtual() === "chatterbox" ? String(e.message || "A voz do PC não respondeu.") : "Essa voz não carregou neste aparelho. Use a Piper."; }
      finally { btnVoz.disabled = false; }
    });
    let MUS = null; const selMus = h("select", { class: "mk-sel" }, [h("option", { value: "auto" }, "Música: automática (combina com o estilo)"), h("option", { value: "sint" }, "Música simples criada no painel"), h("option", { value: "nenhuma" }, "Sem música")]);
    const audioPrev = h("audio", { controls: "controls", preload: "none", hidden: "hidden" }), credito = h("div", { class: "meta" });
    PPVoz.listaMusicas(BASE_JS).then(l => { MUS = l; l.faixas.forEach(f => selMus.append(h("option", { value: f.id }, `Música: ${f.titulo} (${f.estilo})`))); }).catch(() => { /* sem lista: fica a música simples */ });
    selMus.addEventListener("change", () => { const f = MUS && MUS.faixas.find(x => x.id === selMus.value); audioPrev.hidden = !f; if (f) { audioPrev.src = BASE_JS + f.arquivo; audioPrev.play().catch(() => {}); } else audioPrev.pause(); });
    const btnJson = h("button", { class: "btn peq" }, "Copiar pacote (JSON)");
    function refazer() {
      escolheB(); pack = PH.montar(o, { link, modelo, variante, b: modelo === "versus" ? B : null }); const hs = pack.historinha;
      roteiroBox.value = hs.linhas.map(l => l.fala).join("\n");
      info.textContent = `${hs.palavras} palavras, cerca de ${hs.duracao_s} s. Uma fala por linha: pode editar o texto, mas mantenha ${hs.linhas.length} linhas. Voz e música: escolha abaixo.`;
      avisosBox.textContent = ""; pack.avisos.forEach(a => avisosBox.append(h("div", { class: "mk-aviso" }, a)));
      legBoxH.textContent = ""; Object.entries(hs.legendas).forEach(([k, v]) => legBoxH.append(h("div", { class: "mk-leg-i" }, h("div", { class: "mk-leg-t" }, h("b", {}, k[0].toUpperCase() + k.slice(1)), h("button", { class: "btn peq", onclick: () => copia(v, "Legenda copiada") }, "Copiar")), area(v, 6))));
    }
    sel.addEventListener("change", () => { modelo = sel.value; variante = 0; selB.hidden = modelo !== "versus"; refazer(); });
    selB.addEventListener("change", refazer);
    refazer();
    btnJson.addEventListener("click", () => copia(JSON.stringify(pack, (k, v) => (k[0] === "_" ? undefined : v), 2), "Pacote copiado (JSON)"));
    const rodar = async (remoto) => {
      if (pack.flags.esgotada) return toast("Oferta esgotada: não vale gerar vídeo.");
      if (FILA.ocupado) return toast("Já tem uma historinha sendo gerada. Espere terminar.");
      const textos = roteiroBox.value.split("\n").map(x => x.trim()).filter(Boolean), base0 = pack.historinha.linhas;
      if (textos.length !== base0.length) return toast(`Mantenha ${base0.length} falas, uma por linha.`);
      const linhas = base0.map((l, i) => ({ ...l, fala: textos[i] }));
      if (pack.historinha.modelo === "versus" && B) M.fotoB = await carregarFoto(B.imagem);
      if (remoto) { try { const ok = await fetch(MOTOR + "/saude", LNA); if (!ok.ok) throw new Error("HTTP " + ok.status); } catch (e) { console.warn("motor", e); return toast("Não consegui falar com o motor do PC. Se o navegador pediu permissão para acessar dispositivos na rede local, toque em Permitir e tente de novo. [" + location.origin + " · " + (e && e.message || e) + "]"); } }
      FILA.ocupado = true; btn.disabled = btnR.disabled = sel.disabled = selB.disabled = true; caixa.hidden = false; saida.hidden = true; saida.textContent = ""; const ini = performance.now(), cancel = () => fechou || (performance.now() - ini) / 1000 > TEMPO_MAX_S;
      const prog = (de, ate) => p => { barra.style.width = Math.round((de + (ate - de) * p) * 100) + "%"; };
      let bufs = null, durs = null, avisoVoz = "";
      try {
        aplicarDic(); msg.textContent = PPVoz.vozAtual() === "chatterbox" ? "Pedindo a voz ao seu PC…" : "Preparando a voz (a primeira vez demora mais)…";
        for (let tent = 0; tent < 2 && !bufs; tent++) {
          try {
            await PPVoz.prepararVozes(linhas, (p, id) => { prog(0, 0.25)(p); msg.textContent = `Baixando a voz, só na primeira vez… ${Math.round(p * 100)}%`; });
            if (cancel()) throw new Error("cancelado");
            bufs = await PPVoz.sintetizar(linhas, PH.falar, p => { prog(0.25, 0.5)(p); msg.textContent = `Gravando a voz… ${Math.round(p * 100)}%`; }, cancel);
            if (!bufs) throw new Error("cancelado"); durs = bufs.map(b => b.duration);
          } catch (e) {
            if (cancel()) throw e; console.warn("voz falhou", e); bufs = null; durs = null;
            if (tent === 0 && PPVoz.vozAtual().startsWith("k-")) { PPVoz.usarVoz("piper"); selVoz.value = "piper"; avisoVoz = " A voz Kokoro não carregou neste aparelho, então usei a Piper (a escolha voltou para Piper)."; msg.textContent = "Voz Kokoro falhou, tentando a Piper…"; continue; }
            avisoVoz = " A voz não carregou neste aparelho/rede, então saiu só com música. Tente de novo no Chrome com Wi-Fi."; break;
          }
        }
        PH.aplicarLinhas(pack, linhas, durs); const hs = pack.historinha;
        msg.textContent = "Montando música e efeitos…"; barra.style.width = "52%";
        let musBuf = undefined, faixa = null, textoCred = "";
        if (selMus.value === "nenhuma") musBuf = null;
        else if (selMus.value !== "sint" && MUS) {
          try { faixa = selMus.value === "auto" ? PPVoz.escolherMusica(MUS, pack.historinha.modelo, [...String(o.nome)].reduce((a, c) => a + c.charCodeAt(0), 0) + variante) : MUS.faixas.find(x => x.id === selMus.value); musBuf = await PPVoz.carregarMusica(MUS, faixa); textoCred = `${MUS.credito} · faixa "${faixa.titulo}"`; }
          catch (e) { console.warn("música falhou", e); musBuf = undefined; faixa = null; avisoVoz += " A música não carregou, usei a música simples."; }
        }
        const audio = await PPVoz.mixar(hs.cenas, bufs, hs.duracao_s, musBuf);
        credito.textContent = "";
        if (textoCred) credito.append("Crédito da música (cole na legenda ou descrição): ", h("b", {}, textoCred), " ", h("button", { class: "btn peq", onclick: () => copia(textoCred, "Crédito copiado") }, "Copiar"));
        const r = remoto ? await gerarRemoto(pack, o, B, audio, p => { prog(0.55, 1)(p); msg.textContent = `Renderizando no PC… ${Math.round(p * 100)}%`; }, cancel)
          : await gerarVideo(o, M, p => { prog(0.55, 1)(p); msg.textContent = `Gerando o vídeo… ${Math.round(p * 100)}%`; }, cancel, { desenho: PH.desenho(pack, o, M), dur: hs.duracao_s, audio });
        if (fechou) return;
        if (!r || r.erro) { msg.textContent = (r && r.erro) || "Demorou demais ou foi cancelado. Use os cards e o vídeo de 15 s acima."; return; }
        const nomeH = `${base}-video-reels-tiktok-shorts.${r.ext}`; arquivos[nomeH] = r.blob; saida.hidden = false;
        saida.append(h("video", { src: URL.createObjectURL(r.blob), controls: "controls", playsinline: "playsinline", loop: "loop" }));
        const acoes = h("div", { class: "mk-acoes" }, h("button", { class: "btn peq", onclick: () => baixar(r.blob, nomeH) }, "Baixar o vídeo"));
        if (podeCompartilhar(r.blob, nomeH)) acoes.append(h("button", { class: "btn peq lima", onclick: async () => { try { await navigator.share({ files: [new File([r.blob], nomeH, { type: r.blob.type })], title: o.nome }); } catch { /* cancelou */ } } }, "Compartilhar"));
        if (r.audioSolto) { const nomeA = `${base}-historinha-audio.wav`; arquivos[nomeA] = r.audioSolto; acoes.append(h("button", { class: "btn peq", onclick: () => baixar(r.audioSolto, nomeA) }, "Baixar o áudio")); }
        saida.after(acoes);
        msg.textContent = `Pronto em ${Math.round((performance.now() - ini) / 1000)} s.${avisoVoz}${r.aviso ? " " + r.aviso : ""}`; atualizarZip();
      } catch (e) { msg.textContent = cancel() ? "Demorou demais ou foi cancelado. Use os cards e o vídeo de 15 s acima." : "Não deu certo. Use os cards e o vídeo de 15 s acima."; console.warn(e); }
      finally { FILA.ocupado = false; caixa.hidden = true; btn.disabled = btnR.disabled = sel.disabled = selB.disabled = false; }
    };
    btn.addEventListener("click", () => rodar(false)); btnR.addEventListener("click", () => rodar(true));
    histBox.textContent = "";
    histBox.append(h("div", { class: "mk-acoes" }, h("b", {}, "Estilo do vídeo"), sel, selB, parInfo, h("button", { class: "btn peq", onclick: () => { variante++; refazer(); } }, "Variar final")),
      avisosBox, h("div", { class: "mk-leg-t" }, h("b", {}, "Roteiro (uma fala por linha)"), h("button", { class: "btn peq", onclick: () => copia(roteiroBox.value, "Roteiro copiado") }, "Copiar")), roteiroBox, info,
      h("div", { class: "mk-acoes" }, h("b", {}, "Voz"), selVoz, btnVoz, msgVoz), h("div", { class: "mk-acoes" }, selMus, audioPrev),
      h("div", { class: "mk-acoes" }, btn, btnR, btnJson), caixa, msg, saida, credito,
      h("b", {}, "Legendas da historinha"), legBoxH);
  }
  // montar tudo
  const M = { marca: null, lojaLogo: null, foto: null, fotoB: null };
  [M.marca, M.lojaLogo, M.foto] = await Promise.all([carregar(SITE + "/logo.png").catch(() => null), LOGO[o.loja] ? carregar(LOJAS + LOGO[o.loja]).catch(() => null) : null, carregarFoto(o.imagem)]);
  if (fechou) return;
  if (!M.foto) status.textContent = "Não consegui carregar a foto do produto: as artes saem sem foto.";
  for (const f of FORMATOS) {
    const cv = document.createElement("canvas"); cv.width = f.w; cv.height = f.h; desenhar(cv.getContext("2d"), f, o, M, null);
    pronto(f.id, await blobDe(cv), `${base}-${f.arq}.png`); await dorme(0);
  }
  if (M.foto) { const cv = document.createElement("canvas"); cv.width = M.foto.naturalWidth; cv.height = M.foto.naturalHeight; cv.getContext("2d").drawImage(M.foto, 0, 0); const b = await blobDe(cv); if (b) pronto("foto", b, `${base}-foto-produto.png`); else falhou("foto", "indisponível"); }
  else falhou("foto", "sem foto");
  atualizarZip();
  montarHistoria(); // texto, instantâneo; o vídeo da historinha só sai quando você clicar
  // vídeo por último: demora mais
  const t0 = performance.now(); const r = await gerarVideo(o, M, p => { els.video.barra.style.width = Math.round(p * 100) + "%"; status.textContent = `Gerando o vídeo… ${Math.round(p * 100)}%`; }, () => fechou);
  if (fechou) return;
  if (!r || r.erro) { falhou("video", r?.erro || "Não deu para gerar o vídeo."); status.textContent = r?.erro || ""; return; }
  const nomeV = `${base}-video-stories-status.${r.ext}`; itens[3].nome = nomeV;
  pronto("video", r.blob, nomeV, r.aviso); status.textContent = `Pronto. Vídeo em ${Math.round((performance.now() - t0) / 1000)} s.`;
}

window.PPMidia = { abrir, _teste: { desenhar, FORMATOS, VIDEO, fazerZip, legendas, quebrar, gerarVideo } };
})();
