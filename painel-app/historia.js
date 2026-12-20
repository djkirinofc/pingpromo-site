/* PingPromo · Historinha animada do mídia kit.
   montar(): gera o pacote (roteiro de narração, plano de cenas, áudio, legendas, avisos) só com texto, na hora, sem servidor.
   desenho(): desenha a animação 2D (stickman) num canvas; quem grava o vídeo é o midia.js (um por vez, sob demanda). */
(() => {
"use strict";
const ASSINATURA = "PingPromo • por Tacet";
const SITE = "pingpromobr.com.br";
const C = { fundo: "#0e0623", painel: "#1a0d3b", painel2: "#241451", texto: "#f5f1ff", suave: "#b0a2d8", lima: "#b6f23d", roxo: "#7c3aed", amar: "#ffc857", verm: "#ff4d5e" };
const FONTE = 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
const PALAVRAS_POR_SEG = 3.2, DUR_MIN = 20, DUR_MAX = 30, PALAVRAS_MIN = 75, PALAVRAS_MAX = 110;

const semAcento = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const brl = n => Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const outBack = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const outCubic = x => 1 - Math.pow(1 - x, 3);
const contar = t => (String(t).match(/\S+/g) || []).length;
const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const escolher = (lista, semente) => lista[hash(semente) % lista.length];
const descontoDe = o => o.desconto ? Math.round(o.desconto) : (o.preco_antigo && o.preco && o.preco_antigo > o.preco ? Math.round((1 - o.preco / o.preco_antigo) * 100) : 0);

function falado(n) { // 179,9 -> "179 reais e 90 centavos" (a narração lê melhor assim)
  const v = Math.round(Number(n) * 100), r = Math.floor(v / 100), c = v % 100;
  return `${r} ${r === 1 ? "real" : "reais"}${c ? ` e ${c} centavos` : ""}`;
}
function nomeCurto(nome) {
  let t = String(nome || "este produto").split(/\s[-–|]\s|,/)[0].replace(/\s+/g, " ").trim();
  const p = t.split(" "); if (p.length > 7) t = p.slice(0, 7).join(" ");
  return t.length > 56 ? t.slice(0, 56).replace(/\s\S*$/, "") : t;
}
function dor(o) {
  const t = " " + semAcento(`${o.categoria || ""} ${o.nome || ""}`).toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ";
  const tem = lista => new RegExp(` (${lista}) `).test(t);
  if (tem("mouse|teclado|headset|periferico|perifericos|monitor|webcam|mousepad")) return "Sabe quando você olha aquele periférico bom e pensa que o preço nunca cabe no bolso?";
  if (tem("jogo|jogos|game|games|console|playstation|xbox|nintendo|controle")) return "Sabe aquele jogo ou console que você quer há meses, mas o preço só sobe?";
  if (tem("placa|processador|ryzen|intel|ssd|memoria|ram|gabinete|fonte|hardware|nvme")) return "Montar ou melhorar o PC está caro demais, e todo dia o preço parece mudar?";
  if (tem("celular|smartphone|tv|fone|audio|caixa de som|notebook|tablet")) return "Aquele aparelho que você quer trocar já está no carrinho há semanas, esperando preço melhor?";
  if (tem("casa|cozinha|eletro|limpeza|ventilador|air fryer|airfryer|geladeira|panela|ferramenta|ferramentas|furadeira")) return "Sabe aquela coisa pra casa que você adia porque o preço sempre assusta?";
  return "Sabe aquele produto que você quer há tempos, mas todo dia o preço parece mais alto?";
}

function montar(o, ext = {}) {
  const link = ext.link || "", loja = o.loja || "a loja", amazon = loja === "Amazon";
  const temPreco = !amazon && o.preco != null && o.preco !== "" && Number(o.preco) > 0;
  const pct = descontoDe(o), ant = temPreco && o.preco_antigo && Number(o.preco_antigo) > Number(o.preco) ? Number(o.preco_antigo) : null;
  const cupom = o.cupom ? String(o.cupom).toUpperCase() : "";
  const nome = nomeCurto(o.nome), esgotada = o.status === "esgotada";
  const sem = o.id || o.nome;

  const gancho = dor(o);
  const escalada = [
    escolher(["Você compara, espera, abre a loja de novo, e nada de preço bom aparecer.", "Você pesquisa em vários sites, perde tempo, e ainda fica na dúvida se o preço é real."], sem + "e1"),
    "A gente sabe como é: a promoção some, o estoque acaba, e fica aquela sensação de que podia ter comprado antes.",
  ];
  const viradaA = `Aí o PingPromo achou: ${nome}, na ${loja}.`;
  const cupomFala = cupom ? ` E tem cupom: ${cupom}.` : "";
  const viradaB = temPreco
    ? `Por ${falado(o.preco)}${ant ? `, abaixo dos ${falado(ant)} de antes${pct ? `, uns ${pct} por cento a menos` : ""}` : ""}.${cupomFala}`
    : `Confira o preço de hoje direto na página da loja.${cupomFala}`;
  const cta = "O preço pode mudar e o estoque acaba, então não deixa pra depois. Mais ofertas conferidas todo dia no PingPromo BR, no site e nos canais do Telegram, WhatsApp e Discord.";

  // fecha entre 75 e 110 palavras: tira ou põe uma frase de escalada
  let trechos = { gancho: [gancho], escalada: [...escalada], virada: [viradaA], produto: [viradaB], cta: [cta] };
  const total = () => Object.values(trechos).flat().reduce((a, t) => a + contar(t), 0);
  if (total() > PALAVRAS_MAX) trechos.escalada.pop();
  if (total() < PALAVRAS_MIN) trechos.escalada.push("Quanto mais você espera, mais fácil é perder a oportunidade.");
  const roteiro = Object.values(trechos).flat().join(" ");
  const palavras = contar(roteiro), dur = Math.round(lim(palavras / PALAVRAS_POR_SEG, DUR_MIN, DUR_MAX));

  // cenas: o tempo de cada uma acompanha a quantidade de palavras da fala
  const plano = [
    { id: "gancho", nome: "Gancho", fala: trechos.gancho.join(" "), visual: "Stickman diante de um celular com 'R$ ???', coça a cabeça, gota de suor.", tela: "Preço bom, cadê?", sfx: "Pop leve ao entrar o texto" },
    { id: "escalada", nome: "Escalada", fala: trechos.escalada.join(" "), visual: "Etiquetas de preço subindo, páginas de calendário virando, relógio girando; o stickman desanima.", tela: "Esperar custa caro", sfx: "Tique-taque e whoosh nas etiquetas" },
    { id: "virada", nome: "Virada", fala: trechos.virada.join(" "), visual: "Notificação 'ping!' cai do topo com o logo PingPromo; anéis de ondas; stickman dá um pulo de surpresa.", tela: temPreco ? `${brl(o.preco)}` : "Achamos!", sfx: "Ding de notificação e brilho" },
    { id: "produto", nome: "Produto", fala: trechos.produto.join(" "), visual: amazon ? "Cartão do produto sem foto e sem preço (regra do programa da Amazon), com o texto 'Confira o preço na Amazon'." : "Cartão com a foto oficial da loja, nome, preço grande, selo de desconto e logo da loja; stickman aponta.", tela: nome, sfx: "Caixa registradora curta" },
    { id: "cta", nome: "CTA", fala: trechos.cta.join(" "), visual: `Logo PingPromo, '${SITE}', ícones Telegram, WhatsApp e Discord, assinatura discreta '${ASSINATURA}'.`, tela: SITE, sfx: "Pop final" },
  ];
  const pesos = plano.map(c => Math.max(1, contar(c.fala)));
  const soma = pesos.reduce((a, b) => a + b, 0); let t = 0;
  const cenas = plano.map((c, i) => { const d = dur * pesos[i] / soma; const r = { n: i + 1, ...c, inicio_s: +t.toFixed(2), fim_s: +(t + d).toFixed(2) }; t += d; return r; });

  const aviso = `Preço e estoque podem mudar a qualquer momento.${amazon ? " Na Amazon, o preço atualizado está na página do produto." : ""} Posso receber comissão pelas compras feitas pelos links.`;
  const linhaPreco = temPreco ? `💰 ${brl(o.preco)}${ant ? ` (de ${brl(ant)}${pct ? `, ${pct}% OFF` : ""})` : ""}` : "💰 Confira o preço atualizado na loja";
  const base = [`🔥 ${nome}`, linhaPreco, `🏬 ${loja}`, cupom ? `🎟️ Cupom: ${cupom}` : ""];
  const legendas = {
    instagram: [...base, "", "👉 Mais ofertas em www." + SITE + " (link na bio)", "", aviso, "", "#pingpromo #ofertas #promoção #desconto #achadinhos"].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n"),
    whatsapp: [...base, link ? `👉 ${link}` : "", "", aviso].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n"),
    telegram: [...base, link ? `👉 ${link}` : "", "", aviso].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n"),
    discord: [`**${nome}**`, linhaPreco.replace("💰 ", "💰 **") + (temPreco ? "**" : ""), `🏬 ${loja}`, cupom ? `🎟️ Cupom: \`${cupom}\`` : "", link ? `👉 ${link}` : "", "", `-# ${aviso}`].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n"),
  };
  const reels = {
    duracao_s: 15,
    roteiro: [
      { de_s: 0, ate_s: 3, fala: temPreco ? `${nome} por ${falado(o.preco)}.` : `Achamos ${nome} na ${loja}.`, tela: temPreco ? brl(o.preco) : "Oferta nova" },
      { de_s: 3, ate_s: 10, fala: `${ant && pct ? `São ${pct} por cento a menos que antes. ` : ""}${cupom ? `Use o cupom ${cupom}. ` : ""}Na ${loja}.`.trim(), tela: pct ? `${pct}% OFF` : loja },
      { de_s: 10, ate_s: 15, fala: "Mais ofertas no PingPromo BR. Link na bio.", tela: SITE },
    ],
  };
  const avisos = [];
  if (amazon) avisos.push("Amazon: sem foto e sem preço fora da API oficial. A arte e o vídeo saem sem foto, sem preço e com o link original (sem encurtador).");
  if (loja === "Mercado Livre") avisos.push("Mercado Livre: use o seu link de afiliado manual, não o do canal de origem.");
  if (esgotada) avisos.push("Oferta marcada como esgotada: não publique.");
  if (!o.imagem && !amazon) avisos.push("Sem foto do produto: as artes saem sem foto.");
  if (!link) avisos.push("Sem link curto: a legenda sai sem o link; gere o link antes de postar.");
  avisos.push("Conteúdo próprio: texto, cenas e desenhos são originais; nada é copiado de terceiros. A foto, quando existe, vem da própria loja.");
  return {
    versao: 1,
    assinatura: ASSINATURA,
    oferta: { id: o.id || null, nome: o.nome || "", loja, preco: temPreco ? Number(o.preco) : null, preco_antigo: ant, desconto_pct: pct || null, cupom: cupom || null, estoque: esgotada ? "esgotada" : "ativa", link: link || null },
    flags: { amazon_sem_foto_preco: amazon, link_manual_ml: loja === "Mercado Livre", sem_foto: !o.imagem || amazon, esgotada, sem_link: !link },
    avisos,
    reels_preco: reels,
    historinha: {
      duracao_s: dur, palavras, ritmo_palavras_por_s: PALAVRAS_POR_SEG, formato: "1080x1920 (9:16), 30 fps, MP4 sem áudio",
      roteiro_narracao: roteiro, cenas,
      audio: {
        voz: { nivel: "referência (0 dB; picos até -3 dBFS)", ritmo: "natural, ~3 palavras por segundo, sem ler as rubricas" },
        musica: { nivel_relativo_a_voz: "-6 dB (≈50% do volume da voz)", estilo: "eletrônica ou lo-fi leve, sem vocal, licença livre", dica: "se o editor tiver, abaixe mais 3 dB enquanto a voz fala" },
        sfx: { nivel_relativo_a_voz: "-6 dB (≈50%)", lista: cenas.map(c => ({ cena: c.n, efeito: c.sfx })) },
        observacao: "O vídeo gerado no painel sai SEM áudio. Grave a narração e junte voz, música e efeitos no editor (CapCut, por exemplo).",
      },
      legendas,
    },
    geracao: { modo: "sob_demanda", fila_max: 1, timeout_s: 150, fallback: "cards_estaticos", armazenamento: "memória do navegador; nada é salvo no servidor ou no repositório" },
  };
}

/* ---------- animação 2D ---------- */
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function linhas(ctx, txt, w) { const p = String(txt).split(/\s+/), out = []; let l = ""; for (const x of p) { const t = l ? l + " " + x : x; if (ctx.measureText(t).width > w && l) { out.push(l); l = x; } else l = t; } if (l) out.push(l); return out; }
function stick(ctx, x, y, s, pose, t) {
  const b = Math.sin(t * 6) * 6 * s, pulo = pose === "pulo" ? -Math.abs(Math.sin(t * 7)) * 90 * s : 0, cab = pose === "cansado" ? 18 * s : 0;
  ctx.save(); ctx.translate(x, y + pulo); ctx.strokeStyle = C.texto; ctx.fillStyle = C.texto; ctx.lineWidth = 12 * s; ctx.lineCap = "round";
  const l = (a, b2, c, d) => { ctx.beginPath(); ctx.moveTo(a, b2); ctx.lineTo(c, d); ctx.stroke(); };
  l(0, -150 * s, 0, -40 * s + cab * 0.3); // tronco
  l(0, -40 * s, -42 * s, 70 * s); l(0, -40 * s, 42 * s, 70 * s); // pernas
  const ang = pose === "coca" ? Math.sin(t * 9) * 8 * s : 0;
  if (pose === "pulo") { l(0, -120 * s, -70 * s, -190 * s); l(0, -120 * s, 70 * s, -190 * s); }
  else if (pose === "aponta") { l(0, -120 * s, -64 * s, -80 * s + b); l(0, -120 * s, 120 * s, -150 * s); }
  else if (pose === "coca") { l(0, -120 * s, -60 * s, -70 * s); l(0, -120 * s, 40 * s, -215 * s + ang); }
  else { l(0, -120 * s, -58 * s, -62 * s + b); l(0, -120 * s, 58 * s, -62 * s - b); }
  ctx.beginPath(); ctx.arc(0, -205 * s + cab, 52 * s, 0, Math.PI * 2); ctx.fillStyle = C.painel2; ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.texto; const oy = -212 * s + cab; // rosto
  if (pose === "pulo" || pose === "aponta") { ctx.beginPath(); ctx.arc(-18 * s, oy, 6 * s, 0, 7); ctx.arc(18 * s, oy, 6 * s, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, oy + 22 * s, 20 * s, 0.1, Math.PI - 0.1); ctx.lineWidth = 6 * s; ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(-18 * s, oy, 6 * s, 0, 7); ctx.arc(18 * s, oy, 6 * s, 0, 7); ctx.fill(); ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.arc(0, oy + 40 * s, 18 * s, Math.PI + 0.2, -0.2); ctx.stroke(); }
  if (pose === "coca") { ctx.fillStyle = "#6cc5ff"; ctx.beginPath(); ctx.ellipse(62 * s, -250 * s + ((t * 60) % 40), 8 * s, 13 * s, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
function fundoCena(ctx, W, H, tom, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, tom); g.addColorStop(1, C.fundo); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,.04)"; for (let i = 0; i < 9; i++) { const x = (i * 157 + t * 30) % (W + 100) - 50, y = (i * 263) % H; ctx.beginPath(); ctx.arc(x, y, 30 + (i % 3) * 22, 0, 7); ctx.fill(); }
}
function legenda(ctx, W, H, txt, k) {
  if (!txt) return; ctx.save(); ctx.globalAlpha = lim(k * 5); ctx.textAlign = "center";
  let fs = 58, ls; for (const f of [58, 50, 44, 40]) { fs = f; ctx.font = `800 ${f}px ${FONTE}`; ls = linhas(ctx, txt, W - 220); if (ls.length <= (f > 50 ? 4 : 6)) break; }
  const lh = fs * 1.28, alt = ls.length * lh + 44, y0 = 1560 - alt / 2; // fora da faixa coberta pela interface do Reels
  ctx.fillStyle = "rgba(14,6,35,.78)"; rr(ctx, 70, y0, W - 140, alt, 30); ctx.fill();
  ctx.fillStyle = C.texto; ls.forEach((l, i) => ctx.fillText(l, W / 2, y0 + 22 + fs + i * lh)); ctx.restore();
}
function etiqueta(ctx, x, y, w, texto, cor) { rr(ctx, x - w / 2, y - 48, w, 96, 22); ctx.fillStyle = cor; ctx.fill(); ctx.fillStyle = C.fundo; ctx.font = `800 52px ${FONTE}`; ctx.textAlign = "center"; ctx.fillText(texto, x, y + 18); }

function desenho(pack, o, M) {
  const h = pack.historinha, cenas = h.cenas, W = 1080, H = 1920, amazon = pack.flags.amazon_sem_foto_preco;
  const preco = pack.oferta.preco, nome = nomeCurto(o.nome), loja = o.loja || "", pct = pack.oferta.desconto_pct;
  const tons = ["#2a1066", "#3b1a5c", "#1f2f7a", "#2a1066", "#2a1066"];
  return (ctx, F, _o, _M, t) => {
    t = t == null ? 0 : t; t = Math.min(t, h.duracao_s - 0.01);
    const i = Math.max(0, cenas.findIndex(c => t >= c.inicio_s && t < c.fim_s)), c = cenas[i], dt = t - c.inicio_s, k = dt / Math.max(0.1, c.fim_s - c.inicio_s);
    fundoCena(ctx, W, H, tons[i], t); ctx.textAlign = "center";
    if (M.marca) { ctx.drawImage(M.marca, 60, 70, 84, 84); } ctx.fillStyle = C.suave; ctx.font = `700 34px ${FONTE}`; ctx.textAlign = "left"; ctx.fillText("PingPromo", 160, 124); ctx.textAlign = "center";
    if (c.id === "gancho") {
      rr(ctx, 290, 330, 500, 760, 54); ctx.fillStyle = C.painel; ctx.fill(); ctx.strokeStyle = C.linha || C.roxo; ctx.lineWidth = 6; ctx.stroke();
      ctx.fillStyle = C.amar; ctx.font = `800 120px ${FONTE}`; ctx.fillText("R$ ???", 540, 700 + Math.sin(t * 4) * 8);
      for (let q = 0; q < 3; q++) { ctx.globalAlpha = lim(dt * 2 - q * 0.4); ctx.fillStyle = C.lima; ctx.font = `800 ${90 + q * 20}px ${FONTE}`; ctx.fillText("?", 250 + q * 290, 300 - Math.sin(t * 3 + q) * 20); } ctx.globalAlpha = 1;
      stick(ctx, 540, 1330, 1.15 * outBack(lim(dt * 2)), "coca", t);
    } else if (c.id === "escalada") {
      for (let q = 0; q < 5; q++) { const yy = 1050 - q * 150 - Math.min(dt, 3) * 30 * (q + 1) * 0.4; ctx.globalAlpha = lim(dt * 2 - q * 0.25); etiqueta(ctx, 300 + (q % 2) * 480, yy, 300 + q * 30, `R$ ${(q + 3) * 100 + 99}`, q > 3 ? C.verm : C.amar); } ctx.globalAlpha = 1;
      ctx.strokeStyle = C.texto; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(900, 330, 90, 0, 7); ctx.stroke(); const a = t * 5; ctx.beginPath(); ctx.moveTo(900, 330); ctx.lineTo(900 + Math.sin(a) * 66, 330 - Math.cos(a) * 66); ctx.stroke();
      stick(ctx, 540, 1340, 1.1, "cansado", t);
    } else if (c.id === "virada") {
      for (let r = 0; r < 3; r++) { const p = ((t * 0.9 + r / 3) % 1); ctx.globalAlpha = (1 - p) * 0.5; ctx.strokeStyle = C.lima; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(540, 560, 80 + p * 360, 0, 7); ctx.stroke(); } ctx.globalAlpha = 1;
      const y = -250 + 800 * outBack(lim(dt / 0.7)); rr(ctx, 130, y, 820, 240, 44); ctx.fillStyle = C.lima; ctx.fill();
      if (M.marca) ctx.drawImage(M.marca, 170, y + 56, 128, 128); ctx.fillStyle = C.fundo; ctx.textAlign = "left"; ctx.font = `800 62px ${FONTE}`; ctx.fillText("ping! Oferta achada", 330, y + 112); ctx.font = `600 40px ${FONTE}`; ctx.fillText(loja, 330, y + 170); ctx.textAlign = "center";
      stick(ctx, 540, 1350, 1.15, "pulo", t);
    } else if (c.id === "produto") {
      const e = outBack(lim(dt / 0.6)); ctx.save(); ctx.translate(540, 760); ctx.scale(e, e); ctx.translate(-540, -760);
      rr(ctx, 130, 300, 820, 920, 48); ctx.fillStyle = "#fff"; ctx.fill();
      if (M.foto && !amazon) { const r = Math.min(700 / M.foto.naturalWidth, 480 / M.foto.naturalHeight); const w = M.foto.naturalWidth * r, hh = M.foto.naturalHeight * r; ctx.drawImage(M.foto, 540 - w / 2, 330 + (480 - hh) / 2, w, hh); }
      else { ctx.fillStyle = "#e7e1f7"; rr(ctx, 190, 340, 700, 450, 30); ctx.fill(); ctx.fillStyle = C.painel; ctx.font = `700 44px ${FONTE}`; ctx.fillText(amazon ? "Confira o preço na Amazon" : loja, 540, 580); }
      ctx.fillStyle = C.fundo; ctx.font = `800 50px ${FONTE}`; linhas(ctx, nome, 740).slice(0, 2).forEach((l, q) => ctx.fillText(l, 540, 880 + q * 60));
      if (preco != null) { ctx.fillStyle = C.roxo; ctx.font = `800 130px ${FONTE}`; ctx.fillText(brl(preco), 540, 1135); }
      ctx.restore();
      if (pct && preco != null) { ctx.save(); ctx.translate(880, 340); ctx.rotate(-0.2 + Math.sin(t * 5) * 0.04); ctx.fillStyle = C.verm; ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = `800 70px ${FONTE}`; ctx.fillText(`-${pct}%`, 0, 24); ctx.restore(); }
      if (M.lojaLogo) { const r = Math.min(220 / M.lojaLogo.naturalWidth, 80 / M.lojaLogo.naturalHeight); ctx.drawImage(M.lojaLogo, 540 - M.lojaLogo.naturalWidth * r / 2, 1240, M.lojaLogo.naturalWidth * r, M.lojaLogo.naturalHeight * r); }
      stick(ctx, 190, 1430, 0.8, "aponta", t);
    } else { // cta
      const e = outBack(lim(dt / 0.6)); ctx.save(); ctx.translate(540, 560); ctx.scale(e, e); ctx.translate(-540, -560);
      if (M.marca) ctx.drawImage(M.marca, 400, 330, 280, 280); ctx.fillStyle = C.texto; ctx.font = `800 96px ${FONTE}`; ctx.fillText("PingPromo BR", 540, 740); ctx.fillStyle = C.lima; ctx.font = `700 50px ${FONTE}`; ctx.fillText(SITE, 540, 820); ctx.restore();
      ["Telegram", "WhatsApp", "Discord"].forEach((n, q) => { ctx.globalAlpha = lim((dt - 0.5 - q * 0.25) * 3); rr(ctx, 120 + q * 290, 900, 270, 90, 45); ctx.fillStyle = C.painel2; ctx.fill(); ctx.fillStyle = C.texto; ctx.font = `700 38px ${FONTE}`; ctx.fillText(n, 255 + q * 290, 959); }); ctx.globalAlpha = 1;
      ctx.fillStyle = C.suave; ctx.font = `500 30px ${FONTE}`; ctx.fillText("Preço e estoque podem mudar. Posso receber comissão pelas compras.", 540, 1780);
      ctx.font = `600 32px ${FONTE}`; ctx.fillText(ASSINATURA, 540, 1840);
    }
    legenda(ctx, W, H, c.fala || c.tela, k);
  };
}

window.PPHistoria = { montar, desenho, ASSINATURA, _teste: { nomeCurto, falado, contar } };
})();
