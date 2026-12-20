/* PingPromo · voz, música e efeitos da historinha (tudo no navegador, grátis, sem chave).
   Voz: Piper pt-BR (@diffusionstudio/vits-web, MIT). O modelo (dezenas de MB) baixa uma vez e fica guardado no navegador.
   Música e efeitos: criados na hora com WebAudio (sem arquivo de terceiros, sem direitos autorais).
   Nada é enviado a servidor; nenhuma chave. */
(() => {
"use strict";
const SR = 48000;
const ESM = ["https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web@1.0.3/+esm", "https://esm.sh/@diffusionstudio/vits-web@1.0.3"];
const VOZES = { narrador: "pt_BR-faber-medium", eu: "pt_BR-faber-medium", primo: "pt_BR-edresson-low" };
let motor = null;

/* ---------- escolha da voz: Piper (padrão) ou Kokoro (pt-BR: Dora, Alex, Santa) ---------- */
const OPCOES_VOZ = [
  { id: "piper", nome: "Piper (voz padrão, roda no celular)" },
  { id: "chatterbox", nome: "Chatterbox (no seu PC, a mais natural)" },
  { id: "k-dora", nome: "Kokoro · Dora (feminina)", narrador: "pf_dora", primo: "pm_alex" },
  { id: "k-alex", nome: "Kokoro · Alex (masculina)", narrador: "pm_alex", primo: "pf_dora" },
  { id: "k-santa", nome: "Kokoro · Santa (masculina)", narrador: "pm_santa", primo: "pf_dora" },
];
let vozAtual = "piper";
function usarVoz(id) { vozAtual = OPCOES_VOZ.some(o => o.id === id) ? id : "piper"; try { localStorage.setItem("pp_voz", vozAtual); } catch { /* ok */ } }
try { const g = localStorage.getItem("pp_voz"); if (g) vozAtual = OPCOES_VOZ.some(o => o.id === g) ? g : "piper"; } catch { /* ok */ }
const ehKokoro = () => vozAtual.startsWith("k-");
const ehCB = () => vozAtual === "chatterbox";
const vozKokoro = papel => { const o = OPCOES_VOZ.find(x => x.id === vozAtual); return papel === "primo" ? o.primo : o.narrador; };

const KOKORO_URL = "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js";
const ESPEAK_URL = "https://cdn.jsdelivr.net/npm/@echogarden/espeak-ng-emscripten@0.3.5/espeak-ng.js";
const VOCAB = new Set(Array.from(';:,.!?—…"()“” \u0303ʣʥʦʨᵝꭧAIOQSTWYᵊabcdefhijklmnopqrstuvwxyzɑɐɒæβɔɕçɖðʤəɚɛɜɟɡɥɨɪʝɯɰŋɳɲɴøɸθœɹɾɻʁɽʂʃʈʧʊʋʌɣɤχʎʒʔˈˌːʰʲ↓→↗↘ᵻ'));
let kk = null;

async function carregarKokoro(progresso) {
  if (kk) return kk;
  const arquivos = {}, rel = () => { let l = 0, t = 0; for (const f in arquivos) { l += arquivos[f][0]; t += arquivos[f][1]; } if (t && progresso) progresso(Math.min(0.99, l / t)); };
  const [mod, E] = await Promise.all([import(/* @vite-ignore */ KOKORO_URL), import(/* @vite-ignore */ ESPEAK_URL)]);
  const esp = await E.default(); const w = new esp.eSpeakNGWorker(); if (w.set_voice("pt-br", "") !== 0) throw new Error("fonemizador pt-br indisponível");
  const lerStr = p => { const h = esp.HEAPU8; let e = p; while (h[e]) e++; return new TextDecoder().decode(h.slice(p, e)); };
  const tts = await mod.KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "wasm", progress_callback: p => { if (p && p.status === "progress" && p.total) { arquivos[p.file] = [p.loaded, p.total]; rel(); } } });
  kk = { tts, fon: t => lerStr(w.convert_to_phonemes(t, true).ptr) };
  return kk;
}
/* texto -> fonemas do Kokoro (espeak pt-br; no português x = som de R forte, então vira ʁ e não k) */
function fonemasKokoro(K, texto) {
  const partes = String(texto).replace(/\s+/g, " ").trim().split(/([,.;:!?…]+)/); let out = "";
  for (const p of partes) {
    if (!p) continue;
    if (/^[,.;:!?…]+$/.test(p)) { out = out.trim() + p + " "; continue; }
    if (!p.trim()) continue;
    out += K.fon(p.trim()).replace(/_/g, "").replace(/\|/g, ",");
  }
  out = out.normalize("NFD").replace(/ʲ/g, "j").replace(/r/g, "ɾ").replace(/x/g, "ʁ").replace(/æ/g, "ɐ").replace(/ɬ/g, "l");
  return Array.from(out).filter(c => VOCAB.has(c)).join("").replace(/\s+/g, " ").trim();
}
async function falaKokoro(K, texto, papel, ctx) {
  const fon = fonemasKokoro(K, texto); if (!fon) throw new Error("sem fonemas");
  const { input_ids } = K.tts.tokenizer(fon, { truncation: true });
  const a = await K.tts.generate_from_ids(input_ids, { voice: vozKokoro(papel), speed: 1.02 });
  const buf = ctx.createBuffer(1, a.audio.length, a.sampling_rate); buf.getChannelData(0).set(a.audio);
  return aparar(buf, ctx);
}

/* ---------- Chatterbox: a voz é gerada no seu PC (voz_worker.py) e volta pelo Supabase ---------- */
const b64ab = b => { const bin = atob(b), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
async function sintetizarCB(linhas, falar, progresso, cancelado, ctx) {
  const sb = window.PPSb; if (!sb) throw new Error("sem conexão com o painel");
  const falas = linhas.map(l => ({ q: l.q || "narrador", texto: falar(l.fala) }));
  const r = await sb.rpc("voz_pedir", { p_falas: falas }); if (r.error) throw new Error(r.error.message);
  const id = r.data, ini = Date.now(); let st = null;
  for (;;) {
    if (cancelado()) return null;
    const s = await sb.rpc("voz_status", { p_id: id }); if (s.error) throw new Error(s.error.message);
    st = s.data && s.data[0]; if (!st) throw new Error("pedido de voz sumiu");
    progresso(Math.min(0.95, st.prontas / st.total));
    if (st.status === "ok") break;
    if (st.status === "erro") throw new Error("o PC não conseguiu gerar a voz: " + (st.resultado || "erro"));
    if (st.status === "pendente" && Date.now() - ini > 45000) throw new Error("O PC não respondeu. Confira se a janela \"PingPromo - Voz Chatterbox\" está aberta no PC.");
    if (Date.now() - ini > 600000) throw new Error("a voz demorou demais");
    await new Promise(ok => setTimeout(ok, 1500));
  }
  const out = [];
  for (let i = 0; i < falas.length; i++) {
    const a = await sb.rpc("voz_audio", { p_id: id, p_i: i }); if (a.error || !a.data) throw new Error("não consegui baixar a voz " + (i + 1));
    out.push(aparar(await ctx.decodeAudioData(b64ab(a.data)), ctx)); progresso(0.95 + 0.05 * (i + 1) / falas.length);
  }
  return out;
}

async function carregarMotor() {
  if (motor) return motor;
  let ultimo = null;
  for (const url of ESM) { try { motor = await import(/* @vite-ignore */ url); if (motor && motor.predict) return motor; } catch (e) { ultimo = e; motor = null; } }
  throw new Error("motor de voz indisponível" + (ultimo ? ": " + (ultimo.message || ultimo) : ""));
}

/* baixa (ou reaproveita do cache do navegador) as vozes usadas */
async function prepararVozes(linhas, progresso) {
  if (ehCB()) return [vozAtual];
  if (ehKokoro()) { await carregarKokoro(p => progresso(p, "kokoro")); return [vozAtual]; }
  const m = await carregarMotor();
  const ids = [...new Set(linhas.map(l => VOZES[l.q] || VOZES.narrador))];
  let guardadas = []; try { guardadas = await m.stored(); } catch { /* sem cache */ }
  for (const id of ids) {
    if (guardadas.includes(id)) continue;
    await m.download(id, p => { if (p && p.total) progresso(p.loaded / p.total, id); });
  }
  return ids;
}

function pico(buf) { let p = 0; for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > p) p = a; } } return p; }
/* corta silêncio do começo e do fim e normaliza para o mesmo volume */
function aparar(buf, ctx) {
  const d = buf.getChannelData(0); let a = 0, b = d.length - 1; const lim = 0.012;
  while (a < b && Math.abs(d[a]) < lim) a++; while (b > a && Math.abs(d[b]) < lim) b--;
  a = Math.max(0, a - Math.round(buf.sampleRate * 0.03)); b = Math.min(d.length - 1, b + Math.round(buf.sampleRate * 0.06));
  const n = Math.max(1, b - a + 1), out = ctx.createBuffer(1, n, buf.sampleRate), o = out.getChannelData(0), g = 0.9 / Math.max(0.05, pico(buf));
  for (let i = 0; i < n; i++) o[i] = d[a + i] * g; return out;
}

/* uma fala por vez; devolve um AudioBuffer por fala */
async function sintetizar(linhas, falar, progresso, cancelado) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)(), out = [];
  try {
    if (ehCB()) return await sintetizarCB(linhas, falar, progresso, cancelado, ctx);
    if (ehKokoro()) {
      const K = await carregarKokoro();
      for (let i = 0; i < linhas.length; i++) {
        if (cancelado()) return null;
        out.push(await falaKokoro(K, falar(linhas[i].fala), linhas[i].q, ctx)); progresso((i + 1) / linhas.length);
      }
      return out;
    }
    const m = await carregarMotor();
    for (let i = 0; i < linhas.length; i++) {
      if (cancelado()) return null;
      const wav = await m.predict({ text: falar(linhas[i].fala), voiceId: VOZES[linhas[i].q] || VOZES.narrador });
      const buf = await ctx.decodeAudioData(await wav.arrayBuffer());
      out.push(aparar(buf, ctx)); progresso((i + 1) / linhas.length);
    }
  } finally { try { ctx.close(); } catch { /* ok */ } }
  return out;
}
/* amostra rápida para o botão "Ouvir voz" */
async function amostra(texto, falar, progresso) {
  await prepararVozes([{ q: "narrador" }], progresso || (() => {}));
  const b = await sintetizar([{ q: "narrador", fala: texto }], falar || (t => t), () => {}, () => false); return b && b[0];
}

/* ---------- música de arquivo (royalty-free, ver musicas.json) ---------- */
async function listaMusicas(base) {
  const r = await fetch(base + "musicas.json?t=" + Math.floor(Date.now() / 3600000)); if (!r.ok) throw new Error("sem lista de músicas");
  const j = await r.json(); j.base = base; return j;
}
async function carregarMusica(lista, faixa) {
  const r = await fetch(lista.base + faixa.arquivo); if (!r.ok) throw new Error("música não baixou");
  const c = new OfflineAudioContext(2, 1, SR); return c.decodeAudioData(await r.arrayBuffer());
}
const ESTILO_POR_MODELO = { historia: ["divertido", "leve", "tech"], pode: ["energetico", "tech", "leve"], versus: ["energetico", "tech"], cta: ["energetico"] };
function escolherMusica(lista, modelo, semente) {
  const prefs = ESTILO_POR_MODELO[modelo] || ["energetico", "tech", "divertido", "leve"];
  const f = lista.faixas.filter(x => prefs.includes(x.estilo)); const base = f.length ? f : lista.faixas;
  return base[Math.abs(semente | 0) % base.length];
}

/* ---------- efeitos e música ---------- */
const nota = n => 440 * Math.pow(2, (n - 69) / 12);
function ruido(ctx, seg) { const b = ctx.createBuffer(1, Math.round(ctx.sampleRate * seg), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
function osc(ctx, tipo, freq, t, dur, vol, dest, fim) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(freq, t); if (fim) o.frequency.exponentialRampToValueAtTime(fim, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.01, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
}
const SFX = {
  pop: (c, t, d) => osc(c, "sine", 520, t, 0.16, 0.8, d, 180),
  "pop suave": (c, t, d) => osc(c, "sine", 420, t, 0.12, 0.45, d, 220),
  ding: (c, t, d) => { osc(c, "sine", nota(88), t, 0.7, 0.6, d); osc(c, "sine", nota(95), t + 0.08, 0.7, 0.4, d); },
  check: (c, t, d) => { osc(c, "triangle", nota(79), t, 0.14, 0.6, d); osc(c, "triangle", nota(86), t + 0.12, 0.3, 0.6, d); },
  "pop final": (c, t, d) => { osc(c, "sine", 520, t, 0.16, 0.8, d, 180); osc(c, "triangle", nota(84), t + 0.2, 0.5, 0.45, d); },
  "caixa registradora": (c, t, d) => {
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = ruido(c, 0.12); f.type = "bandpass"; f.frequency.value = 3200; g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    s.connect(f); f.connect(g); g.connect(d); s.start(t); osc(c, "sine", nota(96), t + 0.1, 0.9, 0.55, d); osc(c, "sine", nota(103), t + 0.12, 0.9, 0.35, d);
  },
};

/* trilha leve (96 bpm, Am F C G): pad, baixo, arpejo, bumbo e chimbau; só instrumentos sintetizados */
function musica(ctx, dur, destino, falas) {
  const bpm = 96, beat = 60 / bpm, acordes = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], raizes = [45, 41, 36, 43];
  const mus = ctx.createGain(); mus.connect(destino);
  // volume base e abaixa mais um pouco enquanto alguém fala
  mus.gain.setValueAtTime(0.0001, 0); mus.gain.linearRampToValueAtTime(0.3, 0.6);
  for (const [a, b] of falas) { mus.gain.setTargetAtTime(0.17, Math.max(0, a - 0.08), 0.12); mus.gain.setTargetAtTime(0.3, b + 0.05, 0.25); }
  mus.gain.setTargetAtTime(0.0001, Math.max(0.7, dur - 1.1), 0.35);
  const pad = ctx.createBiquadFilter(); pad.type = "lowpass"; pad.frequency.value = 1400; pad.connect(mus);
  const arp = ctx.createBiquadFilter(); arp.type = "lowpass"; arp.frequency.value = 2600; arp.connect(mus);
  const rit = ctx.createGain(); rit.gain.value = 1; rit.connect(mus);
  const barras = Math.ceil(dur / (beat * 4)) + 1, hat = ruido(ctx, 0.05);
  for (let b = 0; b < barras; b++) {
    const t0 = b * beat * 4, k = b % 4, ac = acordes[k];
    ac.forEach(n => osc(ctx, "triangle", nota(n), t0, beat * 4, 0.12, pad));
    osc(ctx, "sine", nota(raizes[k]), t0, beat * 1.8, 0.55, rit); osc(ctx, "sine", nota(raizes[k]), t0 + beat * 2, beat * 1.6, 0.45, rit);
    for (let i = 0; i < 8; i++) osc(ctx, "square", nota(ac[i % 3] + (i % 6 === 5 ? 12 : 12)), t0 + i * beat / 2, beat * 0.4, 0.045, arp);
    for (let i = 0; i < 4; i++) {
      const t = t0 + i * beat; osc(ctx, "sine", 120, t, 0.22, 0.7, rit, 45);
      const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = hat; f.type = "highpass"; f.frequency.value = 7000; g.gain.value = 0.08; s.connect(f); f.connect(g); g.connect(mus); s.start(t + beat / 2);
    }
  }
}

/* monta a faixa final: voz + música + efeitos (música e efeitos ~metade do volume da voz) */
async function mixar(cenas, buffers, dur, musicaBuf) {
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * dur), SR);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.2;
  const mestre = ctx.createGain(); mestre.gain.value = 0.85; comp.connect(mestre); mestre.connect(ctx.destination);
  const vozes = ctx.createGain(); vozes.gain.value = 1; vozes.connect(comp);
  const fx = ctx.createGain(); fx.gain.value = 0.45; fx.connect(comp);
  const falas = [];
  cenas.forEach((c, i) => {
    const b = buffers && buffers[i], t = c.inicio_s + 0.12;
    if (b) { const s = ctx.createBufferSource(); s.buffer = b; s.connect(vozes); s.start(t); falas.push([t, t + b.duration]); }
    const nome = ({ gancho: "pop", meta: "pop suave", solucao: "ding", lista: "check", regra: "check", preco: "caixa registradora", veredito: "ding", versus: "pop", dialogo: "pop suave", cta: "pop final" })[c.tipo] || "pop";
    if (c.tipo !== "dialogo" || c.produto) SFX[nome](ctx, Math.max(0.02, c.inicio_s), fx);
  });
  if (!falas.length) cenas.forEach(c => falas.push([c.inicio_s, c.fim_s - 0.2]));
  if (musicaBuf === null) { /* sem música */ }
  else if (musicaBuf) {
    const alta = 0.6, baixa = 0.26, g = ctx.createGain(); g.gain.setValueAtTime(0.0001, 0); g.gain.linearRampToValueAtTime(alta, 0.8);
    falas.forEach(([a, b]) => { g.gain.setTargetAtTime(baixa, Math.max(0.8, a - 0.06), 0.07); g.gain.setTargetAtTime(alta, b + 0.05, 0.3); });
    g.gain.setTargetAtTime(0.0001, Math.max(1, dur - 1.4), 0.35); g.connect(comp);
    const s = ctx.createBufferSource(); s.buffer = musicaBuf; s.loop = true; s.connect(g); s.start(0);
  } else musica(ctx, dur, comp, falas);
  return ctx.startRendering();
}

/* AudioBuffer -> WAV (plano B: entregar o áudio separado se o navegador não souber gravar AAC/Opus dentro do MP4) */
function paraWav(buf) {
  const n = buf.length, ch = buf.numberOfChannels, ab = new ArrayBuffer(44 + n * ch * 2), v = new DataView(ab), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + n * ch * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true); v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * ch * 2, true);
  const d = []; for (let c = 0; c < ch; c++) d.push(buf.getChannelData(c)); let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const x = Math.max(-1, Math.min(1, d[c][i])); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2; }
  return new Blob([ab], { type: "audio/wav" });
}

/* escolhe o codec de áudio que este navegador sabe gravar */
async function codecAudio() {
  if (!window.AudioEncoder) return null;
  for (const [codec, muxCodec] of [["mp4a.40.2", "aac"], ["opus", "opus"]]) {
    const c = { codec, sampleRate: SR, numberOfChannels: 2, bitrate: 128000 };
    try { const s = await AudioEncoder.isConfigSupported(c); if (s.supported) return { cfg: c, muxCodec }; } catch { /* próximo */ }
  }
  return null;
}
async function codificar(buf, escolha, saida) {
  let erro = null; const enc = new AudioEncoder({ output: (ch, meta) => saida(ch, meta), error: e => { erro = e; } }); enc.configure(escolha.cfg);
  const n = buf.length, L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, passo = 4800;
  for (let i = 0; i < n; i += passo) {
    if (erro) throw erro; const q = Math.min(passo, n - i), dados = new Float32Array(q * 2); dados.set(L.subarray(i, i + q), 0); dados.set(R.subarray(i, i + q), q);
    const ad = new AudioData({ format: "f32-planar", sampleRate: SR, numberOfFrames: q, numberOfChannels: 2, timestamp: Math.round(i * 1e6 / SR), data: dados }); enc.encode(ad); ad.close();
  }
  await enc.flush(); enc.close(); if (erro) throw erro;
}

window.PPVoz = { SR, VOZES, OPCOES_VOZ, usarVoz, vozAtual: () => vozAtual, amostra, listaMusicas, carregarMusica, escolherMusica, prepararVozes, sintetizar, mixar, paraWav, codecAudio, codificar, carregarMotor };
})();
