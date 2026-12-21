/* PingPromo · estilo "toon" dos vídeos (personagem 2D, cenas de metáfora, legenda palavra por palavra).
   Tudo desenhado aqui em canvas, com personagem e arte originais. Quem usa: historia.js (roteiros) e midia.js (grava o vídeo). */
(() => {
"use strict";
const W = 1080, H = 1920;
const FONTE = '"Arial Black","Segoe UI Black",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif';
const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
const PAL = { quente: ["#ff5a36", "#ff9a3d", "#b3261e"], azul: ["#2f8cff", "#69bcff", "#1747b8"], verde: ["#0fb9a1", "#46dcc6", "#087467"], roxo: ["#5b2bff", "#9d6bff", "#240d70"], escuro: ["#171d3a", "#26346a", "#0a0e1f"] };
const SKIN = "#f2b88c", SKIN2 = "#e29d70", INK = "#27151a", ORANGE = "#ff7a2f", BLUE = "#2f56c9", YEL = "#ffd23f", LIME = "#b6f23d", RED = "#ff3b4e", GREEN = "#1fcf6a";
const ST = { estilo: "historia", claro: false, limpo: false };
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => 1 - Math.pow(1 - lim(x), 3);
const back = x => { x = lim(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const brl = n => Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const hash = n => { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function linhas(c, txt, w) { const p = String(txt).split(/\s+/), out = []; let l = ""; for (const x of p) { const t = l ? l + " " + x : x; if (c.measureText(t).width > w && l) { out.push(l); l = x; } else l = t; } if (l) out.push(l); return out; }
const mixc = (h, h2, f) => { const a = parseInt(h.slice(1), 16), b = parseInt(h2.slice(1), 16), m = (x, y) => Math.round(((x) & 255) * (1 - f) + ((y) & 255) * f); return `rgb(${m(a >> 16, b >> 16)},${m(a >> 8, b >> 8)},${m(a, b)})`; };
function cartao(c, x, y, w, h, fill, borda, r = 36, sombra = true) {
  const duro = borda === "#1b1030"; // borda preta dura vira sombra difusa
  c.save(); if (sombra) { c.shadowColor = duro ? "rgba(4,2,20,.5)" : "rgba(0,0,0,.35)"; c.shadowBlur = duro ? 56 : 24; c.shadowOffsetY = duro ? 26 : 10; }
  rr(c, x, y, w, h, r); if (fill === "#fff") { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#e9ebfb"); c.fillStyle = g; } else c.fillStyle = fill; c.fill(); c.restore();
  if (borda && !duro) { rr(c, x, y, w, h, r); c.lineWidth = 5; c.strokeStyle = borda; c.stroke(); }
}
function texto(c, t, x, y, fs, cor, al = "center", peso = "900", fam = FONTE) { c.font = `${peso} ${fs}px ${fam}`; c.textAlign = al; c.fillStyle = cor; c.fillText(t, x, y); }
function ajusta(c, t, w, fsMax, peso = "900") { let fs = fsMax; c.font = `${peso} ${fs}px ${FONTE}`; while (fs > 22 && c.measureText(t).width > w) { fs -= 2; c.font = `${peso} ${fs}px ${FONTE}`; } return fs; }
function emoji(c, e, x, y, fs) { c.font = `${fs}px ${EMOJI}`; c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText(e, x, y); }

/* ---------- fundo ---------- */
const rgba = (rgb, a) => rgb.replace("rgb(", "rgba(").replace(")", "," + a + ")");
function vinheta(c, f) { const v = c.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(2,0,12,${f})`); c.fillStyle = v; c.fillRect(0, 0, W, H); }
function fundo(c, pal, t, chao, estilo = "historia") {
  const p = PAL[pal] || PAL.quente, K = "#07041a";
  if (estilo === "pode") { // claro com dot grid
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#f7f8fd"); g.addColorStop(1, "#e9ecf6"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const gl = c.createRadialGradient(W / 2, 800, 40, W / 2, 800, 900); gl.addColorStop(0, "rgba(255,255,255,.95)"); gl.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gl; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(40,44,110,.13)"; const sp = 46, ox = (t * 6) % sp, oy = (t * 9) % sp; for (let x = -sp + ox; x < W + sp; x += sp) for (let y = -sp + oy; y < H + sp; y += sp) { c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill(); }
    const a = c.createLinearGradient(0, 0, W, 0); a.addColorStop(0, mixc(p[0], "#ffffff", 0.1)); a.addColorStop(1, mixc(p[1], "#ffffff", 0.1)); c.fillStyle = a; c.fillRect(0, 0, W, 14);
    return;
  }
  if (estilo === "versus") { // grafite com grid
    c.fillStyle = "#0d1117"; c.fillRect(0, 0, W, H); const gl = c.createRadialGradient(W / 2, 820, 60, W / 2, 820, 900); gl.addColorStop(0, "rgba(60,90,200,.28)"); gl.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gl; c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(255,255,255,.055)"; c.lineWidth = 2; const sp = 80, ox = (t * 10) % sp, oy = (t * 10) % sp; c.beginPath(); for (let x = -sp + ox; x < W + sp; x += sp) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = -sp + oy; y < H + sp; y += sp) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
    vinheta(c, 0.55); return;
  }
  if (estilo === "tech") { // roxo com grid em perspectiva
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0e0426"); g.addColorStop(0.5, "#1b0a47"); g.addColorStop(1, "#0b0320"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const hz = 860, gl = c.createRadialGradient(W / 2, hz, 30, W / 2, hz, 800); gl.addColorStop(0, "rgba(190,80,255,.42)"); gl.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gl; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { const x = hash(i) * W, y = hash(i + 50) * hz * 0.9, a = 0.25 + 0.45 * Math.abs(Math.sin(t * 1.5 + i)); c.fillStyle = `rgba(255,255,255,${a})`; c.fillRect(x, y, 4, 4); }
    c.save(); c.beginPath(); c.rect(0, hz, W, H - hz); c.clip(); c.lineWidth = 3;
    for (let i = -14; i <= 14; i++) { c.strokeStyle = "rgba(170,110,255,.38)"; c.beginPath(); c.moveTo(W / 2 + i * 55, hz); c.lineTo(W / 2 + i * 420, H); c.stroke(); }
    for (let n = 0; n < 16; n++) { const u = (n + (t * 0.4) % 1) / 16, y = hz + u * u * (H - hz); c.strokeStyle = `rgba(190,130,255,${0.08 + 0.5 * u})`; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.restore();
    c.save(); c.strokeStyle = "rgba(230,160,255,.9)"; c.shadowColor = "#d27bff"; c.shadowBlur = 24; c.lineWidth = 4; c.beginPath(); c.moveTo(0, hz); c.lineTo(W, hz); c.stroke(); c.restore();
    vinheta(c, 0.55); return;
  }
  // historia: 2D vivo, cores da cena, sem raios nem grid
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc(p[1], "#ffffff", 0.05)); g.addColorStop(0.6, p[0]); g.addColorStop(1, mixc(p[2], K, 0.25)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const bl = [[200, 480, 420, 0.5], [900, 1000, 520, 0.9], [300, 1500, 380, 1.3]]; bl.forEach(([x, y, r, ph]) => { const gg = c.createRadialGradient(x + Math.sin(t * 0.5 + ph) * 40, y, 10, x, y, r); gg.addColorStop(0, "rgba(255,255,255,.22)"); gg.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gg; c.fillRect(0, 0, W, H); });
  c.fillStyle = "rgba(255,255,255,.07)"; const sp = 54; for (let x = 0; x < W + sp; x += sp) for (let y = 0; y < H + sp; y += sp) { const r2 = 5 * (0.4 + 0.6 * Math.abs(Math.sin((x + y) * 0.004 + t * 0.4))); c.beginPath(); c.arc(x + ((y / sp) % 2 ? sp / 2 : 0), y, r2, 0, 7); c.fill(); }
  if (chao) { const f = c.createLinearGradient(0, 1370, 0, H); f.addColorStop(0, mixc(p[2], K, 0.35)); f.addColorStop(1, mixc(p[2], K, 0.7)); c.fillStyle = f; c.fillRect(0, 1370, W, H - 1370); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(0, 1370, W, 8); }
  vinheta(c, 0.4);
}

/* ---------- títulos e legenda ---------- */
function titulo(c, t, sub, k) {
  if (!t) return; c.save(); const a = back(k); c.translate(W / 2, 150); c.scale(a, a);
  const hist = ST.estilo === "historia"; if (hist) c.rotate(-2 * Math.PI / 180); c.translate(-W / 2, -150);
  c.font = `900 66px ${FONTE}`; const ls = linhas(c, String(t).toUpperCase(), 740).slice(0, 2), h = ls.length * 78 + 40, cx = 490;
  if (hist) { rr(c, 60 + 14, 90 + 14, 860, h, 30); c.fillStyle = "#1b1030"; c.fill(); rr(c, 60, 90, 860, h, 30); c.fillStyle = "#fff"; c.fill(); c.lineWidth = 6; c.strokeStyle = "#1b1030"; c.stroke(); c.fillStyle = YEL; c.save(); rr(c, 60, 90, 860, h, 30); c.clip(); c.fillRect(60, 90, 22, h); c.restore(); }
  else cartao(c, 60, 90, 860, h, "#fff", "#1b1030", 34);
  ls.forEach((l, i) => texto(c, l, cx, 90 + 20 + 62 + i * 78, ajusta(c, l, 780, 66), "#1b1030"));
  if (sub) { c.font = `900 54px ${FONTE}`; const sl = linhas(c, String(sub).toUpperCase(), 700).slice(0, 2), sh = sl.length * 66 + 34, y = 90 + h + 24; if (hist) { rr(c, 110 + 10, y + 10, 760, sh, 26); c.fillStyle = "#1b1030"; c.fill(); rr(c, 110, y, 760, sh, 26); c.fillStyle = YEL; c.fill(); c.lineWidth = 6; c.strokeStyle = "#1b1030"; c.stroke(); } else cartao(c, 110, y, 760, sh, YEL, "#1b1030", 30); sl.forEach((l, i) => texto(c, l, cx, y + 16 + 52 + i * 66, ajusta(c, l, 720, 54), "#1b1030")); }
  c.restore();
}
const STOP = /^(de|do|da|dos|das|e|o|a|os|as|no|na|nos|nas|com|que|pra|para|em|um|uma|por|ou|se|ao|aos|à|é)$/i;
function legenda(c, cena, t) {
  const pal = String(cena.fala || "").split(/\s+/).filter(Boolean); if (!pal.length) return;
  const dur = Math.max(0.6, cena.voz_s || (cena.fim_s - cena.inicio_s - 0.3)), p = lim((t - cena.inicio_s - 0.12) / dur), peso = pal.map(x => 1 + x.length * 0.45), tot = peso.reduce((a, b) => a + b, 0);
  let acc = 0, ativo = pal.length - 1, ini = 0; for (let i = 0; i < pal.length; i++) { const a0 = acc; acc += peso[i] / tot; if (p <= acc) { ativo = i; ini = a0; break; } }
  const fim = acc, local = lim((p - ini) / Math.max(0.01, fim - ini));
  // grupos curtos: 2 a 3 palavras, sem terminar em "de/e/o/no"
  const grupos = []; let g = []; const fecha = () => { if (g.length) grupos.push(g); g = []; };
  pal.forEach((w, i) => { g.push(i); const n = g.reduce((s2, j) => s2 + pal[j].length, 0), ult = pal[i].replace(/[.,?!:;]$/, ""), pont = /[.,?!:;]$/.test(pal[i]);
    if (pont && g.length >= 2) fecha(); else if ((g.length >= 3 || n >= 17) && !STOP.test(ult)) fecha(); else if (g.length >= 4) fecha(); });
  fecha(); if (grupos.length > 1 && grupos[grupos.length - 1].length === 1 && grupos[grupos.length - 2].length < 3 && !/[.?!]$/.test(pal[grupos[grupos.length - 2][grupos[grupos.length - 2].length - 1]])) { const u = grupos.pop(); grupos[grupos.length - 1].push(u[0]); }
  const gr = grupos.find(x => x.includes(ativo)) || grupos[0], txt = gr.map(i => pal[i].toUpperCase().replace(/[.,;]$/, ""));
  let fs = 98; c.font = `900 ${fs}px ${FONTE}`; const esp = 28, larg = () => txt.reduce((s2, w) => s2 + c.measureText(w).width, 0) + esp * (txt.length - 1) + 30;
  while (fs > 34 && larg() > 960) { fs -= 4; c.font = `900 ${fs}px ${FONTE}`; }
  const y = 1610, pop = 1 + 0.12 * (0.9 + 0.1 * back(lim(local * 5)));
  let x = W / 2 - larg() / 2 + 15; c.save(); c.textAlign = "left"; c.lineJoin = "round"; c.miterLimit = 2;
  gr.forEach((idx, j) => { const w = txt[j], wd = c.measureText(w).width, on = idx === ativo; c.save(); c.translate(x + wd / 2, y - fs * 0.33); const sc = on ? pop : 1; c.scale(sc, sc); c.translate(-wd / 2, fs * 0.33);
    c.lineWidth = Math.round(fs * 0.26); c.strokeStyle = "#0a0615"; c.shadowColor = "rgba(0,0,0,.75)"; c.shadowBlur = 22; c.shadowOffsetY = 8; c.strokeText(w, 0, 0); c.shadowColor = "transparent";
    c.fillStyle = on ? YEL : "#fff"; c.fillText(w, 0, 0); c.restore(); x += wd + esp; }); c.restore();
}

/* ---------- personagem ---------- */
function linhaGrossa(c, pts, esp, cor) { c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = esp + 10; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.strokeStyle = cor; c.lineWidth = esp; c.stroke(); }
function personagem(c, x, y, s, pose, t, fala, opc = {}) {
  const cam = opc.camisa || ORANGE, calc = opc.calca || BLUE, bob = Math.sin(t * 3) * 5, tri = pose === "triste", fel = pose === "feliz" || pose === "aponta", cho = pose === "choque";
  const resp = 1 + Math.sin(t * 2.4) * 0.014, tre = opc.tremer ? Math.sin(t * 46) * 6 * s + Math.sin(t * 31) * 3 * s : 0;
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = "rgba(0,0,0,.30)"; c.beginPath(); c.ellipse(0, 8, 135 - Math.abs(bob) * 2, 24, 0, 0, 7); c.fill(); c.restore();
  c.save(); c.translate(x + tre, y + bob * s * 0.5); c.scale(s * (2 - resp), s * resp);
  // pernas e sapatos
  linhaGrossa(c, [[-48, -220], [-52, -40]], 36, SKIN); linhaGrossa(c, [[48, -220], [52, -40]], 36, SKIN);
  for (const sx of [-1, 1]) { c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.ellipse(sx * 58, -14, 46, 24, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = RED; c.fillRect(sx * 58 - 30, -12, 60, 7); }
  // bermuda
  c.beginPath(); c.moveTo(-100, -350); c.lineTo(100, -350); c.lineTo(108, -180); c.lineTo(12, -180); c.lineTo(0, -240); c.lineTo(-12, -180); c.lineTo(-108, -180); c.closePath(); c.fillStyle = calc; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  // mãos (alvos)
  const sw = Math.sin(t * 8) * 28;
  let L = [-140, -330], R = [140, -330];
  if (pose === "fala") { R = [200, -520 + sw]; L = [-150, -360]; }
  else if (pose === "feliz") { R = [175, -760 + sw]; L = [-150, -360]; }
  else if (pose === "aponta") { R = [210, -250 + Math.abs(sw)]; L = [-150, -360]; }
  else if (pose === "segura") { L = [-75, -470]; R = [75, -470]; }
  else if (cho) { L = [-120, -640]; R = [120, -640]; }
  else if (tri) { L = [-125, -300]; R = [125, -300]; }
  for (const [sx, h] of [[-1, L], [1, R]]) { linhaGrossa(c, [[sx * 96, -520], [(sx * 96 + h[0]) / 2 + sx * 18, (-520 + h[1]) / 2 + 10], h], 34, SKIN); }
  // camisa
  cartao(c, -108, -580, 216, 250, cam, INK, 44, false); c.save(); rr(c, -108, -580, 216, 250, 44); c.clip(); c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(-108, -580, 60, 250); c.restore();
  c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(0, -455, 40, 0, 7); c.fill(); c.stroke(); texto(c, "PP", 0, -441, 38, ORANGE);
  if (pose === "segura" || cho) for (const [sx, h] of [[-1, L], [1, R]]) { c.fillStyle = SKIN; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(h[0], h[1], 26, 0, 7); c.fill(); c.stroke(); }
  else for (const h of [L, R]) { c.fillStyle = SKIN; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(h[0], h[1], 26, 0, 7); c.fill(); c.stroke(); }
  // cabeça
  const hy = -700 + (tri ? 14 : 0), hx = tri ? -6 : 0;
  c.save(); c.translate(hx, hy); if (tri) c.rotate(-0.06);
  linhaGrossa(c, [[0, 90], [0, 130]], 40, SKIN);
  for (const sx of [-1, 1]) { c.fillStyle = SKIN2; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(sx * 122, 6, 26, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = SKIN; c.beginPath(); c.arc(0, 0, 122, 0, 7); c.fill(); if (opc.tremer) { c.fillStyle = `rgba(255,45,35,${0.3 + 0.12 * Math.sin(t * 9)})`; c.beginPath(); c.arc(0, 0, 122, 0, 7); c.fill(); } c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  // cabelo
  c.fillStyle = "#4a2b1a"; c.beginPath(); c.arc(0, 0, 126, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(70, -70, 20, -76); c.quadraticCurveTo(-60, -60, -126, 0); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(26, -134, 34, 0, 7); c.fill(); c.stroke();
  // olhos
  const piscou = (t % 3.2) > 3.08, dx = opc.olhar || 0;
  for (const sx of [-1, 1]) {
    if (piscou) { c.lineWidth = 7; c.strokeStyle = INK; c.beginPath(); c.moveTo(sx * 44 - 20, 8); c.lineTo(sx * 44 + 20, 8); c.stroke(); }
    else { c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.ellipse(sx * 44, 6, 27, cho ? 34 : 29, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(sx * 44 + dx + (tri ? 0 : 0), 10 + (tri ? 6 : 0), cho ? 8 : 12, 0, 7); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = "round"; c.beginPath();
    if (tri) { c.moveTo(sx * 44 - sx * 28, -38); c.lineTo(sx * 44 + sx * 28, -24 - 12 * 0); c.moveTo(0, 0); c.moveTo(sx * 70, -22); c.lineTo(sx * 20, -46); }
    else if (cho) { c.moveTo(sx * 20, -62); c.quadraticCurveTo(sx * 44, -78, sx * 70, -62); }
    else if (fel) { c.moveTo(sx * 20, -46); c.quadraticCurveTo(sx * 44, -64, sx * 70, -46); }
    else { c.moveTo(sx * 20, -44); c.lineTo(sx * 70, -46 + sx * 2); }
    c.stroke();
  }
  c.fillStyle = "rgba(255,105,120,.45)"; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 82, 46, 22, 14, 0, 0, 7); c.fill(); }
  c.fillStyle = SKIN2; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 36, 13, 10, 0, 0, 7); c.fill(); c.stroke();
  // boca
  c.strokeStyle = INK; c.lineWidth = 7; const ab = fala ? 8 + Math.abs(Math.sin(t * 13)) * 24 : 0;
  if (fala) { c.fillStyle = "#6b1f2a"; c.beginPath(); c.ellipse(0, 76, 30, ab, 0, 0, 7); c.fill(); c.stroke(); }
  else if (tri) { c.beginPath(); c.arc(0, 98, 30, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  else if (cho) { c.fillStyle = "#6b1f2a"; c.beginPath(); c.ellipse(0, 80, 20, 28, 0, 0, 7); c.fill(); c.stroke(); }
  else { c.beginPath(); c.arc(0, 66, 36, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  if (opc.tremer) for (let i = 0; i < 3; i++) { const q = (t * 1.3 + i / 3) % 1, sx2 = i === 1 ? 118 : -108 - i * 6; c.fillStyle = "#5dc4ff"; c.strokeStyle = INK; c.lineWidth = 4; c.globalAlpha = 1 - q * 0.6; c.beginPath(); c.ellipse(sx2, -70 + q * 150, 12, 18, 0, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1; }
  if (tri && !opc.tremer) { const q = (t * 1.4) % 1; c.fillStyle = "#5dc4ff"; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(-70, 44 + q * 90, 11, 17, 0, 0, 7); c.fill(); c.stroke(); }
  c.restore(); c.restore();
}
function fotoCaixa(c, img, x, y, w, h) {
  if (!img) { cartao(c, x, y, w, h, "#e7e1f7", null, 30, false); emoji(c, "📦", x + w / 2, y + h / 2 + 40, Math.min(w, h) * 0.4); return; }
  const r = Math.min(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * r, ih = img.naturalHeight * r; c.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
}

/* ---------- cenas de metáfora (ok=false: o problema; ok=true: resolvido) ---------- */
function barra(c, x, y, w, h, p, cor, fundo = "rgba(0,0,0,.35)") { rr(c, x, y, w, h, h / 2); c.fillStyle = fundo; c.fill(); if (p > 0.01) { c.save(); rr(c, x, y, w, h, h / 2); c.clip(); c.fillStyle = cor; c.fillRect(x, y, w * lim(p), h); c.restore(); } rr(c, x, y, w, h, h / 2); c.lineWidth = 5; c.strokeStyle = "#fff"; c.stroke(); }
function selo(c, txt, x, y, rot, cor, k) { if (k <= 0 || ST.limpo) return; c.save(); c.translate(x, y); c.rotate(rot); const a = back(k); c.scale(a, a); c.font = `900 78px ${FONTE}`; const w = c.measureText(txt).width + 70; cartao(c, -w / 2, -60, w, 120, cor === RED ? "#fff" : "#fff", "#1b1030", 22); texto(c, txt, 0, 26, 78, cor === GREEN ? "#0c8f48" : "#c4202f"); c.restore(); }

const META = {
  placa(c, k, t, ok, o, M) {
    const b = ok ? 100 * (1 - ease(k)) : 120 * ease(k), x0 = -340, x1 = 360, curva = x => b * Math.pow((x - x0) / (x1 - x0), 2);
    cartao(c, -440, 40, 120, 320, "#2a1b55", "#9d6bff", 20, false); c.fillStyle = "#6a4cff"; c.fillRect(-440, 70, 120, 14); // placa-mãe e encaixe
    c.fillStyle = "#111"; rr(c, -430, 120, 100, 30, 8); c.fill();
    c.beginPath(); for (let x = x0; x <= x1; x += 20) c.lineTo(x, 100 + curva(x)); for (let x = x1; x >= x0; x -= 20) c.lineTo(x, 220 + curva(x)); c.closePath(); c.fillStyle = "#15151f"; c.fill(); c.lineWidth = 8; c.strokeStyle = ok ? "#46dcc6" : "#9d6bff"; c.stroke();
    for (const fx of [-170, 20, 210]) { const fy = 160 + curva(fx); c.fillStyle = "#07070c"; c.beginPath(); c.arc(fx, fy, 62, 0, 7); c.fill(); c.strokeStyle = ok ? "#46dcc6" : "#4fd8ff"; c.lineWidth = 6; c.stroke(); c.save(); c.translate(fx, fy); c.rotate(t * 7); c.fillStyle = "#2b2b3d"; for (let i = 0; i < 5; i++) { c.rotate(Math.PI * 2 / 5); c.beginPath(); c.ellipse(0, -30, 13, 30, 0, 0, 7); c.fill(); } c.restore(); }
    if (ok) { const h = 160 * ease(k * 1.4); c.fillStyle = ORANGE; rr(c, 300, 330 - h, 34, h, 8); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.fillStyle = "#cfd3e6"; rr(c, 270, 330, 94, 26, 8); c.fill(); selo(c, "✓ FIRME", 30, 470, -0.04, GREEN, lim((k - 0.55) * 4)); }
    else { c.fillStyle = YEL; c.font = `900 70px ${FONTE}`; c.textAlign = "center"; texto(c, "GRAVIDADE ↓", 30, -20 + Math.sin(t * 6) * 6, 70, YEL); if (k > 0.55) { c.strokeStyle = RED; c.lineWidth = 8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-300 + i * 8, 90); c.lineTo(-312 + i * 12, 120 + i * 14); c.stroke(); } } selo(c, "MORREU", 40, 470, -0.08, RED, lim((k - 0.7) * 4)); }
  },
  ponta(c, k, t, ok) {
    const b = ok ? 0 : 90 * ease(k); cartao(c, -300, 150, 220, 260, "#fff", "#1b1030", 8, false); c.fillStyle = "#e8e8f5"; c.fillRect(-300, 150, 220, 260);
    c.save(); c.translate(-190, 140); c.rotate(b / 520); c.fillStyle = "#c08a50"; rr(c, -60, -18, 640, 36, 8); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.fillStyle = "#1a1a26"; rr(c, 470, -100 + 0, 110, 84, 10); c.fill(); c.stroke(); texto(c, "PESADO", 525, -48, 20, "#fff"); c.restore();
    c.font = `900 56px ${FONTE}`; selo(c, ok ? "✓ APOIADO" : "SÓ NUMA PONTA?", 40, 20, 0.02, ok ? GREEN : RED, lim(k * 4));
  },
  bateria(c, k, t, ok) {
    const nivel = ok ? ease(k) * 0.95 + 0.05 : 1 - ease(k) * 0.95, cor = nivel < 0.3 ? RED : nivel < 0.6 ? YEL : GREEN;
    cartao(c, -230, 60, 460, 250, "#1b1030", "#fff", 40, true); rr(c, 230, 130, 40, 110, 12); c.fillStyle = "#fff"; c.fill(); rr(c, -206, 84, 412 * nivel, 202, 26); c.fillStyle = cor; c.fill();
    texto(c, Math.round(nivel * 100) + "%", 0, 215, 110, "#fff"); if (ok) emoji(c, "⚡", 0, 20 + Math.sin(t * 6) * 8, 110); else if (nivel < 0.3) emoji(c, "🪫", 0, 30, 110);
    selo(c, ok ? "CARREGANDO" : "SEM BATERIA", 0, 420, ok ? 0.03 : -0.05, ok ? GREEN : RED, lim((k - 0.3) * 3));
  },
  teclado(c, k, t, ok) {
    for (let r = 0; r < 4; r++) for (let q = 0; q < 9; q++) { const i = r * 9 + q, x = -400 + q * 90 + (r % 2) * 20, y = 100 + r * 96, falha = !ok && hash(i) < 0.28 && k > 0.25, pisca = falha && ((t * 4 + i) % 1 < 0.5); const apertada = ok && (Math.floor(t * 6) + i * 3) % 11 === 0; cartao(c, x, y + (apertada ? 8 : 0), 78, 78, falha ? (pisca ? RED : "#7c1b28") : (ok ? "#e9fff3" : "#eef0ff"), "#1b1030", 14, !apertada); if (falha && pisca) texto(c, "✕", x + 39, y + 56, 44, "#fff"); }
    selo(c, ok ? "✓ TUDO RESPONDE" : "TECLA FALHOU", 0, 500, ok ? 0.03 : -0.05, ok ? GREEN : RED, lim((k - 0.35) * 3));
  },
  mouse(c, k, t, ok) {
    for (const [r, cor] of [[230, "#fff"], [150, RED], [70, "#fff"], [26, RED]]) { c.fillStyle = cor; c.beginPath(); c.arc(0, 260, r, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); }
    const dx = ok ? 0 : Math.sin(t * 4.5) * 230 * (1 - 0.0), dy = ok ? 0 : Math.cos(t * 3.7) * 150, px = ok ? 0 : dx, py = 260 + (ok ? 0 : dy);
    c.save(); c.translate(px, py); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 150); c.lineTo(42, 112); c.lineTo(84, 170); c.lineTo(112, 150); c.lineTo(70, 96); c.lineTo(124, 90); c.closePath(); c.fill(); c.stroke(); c.restore();
    selo(c, ok ? "✓ NA MOSCA" : "ERROU", 0, 560, ok ? 0.03 : -0.06, ok ? GREEN : RED, lim((k - 0.3) * 3));
  },
  fone(c, k, t, ok) {
    c.lineWidth = 26; c.lineCap = "round"; c.strokeStyle = "#fff"; c.beginPath(); c.arc(0, 220, 190, Math.PI, 0); c.stroke(); for (const sx of [-1, 1]) { cartao(c, sx * 190 - 62, 210, 124, 190, ok ? GREEN : "#2a2f55", "#fff", 40, false); }
    const amp = ok ? 60 : 60 * (1 - ease(k) * 0.7); c.lineWidth = 9; c.strokeStyle = ok ? LIME : "#fff"; c.beginPath(); for (let x = -420; x <= 420; x += 10) { const ruido = ok ? 0 : (hash(x + Math.floor(t * 12)) - 0.5) * 90 * ease(k); const y = 560 + Math.sin(x / 40 + t * 9) * amp + ruido; x === -420 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    selo(c, ok ? "✓ SOM LIMPO" : "CHIADO", 0, 700, ok ? 0.03 : -0.06, ok ? GREEN : RED, lim((k - 0.3) * 3));
  },
  disco(c, k, t, ok) {
    const p = ok ? ease(k * 1.8) : ease(k) * 0.32; emoji(c, ok ? "🚀" : "⏳", 0, 150, 160); barra(c, -400, 240, 800, 80, p, ok ? GREEN : YEL); texto(c, ok ? "PRONTO" : "CARREGANDO" + ".".repeat(1 + Math.floor(t * 3) % 3), 0, 400, 70, "#fff");
    selo(c, ok ? "✓ RÁPIDO" : "DEVAGAR", 0, 540, ok ? 0.03 : -0.05, ok ? GREEN : RED, lim((k - 0.3) * 3));
  },
  tela(c, k, t, ok) {
    const w = ok ? 760 : 420, h = ok ? 400 : 240; cartao(c, -w / 2, 80, w, h, "#12162e", "#fff", 24); const n = ok ? 3 : 1 + Math.floor(k * 5);
    for (let i = 0; i < n; i++) { const jx = ok ? -w / 2 + 20 + i * (w / 3 - 6) : -w / 2 + 10 + i * 36, jy = ok ? 100 : 96 + i * 22, jw = ok ? w / 3 - 30 : 260, jh = ok ? h - 60 : 130; cartao(c, jx, jy, jw, jh, ["#9d6bff", "#46dcc6", YEL, "#ff9a3d", "#69bcff"][i % 5], "#1b1030", 12, false); }
    cartao(c, -30, 80 + h, 60, 60, "#c6cbe3", null, 10, false); cartao(c, -120, 140 + h, 240, 24, "#c6cbe3", null, 10, false);
    selo(c, ok ? "✓ ESPAÇO DE SOBRA" : "APERTADO", 0, 120 + h + 160, ok ? 0.03 : -0.05, ok ? GREEN : RED, lim((k - 0.3) * 3));
  },
  costas(c, k, t, ok) {
    c.strokeStyle = "#fff"; c.lineWidth = 22; c.lineCap = "round"; c.beginPath(); c.moveTo(-200, 120); c.lineTo(-200, 440); c.lineTo(160, 440); c.moveTo(-200, 440); c.lineTo(-200, 560); c.moveTo(160, 440); c.lineTo(160, 560); c.stroke();
    c.strokeStyle = ok ? GREEN : RED; c.lineWidth = 16; c.beginPath(); for (let i = 0; i <= 10; i++) { const y = 140 + i * 30, x = -120 + (ok ? Math.sin(i * 0.5) * 6 : Math.sin(i * 1.2 + t * 8) * 26 * ease(k)); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    emoji(c, ok ? "😌" : "😣", -120, 110, 100); if (!ok) { c.strokeStyle = YEL; c.lineWidth = 9; for (let i = 0; i < 5; i++) { const a = i * 0.9 + t * 3; c.beginPath(); c.moveTo(-120 + Math.cos(a) * 80, 260 + Math.sin(a) * 80); c.lineTo(-120 + Math.cos(a) * 130, 260 + Math.sin(a) * 130); c.stroke(); } }
    selo(c, ok ? "✓ CONFORTO" : "DOR NAS COSTAS", 20, 680, ok ? 0.03 : -0.05, ok ? GREEN : RED, lim((k - 0.3) * 3));
  },
  cabo(c, k, t, ok) {
    c.strokeStyle = "#fff"; c.lineWidth = 22; c.lineCap = "round"; const quebra = !ok && k > 0.4; c.beginPath(); c.moveTo(-380, 260); c.bezierCurveTo(-250, 120, -120, 420, quebra ? -30 : 20, 260); c.stroke();
    if (quebra) { c.beginPath(); c.moveTo(60, 270); c.bezierCurveTo(140, 130, 270, 420, 380, 260); c.stroke(); c.fillStyle = YEL; for (let i = 0; i < 5; i++) { const a = t * 9 + i * 1.3; c.beginPath(); c.arc(15 + Math.cos(a) * 60, 265 + Math.sin(a) * 40, 9, 0, 7); c.fill(); } } else { c.beginPath(); c.moveTo(20, 260); c.lineTo(380, 260); c.stroke(); }
    for (const sx of [-1, 1]) cartao(c, sx * 380 - 36 + (sx < 0 ? 0 : 0), 226, 72, 70, "#c6cbe3", "#1b1030", 12, false);
    selo(c, ok ? "✓ RESISTENTE" : "QUEBROU", 0, 520, ok ? 0.03 : -0.05, ok ? GREEN : RED, lim((k - 0.3) * 3));
  },
  relogio(c, k, t, ok) {
    c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.arc(0, 260, 200, 0, 7); c.fill(); c.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * 170, 260 + Math.sin(a) * 170); c.lineTo(Math.cos(a) * 190, 260 + Math.sin(a) * 190); c.stroke(); }
    const a = (ok ? t * 2 : t * 7) - Math.PI / 2; c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 260); c.lineTo(Math.cos(a) * 150, 260 + Math.sin(a) * 150); c.stroke(); c.beginPath(); c.moveTo(0, 260); c.lineTo(Math.cos(a / 12) * 100, 260 + Math.sin(a / 12) * 100); c.stroke();
    selo(c, ok ? "✓ TEMPO ECONOMIZADO" : "TEMPO PERDIDO", 0, 560, ok ? 0.03 : -0.05, ok ? GREEN : RED, lim((k - 0.3) * 3));
  },
  dinheiro(c, k, t, ok) {
    emoji(c, ok ? "🐷" : "💸", 0, 300, 240); for (let i = 0; i < 6; i++) { const ph = (t * 0.7 + i / 6) % 1, x = (ok ? -200 + i * 80 : -240 + i * 96), y = ok ? 60 + ph * 140 : 90 + ph * 330; c.globalAlpha = ok ? 1 : 1 - ph * 0.6; emoji(c, "🪙", x, y, 70); } c.globalAlpha = 1;
    selo(c, ok ? "✓ ECONOMIZOU" : "DINHEIRO NO RALO", 0, 560, ok ? 0.03 : -0.05, ok ? GREEN : RED, lim((k - 0.3) * 3));
  },
};
META.calor = (c, k, t, ok) => {
  const n = ok ? 1 - ease(k) * 0.8 : 0.15 + ease(k) * 0.85, cor = n > 0.7 ? RED : n > 0.4 ? "#ff9a3d" : "#46b7ff";
  cartao(c, -60, 40, 120, 420, "#fff", "#1b1030", 60, false); rr(c, -34, 460 - 380 * n, 68, 380 * n, 34); c.fillStyle = cor; c.fill(); c.beginPath(); c.arc(0, 480, 70, 0, 7); c.fillStyle = cor; c.fill(); c.strokeStyle = "#1b1030"; c.lineWidth = 8; c.stroke();
  emoji(c, ok ? "❄️" : "🔥", 200, 200 + Math.sin(t * 6) * 10, 140); c.save(); c.translate(-210, 260); c.rotate(t * (ok ? 9 : 3)); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 6; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.ellipse(0, -52, 26, 56, 0, 0, 7); c.fill(); c.stroke(); } c.restore();
  selo(c, ok ? "✓ FRESQUINHO" : "SUPERAQUECEU", 0, 640, ok ? 0.03 : -0.05, ok ? GREEN : RED, lim((k - 0.3) * 3));
};
META.sinal = (c, k, t, ok) => {
  const fortes = ok ? 3 : 1; c.lineCap = "round"; for (let i = 0; i < 3; i++) { c.strokeStyle = i < fortes ? (ok ? GREEN : YEL) : "rgba(255,255,255,.35)"; c.lineWidth = 34; c.beginPath(); c.arc(0, 400, 90 + i * 90, Math.PI * 1.22, Math.PI * 1.78); c.stroke(); }
  c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 400, 26, 0, 7); c.fill(); if (!ok) emoji(c, "❌", 150, 140 + Math.sin(t * 6) * 8, 100);
  selo(c, ok ? "✓ SINAL FORTE" : "SINAL FRACO", 0, 600, ok ? 0.03 : -0.05, ok ? GREEN : RED, lim((k - 0.3) * 3));
};
META.escudo = (c, k, t, ok, o) => { emoji(c, "🛡️", 0, 330, 300 * back(k)); selo(c, "SEGURO BARATO", 0, 560, -0.04, GREEN, lim((k - 0.3) * 3)); };
META.raiva = (c, k, t, ok, o, M) => {
  const tr = !ok && Math.sin(t * 13) > 0.2, sh = ok ? 0 : (tr ? 1 : 0) * (Math.sin(t * 60) * 7);
  c.save(); c.translate(0, 120);
  // personagem sentado atrás da mesa
  personagem(c, -250, 760, 0.82, ok ? "feliz" : "choque", t, false);
  // mesa
  c.save(); c.translate(0, sh * 0.6); cartao(c, -470, 470, 940, 60, "#9a6a3a", INK, 16); c.fillStyle = "#7d5329"; c.fillRect(-440, 530, 60, 230); c.fillRect(380, 530, 60, 230);
  // monitor
  cartao(c, -60 + sh, 40, 460, 330, "#14122e", INK, 26); c.fillStyle = ok ? "#103d2a" : "#1e2a6b"; rr(c, -40 + sh, 60, 420, 290, 14); c.fill();
  if (ok) { texto(c, "PRONTO!", 170 + sh, 190, 64, GREEN); texto(c, "✓", 170 + sh, 300, 110, GREEN); }
  else { emoji(c, "⏳", 170 + sh, 170, 90); barra(c, -10 + sh, 215, 360, 34, 0.22 + 0.04 * Math.sin(t * 2), YEL); texto(c, "NÃO RESPONDE", 170 + sh, 320, 40, tr ? RED : "#ffd0d6"); }
  c.fillStyle = "#2a2750"; c.fillRect(150 + sh, 370, 40, 100); c.fillRect(100 + sh, 455, 140, 18);
  c.restore();
  if (!ok) {
    // punho batendo na mesa
    const b = Math.abs(Math.sin(t * 6.5)), py = 330 + b * 120; emoji(c, "👊", -70, py, 120);
    if (b > 0.8) { emoji(c, "💥", -70, 480, 100); }
    emoji(c, "💢", -330, 330 + Math.sin(t * 8) * 8, 90 + (tr ? 14 : 0));
    for (let i = 0; i < 3; i++) emoji(c, "💨", -430 + i * 60, 520 - ((t * 120 + i * 70) % 220), 50);
  } else { emoji(c, "✨", -380, 340 + Math.sin(t * 5) * 10, 90); emoji(c, "✨", 400, 300 + Math.cos(t * 5) * 10, 70); }
  c.restore();
};
META.obj = (c, k, t, ok, o, M, cena) => { if (window.PPObj) window.PPObj.desenhar(c, (cena && cena.ilu) || "generico", ok, t, k); if (cena && cena.emo && !ok) emoji(c, cena.emo, -210, -170, 90); };
META.pergunta = (c, k, t) => { texto(c, "?", 0, 400 + Math.sin(t * 5) * 14, 420, YEL); };

/* nuvem de "puff": troca mágica de objeto */
function puff(c, x, y, k, esc = 1) {
  if (k <= 0 || k >= 1) return; const a = 1 - k, r = (60 + 190 * ease(k)) * esc;
  c.save(); c.translate(x, y); c.globalAlpha = Math.min(1, a * 1.6);
  for (let i = 0; i < 9; i++) { const ang = i * 0.7 + 0.3, d = r * (0.55 + 0.3 * hash(i + 3)), rr2 = r * (0.34 + 0.2 * hash(i + 9)); c.beginPath(); c.arc(Math.cos(ang) * d, Math.sin(ang) * d * 0.8, rr2, 0, 7); c.fillStyle = i % 2 ? "#ffffff" : "#e6e1ff"; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); }
  c.beginPath(); c.arc(0, 0, r * 0.55, 0, 7); c.fillStyle = "#fff"; c.fill();
  c.globalAlpha = a; for (let i = 0; i < 6; i++) emoji(c, "✨", Math.cos(i * 1.05) * r * 1.2, Math.sin(i * 1.05) * r * 1.0, 54); c.restore();
}
/* reação do personagem: raiva/suor quando é problema, brilho quando resolveu */
function reacao(c, x, y, ok, t) {
  if (ok) { emoji(c, "✨", x + 110, y - 60 + Math.sin(t * 5) * 8, 70); emoji(c, "✨", x - 100, y + 10 + Math.cos(t * 5) * 8, 54); }
  else { const p = Math.sin(t * 8) > 0 ? 14 : 0; emoji(c, "💢", x + 120, y - 30, 96 + p); }
}
/* ---------- cenas ---------- */
function produtoSolto(c, o, pack, M, k, t, escala, cx, cy, semPreco) {
  const amazon = pack.flags.amazon_sem_foto_preco, preco = pack.oferta.preco, pct = pack.oferta.desconto_pct, fl = Math.sin(t * 1.8), sh = 1 - fl * 0.06;
  c.save(); c.translate(cx, cy); const sc = escala * back(k); c.save(); c.scale(sc, sc); c.fillStyle = "rgba(25,28,80,.20)"; c.beginPath(); c.ellipse(0, 300, 250 * sh, 32 * sh, 0, 0, 7); c.fill(); c.restore();
  c.scale(sc, sc); c.translate(0, fl * 14); c.rotate(Math.sin(t * 1.25) * 0.02);
  c.save(); c.shadowColor = "rgba(25,28,80,.30)"; c.shadowBlur = 46; c.shadowOffsetY = 32; fotoCaixa(c, amazon ? null : M.foto, -340, -330, 680, 600); c.restore();
  c.font = `900 46px ${FONTE}`; linhas(c, pack.oferta.nome_curto, 760).slice(0, 2).forEach((l, i) => texto(c, l, 0, 372 + i * 54, 46, "#1b1030"));
  if (!semPreco) texto(c, preco != null ? brl(preco) : "VEJA O PREÇO NA LOJA", 0, 500, preco != null ? 104 : 54, "#6a2cff");
  if (pct && preco != null && !semPreco) { c.save(); c.translate(320, -300); const pu = 1 + Math.sin(t * 6) * 0.05; c.scale(pu, pu); c.rotate(-0.2); c.fillStyle = RED; c.beginPath(); c.arc(0, 0, 92, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 6; c.stroke(); texto(c, `-${pct}%`, 0, 24, 62, "#fff"); c.restore(); }
  c.restore();
}
function cenaProduto(c, o, pack, M, k, t, escala = 1, cx = W / 2, cy = 820, semPreco = false) {
  if (ST.claro) return produtoSolto(c, o, pack, M, k, t, escala, cx, cy, semPreco);
  const amazon = pack.flags.amazon_sem_foto_preco, preco = pack.oferta.preco, pct = pack.oferta.desconto_pct;
  c.save(); c.translate(cx, cy + Math.sin(t * 1.8) * 16 * escala); const sc = escala * back(k); c.scale(sc, sc);
  c.transform(1, Math.sin(t * 1.4) * 0.012, Math.sin(t * 1.1) * 0.028, 1, 0, 0); c.rotate(Math.sin(t * 1.25) * 0.03); // tilt flutuante
  c.save(); c.shadowColor = "rgba(3,1,18,.55)"; c.shadowBlur = 90; c.shadowOffsetY = 70; rr(c, -400, -420, 800, semPreco ? 760 : 840, 70); c.fillStyle = "#fff"; c.fill(); c.restore();
  const alt = semPreco ? 760 : 840; rr(c, -400, -420, 800, alt, 70); const g = c.createLinearGradient(-400, -420, 300, 420); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#e4e7fb"); c.fillStyle = g; c.fill();
  c.save(); rr(c, -400, -420, 800, alt, 70); c.clip(); const bx = -700 + ((t * 0.45) % 1.8) * 1100; c.fillStyle = "rgba(255,255,255,.55)"; c.save(); c.transform(1, 0, -0.35, 1, 0, 0); c.fillRect(bx, -440, 70, alt + 40); c.restore(); c.restore();
  c.save(); rr(c, -350, -370, 700, 520, 48); c.fillStyle = "#f1f2fc"; c.fill(); c.clip(); fotoCaixa(c, amazon ? null : M.foto, -340, -360, 680, 500); c.restore();
  c.font = `900 46px ${FONTE}`; linhas(c, pack.oferta.nome_curto, 700).slice(0, 2).forEach((l, i) => texto(c, l, 0, 215 + i * 54, 46, "#1b1030"));
  if (!semPreco) { if (preco != null) texto(c, brl(preco), 0, 360, 112, "#6a2cff"); else texto(c, "VEJA O PREÇO NA LOJA", 0, 350, 56, "#6a2cff");
    if (pct && preco != null) { c.save(); c.translate(320, -330); const pu = 1 + Math.sin(t * 6) * 0.05; c.scale(pu, pu); c.rotate(-0.2 + Math.sin(t * 5) * 0.04); c.shadowColor = "rgba(255,59,78,.6)"; c.shadowBlur = 30; c.fillStyle = RED; c.beginPath(); c.arc(0, 0, 96, 0, 7); c.fill(); c.shadowColor = "transparent"; c.strokeStyle = "#fff"; c.lineWidth = 6; c.stroke(); texto(c, `-${pct}%`, 0, 24, 66, "#fff"); c.restore(); } }
  c.restore();
}
function cenaSolucao(c, o, pack, M, k, t) {
  c.save(); c.translate(W / 2, 850); c.lineWidth = 6; for (let i = 0; i < 3; i++) { const ph = ((t * 0.5 + i / 3) % 1); c.strokeStyle = `rgba(255,255,255,${0.28 * (1 - ph)})`; c.beginPath(); c.arc(0, 0, 380 + ph * 420, 0, 7); c.stroke(); } c.restore();
  cenaProduto(c, o, pack, M, k, t, 0.92, W / 2, 850); selo(c, "ACHADO!", 250, 390, 0.12, GREEN, lim((k - 0.2) * 4));
}
function cenaLista(c, cena, k, t, tema) {
  const it = cena.itens || [], n = Math.max(1, it.length), passo = Math.min(300, 1130 / n), alto = passo - 34, base = ST.estilo === "tech" ? 340 + (1130 - n * passo) / 3 : 350 + (1130 - n * passo) / 2;
  const fx = cena.fixos || 0;
  it.forEach((x, i) => {
    const pr = i < fx ? 1 : lim(k * 2.4 * (n - fx) - (i - fx) * 0.9), e = ease(pr); if (e <= 0.01) return;
    const y = base + i * passo, dir = i % 2 ? 1 : -1, dx = (1 - e) * 1100 * dir, cor = x.cor || LIME;
    c.save(); c.globalAlpha = Math.min(1, e * 1.6); c.translate(dx, 0);
    const neon = ST.estilo === "tech"; c.save(); c.shadowColor = neon ? "rgba(57,255,136,.55)" : "rgba(3,1,18,.55)"; c.shadowBlur = neon ? 44 : 50; c.shadowOffsetY = neon ? 0 : 24; rr(c, 80, y, 920, alto, 44); c.fillStyle = "rgba(14,8,40,.94)"; c.fill(); c.restore(); if (neon) { rr(c, 80, y, 920, alto, 44); c.lineWidth = 5; c.strokeStyle = "#39ff88"; c.stroke(); }
    c.save(); rr(c, 80, y, 920, alto, 44); c.clip(); c.fillStyle = neon ? "#39ff88" : cor; c.fillRect(80, y, 18, alto); const gg = c.createLinearGradient(80, y, 1000, y); gg.addColorStop(0, "rgba(255,255,255,.10)"); gg.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gg; c.fillRect(80, y, 920, alto); c.restore();
    emoji(c, x.ic || "✅", 185, y + alto / 2 + 32, 96);
    let fs = 60; c.font = `900 ${fs}px ${FONTE}`; let ls = linhas(c, x.t, 640); if (ls.length > 2) { fs = 48; c.font = `900 ${fs}px ${FONTE}`; ls = linhas(c, x.t, 640); } ls = ls.slice(0, 2);
    ls.forEach((l, j) => texto(c, l, 280, y + alto / 2 + fs * 0.34 + (j - (ls.length - 1) / 2) * (fs + 8), fs, "#fff", "left")); c.restore();
  });
}
function cenaPreco(c, o, pack, M, k, t) {
  const p = pack.oferta, ant = p.preco_antigo, pct = p.desconto_pct;
  cenaProduto(c, o, pack, M, back(k) > 0 ? lim(k * 3) : 0, t, 0.68, W / 2, 700, true);
  const ka = lim((k - 0.2) / 0.8), pk = lim((k - 0.3) / 0.7);
  if (ant && p.preco != null) { // preço antigo pequeno e riscado
    const a = ease(ka); c.save(); c.globalAlpha = a; const tx = "DE " + brl(ant); c.font = `900 56px ${FONTE}`; const w = c.measureText(tx).width;
    const mu = ST.claro ? "rgba(27,16,48,.6)" : "rgba(255,255,255,.7)"; if (ST.estilo !== "pode") texto(c, (o.loja || "").toUpperCase(), W / 2, 1070, 30, mu); texto(c, tx, W / 2, 1132, 56, ST.claro ? "rgba(27,16,48,.8)" : "rgba(255,255,255,.85)");
    c.strokeStyle = RED; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(W / 2 - w / 2 - 10, 1114); c.lineTo(W / 2 - w / 2 - 10 + (w + 20) * ease(lim((ka - 0.3) * 2.5)), 1114 - 8 * ease(lim((ka - 0.3) * 2.5))); c.stroke(); c.restore();
  } else if (o.loja && ST.estilo !== "pode") texto(c, (o.loja || "").toUpperCase(), W / 2, 1130, 34, ST.claro ? "rgba(27,16,48,.65)" : "rgba(255,255,255,.75)");
  // preço novo gigante com pop
  const ptxt = p.preco != null ? brl(p.preco) : "VEJA NA LOJA", fsz = ajusta(c, ptxt, 900, p.preco != null ? 210 : 110), sp = back(pk), pul = 1 + Math.sin(t * 4.2) * 0.015 * (pk >= 1 ? 1 : 0);
  if (sp > 0.01) { c.save(); c.translate(W / 2, 1330); c.scale(sp * pul, sp * pul); c.font = `900 ${fsz}px ${FONTE}`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = Math.round(fsz * 0.14); c.strokeStyle = ST.claro ? "#ffffff" : "#0a0615";
    c.shadowColor = ST.claro ? "rgba(25,28,80,.35)" : "rgba(182,242,61,.6)"; c.shadowBlur = 50; c.strokeText(ptxt, 0, 0); c.shadowColor = "transparent"; c.fillStyle = ST.claro ? "#17a34a" : "#fff"; c.fillText(ptxt, 0, 0); c.restore(); }
  if (pct && p.preco != null) { const kk = lim((k - 0.45) * 3); if (kk > 0) { c.save(); c.translate(W / 2 + 300, 470); const pu = back(kk) * (1 + Math.sin(t * 6) * 0.07); c.scale(pu, pu); c.rotate(-0.16); c.shadowColor = "rgba(255,59,78,.7)"; c.shadowBlur = 40; c.fillStyle = RED; c.beginPath(); c.arc(0, 0, 112, 0, 7); c.fill(); c.shadowColor = "transparent"; c.lineWidth = 8; c.strokeStyle = "#fff"; c.stroke(); texto(c, `-${pct}%`, 0, 28, 78, "#fff"); c.restore(); } }
  if (p.cupom) { const kc = back(lim((k - 0.55) * 3)); if (kc > 0) { c.save(); c.translate(W / 2, 1430); c.scale(kc, kc); c.font = `900 48px ${FONTE}`; const tx = "CUPOM  " + p.cupom, w = c.measureText(tx).width + 90; cartao(c, -w / 2, -50, w, 100, YEL, "#1b1030", 50); texto(c, tx, 0, 17, 48, "#1b1030"); c.restore(); } }
}
function cenaVeredito(c, o, pack, M, k, t, cena) {
  const v = cena.veredito || { t: "VALE", cor: GREEN, ic: "✓" }, a = back(lim(k * 2.2)), rows = (cena.linhas || []).slice(0, 3), ok = v.ic === "✓", no = v.ic === "✗", cor = no ? "#e5283c" : ok ? "#17b862" : v.cor;
  c.save(); c.translate(W / 2, 450); const pul = 1 + Math.sin(t * 4) * 0.02; c.scale(a * pul, a * pul);
  c.shadowColor = rgba(mixc(cor.length === 7 ? cor : "#17b862", "#000000", 0), 0.55); c.shadowBlur = 60; c.shadowOffsetY = 26; c.fillStyle = cor; c.beginPath(); c.arc(0, 0, 175, 0, 7); c.fill(); c.shadowColor = "transparent"; c.lineWidth = 14; c.strokeStyle = "#fff"; c.stroke();
  c.strokeStyle = "#fff"; c.lineWidth = 38; c.lineCap = "round"; c.lineJoin = "round";
  if (ok) { c.beginPath(); c.moveTo(-72, 6); c.lineTo(-18, 62); c.lineTo(78, -58); c.stroke(); } else if (no) { c.beginPath(); c.moveTo(-60, -60); c.lineTo(60, 60); c.moveTo(60, -60); c.lineTo(-60, 60); c.stroke(); } else texto(c, v.ic, 0, 52, 170, "#fff");
  c.restore();
  const ta = back(lim(k * 2 - 0.3)); if (ta > 0.01) { c.save(); c.translate(W / 2, 740); c.scale(ta, ta); c.font = `900 118px ${FONTE}`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 22; c.strokeStyle = "#fff"; c.strokeText(v.t, 0, 0); c.fillStyle = cor; c.fillText(v.t, 0, 0); c.restore(); }
  cenaProduto(c, o, pack, M, lim((k - 0.15) * 3), t, 0.4, W / 2, 1030, true);
  const y0 = 1230; rows.forEach((r, i) => { const aa = back(lim(k * 3 - 0.5 - i * 0.35)); if (aa <= 0) return; const y = y0 + i * 98; c.save(); c.translate(W / 2, y + 40); c.scale(aa, aa); c.translate(-W / 2, -y - 40);
    c.save(); c.shadowColor = "rgba(25,28,80,.22)"; c.shadowBlur = 30; c.shadowOffsetY = 12; rr(c, 150, y, 780, 82, 41); c.fillStyle = "#fff"; c.fill(); c.restore();
    emoji(c, r[0], 215, y + 57, 46); texto(c, r[1], 275, y + 55, 34, "#6b6f94", "left", "800"); texto(c, r[2], 890, y + 57, 40, "#1b1030", "right"); c.restore(); });
}
function cenaVersus(c, o, pack, M, k, t, cena) {
  const B = pack.versus, A = pack.oferta; if (!B) return;
  const pa = A.preco || 0, pb = B.preco || 0, venceA = pa <= pb, dif = Math.abs(pa - pb);
  [[A, M.foto, 250, venceA], [B, M.fotoB, 830, !venceA]].forEach(([x, img, cx, vence], i) => {
    const a = back(lim(k * 2.4 - i * 0.3)); if (a <= 0.01) return; const fl = Math.sin(t * 1.8 + i) * 10; c.save(); c.translate(cx, 800 + fl); c.scale(a, a);
    c.save(); c.shadowColor = vence && k > 0.6 ? "rgba(57,255,136,.45)" : "rgba(0,0,0,.6)"; c.shadowBlur = 50; c.shadowOffsetY = 24; rr(c, -215, -330, 430, 470, 50); c.fillStyle = "#1a2030"; c.fill(); c.restore();
    c.save(); rr(c, -215, -330, 430, 470, 50); c.clip(); c.fillStyle = "#f1f2fc"; c.fillRect(-215, -330, 430, 470); fotoCaixa(c, img, -205, -320, 410, 450); c.restore();
    if (vence && k > 0.6) { rr(c, -215, -330, 430, 470, 50); c.lineWidth = 6; c.strokeStyle = "#39ff88"; c.stroke(); }
    c.font = `900 38px ${FONTE}`; linhas(c, x.nome_curto, 420).slice(0, 2).forEach((l, j) => texto(c, l, 0, 200 + j * 44, 38, "#fff"));
    const pt = x.preco != null ? brl(x.preco) : "—"; texto(c, pt, 0, 322, ajusta(c, pt, 420, 70), vence && k > 0.6 ? "#39ff88" : "#c9d1e6");
    if (vence && k > 0.6) { const q = back(lim((k - 0.6) * 4)); c.save(); c.translate(0, -352); c.scale(q, q); rr(c, -110, -34, 220, 68, 34); c.fillStyle = "#39ff88"; c.fill(); texto(c, "MAIS BARATO", 0, 12, 27, "#0d1117"); c.restore(); }
    c.restore(); });
  const sv = back(lim(k * 2 - 0.2)); if (sv > 0.01) { c.save(); c.translate(W / 2, 800); const pu = 1 + Math.sin(t * 5) * 0.05; c.rotate(-0.08); c.scale(sv * pu, sv * pu); c.font = `900 150px ${FONTE}`; c.textAlign = "center"; c.lineJoin = "round"; const g = c.createLinearGradient(0, -150, 0, 40); g.addColorStop(0, "#ffe14a"); g.addColorStop(1, "#ff2d87"); c.shadowColor = "rgba(255,45,135,.8)"; c.shadowBlur = 50; c.lineWidth = 26; c.strokeStyle = "#0d1117"; c.strokeText("VS", 0, 44); c.shadowColor = "transparent"; c.fillStyle = g; c.fillText("VS", 0, 44); c.restore(); }
  const bq = back(lim(k * 2.2 - 0.4)); if (bq > 0.01) { const tx = cena.rotulo === "DIFERENÇA" && dif >= 0.5 ? "DIFERENÇA: " + brl(dif) : "QUAL COMPENSA?"; c.save(); c.translate(W / 2, 1335); c.rotate(-0.04); c.scale(bq, bq); c.save(); c.shadowColor = "rgba(229,40,60,.5)"; c.shadowBlur = 40; rr(c, -460, -62, 920, 124, 20); c.fillStyle = "#e5283c"; c.fill(); c.restore(); texto(c, tx, 0, 22, ajusta(c, tx, 840, 70), "#fff"); c.restore(); }
}
function cenaCTA(c, o, pack, t, k, tema) {
  const a = back(lim(k * 2)); c.save(); c.translate(W / 2, 520); c.scale(a, a);
  cartao(c, -420, -160, 840, 320, "#fff", "#1b1030", 44); texto(c, "ACHE NA", 0, -60, 62, "#1b1030"); texto(c, "PINGPROMO BR", 0, 50, ajusta(c, "PINGPROMO BR", 760, 104), ORANGE); texto(c, "pingpromobr.com.br", 0, 120, 44, "#6a2cff"); c.restore();
  ["Telegram", "WhatsApp", "Discord"].forEach((n, i) => { const q = back(lim(k * 3 - 0.6 - i * 0.25)); if (q <= 0) return; c.save(); c.translate(190 + i * 350, 800); c.scale(q, q); cartao(c, -150, -50, 300, 100, "#fff", "#1b1030", 50); texto(c, n, 0, 14, 40, "#1b1030"); c.restore(); });
  const pb = 1 + Math.sin(t * 6) * 0.04; c.save(); c.translate(W / 2, 1000); c.scale(pb, pb); cartao(c, -380, -70, 760, 140, RED, "#fff", 70); texto(c, "ENTRA E CONFERE", 0, 26, 64, "#fff"); c.restore();
  c.fillStyle = "rgba(255,255,255,.85)"; c.font = `700 28px ${FONTE}`; c.textAlign = "center"; const l1 = "Preço e estoque podem mudar. Posso receber comissão pelas compras."; c.font = `700 ${ajusta(c, l1, 980, 28, "700")}px ${FONTE}`; c.fillText(l1, W / 2, 1800); c.font = `700 28px ${FONTE}`; c.fillText("PingPromo • por Tacet", W / 2, 1850);
}

/* ---------- desenho principal ---------- */
function desenho(pack, o, M) {
  const h = pack.historinha;
  return (c, F, _o, _M, t) => {
    const cenas = h.cenas; t = Math.min(Math.max(0, t || 0), h.duracao_s - 0.01);
    let i = cenas.findIndex(x => t >= x.inicio_s && t < x.fim_s); if (i < 0) i = cenas.length - 1;
    const cena = cenas[i], dt = t - cena.inicio_s, k = lim(dt / Math.max(0.3, cena.fim_s - cena.inicio_s)), fala = dt > 0.1 && dt < (cena.voz_s || 9) + 0.15, tp = cena.tipo;
    const mod = h.modelo, estilo = mod === "pode" ? "pode" : mod === "versus" ? "versus" : (mod === "regras" || mod === "pecas" || tp === "lista" || tp === "regra") ? "tech" : "historia";
    ST.estilo = estilo; ST.claro = estilo === "pode"; ST.limpo = false;
    fundo(c, cena.pal || "quente", t, (tp === "gancho" || tp === "cta" || tp === "dialogo") && estilo !== "pode", estilo);
    if (M.marca) { c.globalAlpha = .9; c.drawImage(M.marca, W - 150, 60, 88, 88); c.globalAlpha = 1; }
    if (tp === "gancho") {
      const mf = cena.meta && META[cena.meta];
      if (mf && cena.meta === "raiva") { c.save(); c.translate(W / 2, 560); c.scale(1.18, 1.18); mf(c, lim(dt / 0.6), t, false, o, M, cena); c.restore(); }
      else if (mf) { c.save(); c.translate(735, 820); c.scale(1.0, 1.0); ST.limpo = true; mf(c, lim(dt / 0.6), t, false, o, M, cena); ST.limpo = false; c.restore(); personagem(c, 270, 1490, 1.02, cena.pose || "triste", t, fala, { tremer: true }); reacao(c, 270, 640, false, t); }
      else personagem(c, W / 2, 1510, 1.12, cena.pose || "triste", t, fala, { tremer: true });
      titulo(c, cena.titulo, cena.sub, lim(dt / 0.45));
    }
    else if (tp === "meta") {
      titulo(c, cena.titulo, cena.sub, lim(dt / 0.45)); const f = META[cena.meta] || META.pergunta, rv = cena.meta === "raiva";
      c.save(); if (rv) { c.translate(W / 2, 560); c.scale(1.18, 1.18); } else { c.translate(735, 800); c.scale(1.12, 1.12); } ST.limpo = true; f(c, k, t, !!cena.ok, o, M, cena); ST.limpo = false; c.restore();
      if (!rv) { personagem(c, 270, 1490, 1.02, cena.ok ? "feliz" : (cena.alt ? "triste" : "choque"), t, fala, { tremer: !cena.ok }); reacao(c, 270, 640, !!cena.ok, t); }
    }
    else if (tp === "solucao") {
      titulo(c, cena.titulo || "A SOLUÇÃO", cena.sub, lim(dt / 0.45)); const mf = cena.meta && META[cena.meta], T1 = Math.min(1.0, 0.3 * (cena.fim_s - cena.inicio_s));
      if (mf && dt < T1 + 0.15) { const rv = cena.meta === "raiva"; c.save(); if (rv) { c.translate(W / 2, 560); c.scale(1.18, 1.18); } else { c.translate(735, 800); c.scale(1.12, 1.12); } ST.limpo = true; mf(c, 1, t, false, o, M, cena); ST.limpo = false; c.restore(); if (!rv) { personagem(c, 270, 1490, 1.02, "triste", t, fala, { tremer: true }); reacao(c, 270, 640, false, t); } }
      if (!mf || dt >= T1 + 0.1) cenaSolucao(c, o, pack, M, lim((dt - (mf ? T1 + 0.1 : 0)) / 0.5), t);
      if (mf && dt >= T1 && dt < T1 + 0.7) puff(c, W / 2, 800, (dt - T1) / 0.7, 1.5);
    }
    else if (tp === "lista" || tp === "regra") { titulo(c, cena.titulo, cena.sub, lim(dt / 0.45)); cenaLista(c, cena, k, t); }
    else if (tp === "preco") { titulo(c, cena.titulo || "O PREÇO", null, lim(dt / 0.45)); cenaPreco(c, o, pack, M, lim(dt / 0.7), t); }
    else if (tp === "veredito") { cenaVeredito(c, o, pack, M, lim(dt / 1.4), t, cena); }
    else if (tp === "versus") { titulo(c, cena.titulo, cena.sub, lim(dt / 0.45)); c.save(); c.translate(0, 80); cenaVersus(c, o, pack, M, lim(dt / 1.6), t, cena); c.restore(); }
    else if (tp === "dialogo") {
      if (cena.produto) cenaProduto(c, o, pack, M, lim(dt / 0.5), t, 0.5, W / 2, 560); titulo(c, cena.titulo, null, 1);
      const eu = cena.q === "eu"; personagem(c, 300, 1420, 0.62, eu ? "fala" : "neutro", t, eu && fala, { olhar: 8 }); personagem(c, 790, 1420, 0.62, !eu ? "fala" : "neutro", t, !eu && fala, { camisa: "#2f56c9", calca: "#3b3b55", olhar: -8 });
    }
    else if (tp === "cta") { personagem(c, 190, 1540, 0.5, "aponta", t, fala); cenaCTA(c, o, pack, t, lim(dt / 1.1)); }
    legenda(c, cena, t);
  };
}

window.PPToon = { desenho, META, PAL };
})();
