/* PingPromo · Historinha animada do mídia kit (v2).
   montar(): roteiro em 3 modelos (peça por peça, diálogo, problema e solução), cenas, áudio, legendas e avisos.
   desenho(): animação 2D (stickman, cartões) num canvas. Voz, música e mixagem ficam em voz.js (tudo no navegador). */
(() => {
"use strict";
const ASSINATURA = "PingPromo • por Tacet";
const SITE = "pingpromobr.com.br";
const C = { fundo: "#0e0623", painel: "#1a0d3b", painel2: "#241451", texto: "#f5f1ff", suave: "#b0a2d8", lima: "#b6f23d", roxo: "#7c3aed", amar: "#ffc857", verm: "#ff4d5e" };
const FONTE = 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
const PALAVRAS_POR_SEG = 2.9, GAP = 0.28, CAUDA = 0.9;
const MODELOS = { pecas: "Peça por peça", dialogo: "Diálogo (historinha)", problema: "Problema e solução", perrengue: "O perrengue que virou achado", objecao: "Responde a dúvida (vale a pena?)", amigo: "Amigo cético pede o link" };

const semAcento = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const brl = n => Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const outBack = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const contar = t => (String(t).match(/\S+/g) || []).length;
const maiusc = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const descontoDe = o => o.desconto ? Math.round(o.desconto) : (o.preco_antigo && o.preco && o.preco_antigo > o.preco ? Math.round((1 - o.preco / o.preco_antigo) * 100) : 0);

function falado(n) { const v = Math.round(Number(n) * 100), r = Math.floor(v / 100), c = v % 100; return `${r} ${r === 1 ? "real" : "reais"}${c ? ` e ${c} centavos` : ""}`; }
/* o que vai para a voz: siglas e unidades que o sintetizador lê mal */
function falar(t) {
  return String(t).replace(/R\$\s?(\d+)[,.](\d{2})/g, (_, a, b) => falado(`${a}.${b}`)).replace(/(\d)\s?mAh/gi, "$1 miliamperes-hora").replace(/(\d)\s?GB\b/gi, "$1 gigas").replace(/(\d)\s?TB\b/gi, "$1 teras")
    .replace(/(\d)\s?W\b/g, "$1 watts").replace(/(\d)\s?Hz\b/gi, "$1 hertz").replace(/(\d)\s?V\b/g, "$1 volts").replace(/\bUSB-?C\b/gi, "USB C").replace(/\bRGB\b/g, "érre gê bê").replace(/\bPingPromo\b/gi, "Ping Promo").replace(/\s+/g, " ").trim();
}
function nomeCurto(nome) {
  let t = String(nome || "este produto").split(/\s[-–|]\s|,/)[0].replace(/\s+/g, " ").trim();
  const p = t.split(" "); if (p.length > 8) t = p.slice(0, 8).join(" ");
  return t.length > 60 ? t.slice(0, 60).replace(/\s\S*$/, "") : t;
}
/* só diz o que o título do produto diz: nada de inventar característica */
function specs(o) {
  const t = String(o.nome || ""), s = [];
  const add = x => { if (x && !s.includes(x)) s.push(x); };
  let m;
  if ((m = t.match(/(\d[\d.,]*)\s?mah/i))) add(`${m[1]} mAh`);
  if (/bluetooth/i.test(t)) add("Bluetooth");
  if (/sem fio|wireless/i.test(t)) add("sem fio");
  if (/mec[aâ]nic/i.test(t)) add("mecânico");
  if (/magn[eé]tic/i.test(t)) add("magnético");
  if (/\brgb\b/i.test(t)) add("RGB");
  if ((m = t.match(/\b(\d{2,4})\s?w\b/i))) add(`${m[1]} W`);
  if ((m = t.match(/\b(\d{1,4})\s?(gb|tb)\b/i))) add(`${m[1]} ${m[2].toUpperCase()}`);
  if ((m = t.match(/\b(\d{2,3})\s?hz\b/i))) add(`${m[1]} Hz`);
  if (/usb-?c|type-?c/i.test(t)) add("USB C");
  const nm = semAcento(nomeCurto(o.nome)).toLowerCase().replace(/\s+/g, "");
  return s.filter(x => !nm.includes(semAcento(x).toLowerCase().replace(/\s+/g, ""))).slice(0, 3);
}

/* arquétipos: texto genérico e verdadeiro por tipo de produto (a loja não manda ficha técnica) */
const ARQ = [
  { re: /power ?bank|carregador portatil|bateria portatil/, objeto: "powerbank", art: "um", pecas: ["uma bateria", "uma carcaça para proteger a bateria", "uma saída USB para ligar o celular"], uso: "carregar o celular quando acabar a bateria", hist: "O Lucas vivia com o celular morrendo na rua", dor: "ficar sem bateria na hora errada", abertura: "Meu celular ia morrer na rua e eu nem me preocupei.", pergunta: "Como assim? Você não tá sem bateria?", ben: ["leva carga extra com você", "cabe na mochila", "ajuda em emergência"] },
  { re: /teclado/, objeto: "teclado", art: "um", pecas: ["uma placa com as teclas", "uma carcaça firme", "uma conexão para o computador"], uso: "digitar e jogar com conforto", hist: "O Lucas usava um teclado velho que falhava nas teclas", dor: "tecla que falha na hora do jogo", abertura: "Meu primo tentou usar meu teclado e não conseguiu parar de digitar.", pergunta: "Como assim? Que teclado é esse?", ben: ["digitação mais confortável", "visual que combina com o setup", "resposta rápida das teclas"] },
  { re: /mouse(?!pad)/, objeto: "mouse", art: "um", pecas: ["um sensor", "botões que respondem rápido", "uma carcaça que cabe na mão"], uso: "controlar o computador com precisão", hist: "O Lucas errava o clique no meio do jogo por causa de um mouse ruim", dor: "mouse que falha no clique", abertura: "Meu primo pegou meu mouse e ficou impressionado.", pergunta: "Como assim? Que mouse é esse?", ben: ["mira mais precisa", "cabe bem na mão", "serve pra jogo e pra trabalho"] },
  { re: /headset|fone|earbud|airdots/, objeto: "fone", art: "um", pecas: ["um alto-falante pequeno", "uma estrutura que encaixa no ouvido", "uma bateria ou um cabo"], uso: "ouvir música, jogar e atender chamadas", hist: "O Lucas vivia com o fone velho que ficava sem som", dor: "fone que falha quando mais precisa", abertura: "Meu primo ficou sem entender como eu ouvia tudo tão bem.", pergunta: "Como assim? Que fone é esse?", ben: ["som para música e jogo", "fácil de usar no dia a dia", "bom para chamadas"] },
  { re: /suporte.*(placa|gpu|video)|gpu|anti ?sag/, objeto: "suporte de placa de vídeo", art: "um", pecas: ["uma base firme", "uma haste que segura a placa", "um ajuste de altura"], uso: "segurar a placa de vídeo no lugar", hist: "O Lucas tinha uma placa de vídeo pesada que entortava com o tempo", dor: "placa de vídeo empenando", abertura: "Minha placa de vídeo estava entortando e eu não sabia o que fazer.", pergunta: "Como assim entortando? E resolveu?", ben: ["segura o peso da placa", "ajuda a manter ela reta", "instalação simples"] },
  { re: /ssd|nvme|hd externo|pen ?drive|cartao de memoria|memoria ram/, objeto: "armazenamento", art: "um", pecas: ["chips que guardam os dados", "um controlador que organiza tudo", "uma conexão com o computador"], uso: "guardar e abrir seus arquivos mais rápido", hist: "O Lucas esperava um tempão pro computador ligar", dor: "computador lento pra abrir tudo", abertura: "Meu computador estava demorando demais pra ligar.", pergunta: "Como assim? E agora, melhorou?", ben: ["abre programas mais rápido", "guarda seus arquivos", "dá fôlego pro PC"] },
  { re: /monitor|tv\b|smart tv/, objeto: "monitor", art: "um", pecas: ["um painel de imagem", "uma estrutura de apoio", "entradas para ligar o computador"], uso: "ver tudo com mais conforto", hist: "O Lucas trabalhava e jogava numa tela pequena", dor: "tela pequena e apertada", abertura: "Minha tela era tão pequena que eu mal enxergava.", pergunta: "Como assim? E agora, como tá?", ben: ["mais espaço de tela", "imagem mais agradável", "bom para jogo e trabalho"] },
  { re: /cadeira/, objeto: "cadeira", art: "uma", pecas: ["um assento", "um encosto", "uma base com rodinhas"], uso: "sentar com mais conforto", hist: "O Lucas passava horas numa cadeira que doía as costas", dor: "cadeira desconfortável", abertura: "Minhas costas doíam de tanto ficar sentado.", pergunta: "Como assim? Você mudou a cadeira?", ben: ["mais conforto pra ficar sentado", "ajuste pra sua postura", "visual para o setup"] },
  { re: /cabo|carregador|fonte de celular|adaptador/, objeto: "carregador", art: "um", pecas: ["um conector", "um fio resistente", "uma entrada de energia"], uso: "levar energia até o seu aparelho", hist: "O Lucas já tinha perdido a conta de cabos que estragaram", dor: "cabo que estraga rápido", abertura: "Meu cabo de celular estragou de novo.", pergunta: "De novo? E aí, trocou?", ben: ["carrega o aparelho", "fácil de levar", "bom pra ter reserva"] },
  { re: /air ?fryer|fritadeira|liquidificador|cafeteira|panela|geladeira|ventilador|aspirador|ferro de passar/, objeto: "eletrodoméstico", art: "um", pecas: ["um motor ou resistência", "uma carcaça segura", "um controle simples"], uso: "facilitar uma tarefa da casa", hist: "A Ana perdia tempo com uma tarefa que podia ser rápida", dor: "perder tempo em tarefa de casa", abertura: "Minha rotina em casa ficou bem mais fácil.", pergunta: "Como assim? O que você comprou?", ben: ["ajuda na rotina da casa", "fácil de usar", "economiza tempo"] },
  { re: /mousepad|mouse pad/, objeto: "mousepad", art: "um", pecas: ["uma base antiderrapante", "uma superfície lisa", "bordas costuradas"], uso: "deixar o mouse deslizar melhor", hist: "O Lucas jogava com o mouse arrastando na mesa", dor: "mouse que não desliza direito", abertura: "Meu mouse arrastava na mesa o tempo todo.", pergunta: "Como assim? E o que você fez?", ben: ["mouse desliza melhor", "protege a mesa", "melhora o conforto"] },
];
const GENERICO = { objeto: "produto", art: "um", pecas: ["a ideia de resolver um problema", "um projeto pensado para isso", "um produto pronto pra usar"], uso: "resolver um problema do dia a dia", hist: "O Lucas queria resolver um problema do dia a dia", dor: "perder tempo procurando preço bom", abertura: "Eu finalmente resolvi um problema que me incomodava.", pergunta: "Como assim? O que você comprou?", ben: ["resolve um problema do dia a dia", "fácil de usar", "vale conferir o preço"] };
const arquetipo = o => { const t = semAcento(`${o.categoria || ""} ${o.nome || ""}`).toLowerCase(); return ARQ.find(a => a.re.test(t)) || GENERICO; };

function linhasDoModelo(modelo, ctx) {
  const { A, nome, loja, precoFala: preco, esp, v } = ctx;
  const com = esp.length ? `, com ${esp.join(", ")}` : "", b = A.ben;
  const cta = ["Mais ofertas conferidas todo dia na PingPromo. É só entrar no site e nos canais.", "Achou interessante? Vem pra PingPromo, tem oferta nova todo dia."][v % 2];
  const aviso = "Mas corre, porque preço e estoque podem mudar.";
  if (modelo === "dialogo") return [
    { q: "eu", fala: A.abertura, tipo: "dialogo" },
    { q: "primo", fala: A.pergunta, tipo: "dialogo" },
    { q: "eu", fala: `É que eu comprei ${nome}${com}. ${maiusc(b[0])}.`, tipo: "dialogo", produto: true },
    { q: "primo", fala: `${maiusc(b[1])}? Onde você achou? Eu preciso comprar.`, tipo: "dialogo", produto: true },
    { q: "eu", fala: `Achei na PingPromo. ${preco}`, tipo: "preco", produto: true },
    { q: "primo", fala: "Valeu, vou ver agora.", tipo: "dialogo", produto: true },
    { q: "eu", fala: `${aviso} ${cta}`, tipo: "cta" },
  ];
  const gancho = [`Quase perdi a paciência por causa de ${A.dor}.`, `Sabe quando você cansa de ${A.dor}?`, `Se você sofre com ${A.dor}, presta atenção.`][v % 3];
  if (modelo === "perrengue") return [
    { q: "narrador", fala: gancho, tipo: "gancho" },
    { q: "narrador", fala: "Isso incomoda muita gente, e dá para resolver sem gastar muito.", tipo: "gancho" },
    { q: "narrador", fala: `A virada foi achar na PingPromo: ${nome}${com}.`, tipo: "revela" },
    { q: "narrador", fala: `${maiusc(b[0])}, ${b[1]} e ${b[2]}.`, tipo: "beneficio" },
    { q: "narrador", fala: preco, tipo: "preco" },
    { q: "narrador", fala: `Se isso é com você, já salva. ${aviso} ${cta}`, tipo: "cta" },
  ];
  if (modelo === "objecao") return [
    { q: "narrador", fala: [`Será que ${nome} vale a pena?`, `Compensa pagar nisso? Vamos ver.`, `Será que esse preço compensa? Olha só.`][v % 3], tipo: "gancho" },
    { q: "narrador", fala: `É ${nome}${com}.`, tipo: "revela" },
    { q: "narrador", fala: `O que ele entrega: ${b[0]}, ${b[1]} e ${b[2]}.`, tipo: "beneficio" },
    { q: "narrador", fala: `E o preço de hoje. ${preco}`, tipo: "preco" },
    { q: "narrador", fala: `Compare e decida com calma. ${aviso} ${cta}`, tipo: "cta" },
  ];
  if (modelo === "amigo") return [
    { q: "primo", fala: [`Você vai comprar isso mesmo?`, `Isso aí presta? Tá caro?`, `Onde você acha essas coisas?`][v % 3], tipo: "dialogo" },
    { q: "eu", fala: `Vou. É ${nome}${com}. ${maiusc(b[0])}.`, tipo: "dialogo", produto: true },
    { q: "primo", fala: `${maiusc(b[1])}? E quanto tá?`, tipo: "dialogo", produto: true },
    { q: "eu", fala: `Achei na PingPromo. ${preco}`, tipo: "preco", produto: true },
    { q: "primo", fala: "Me manda o link!", tipo: "dialogo", produto: true },
    { q: "eu", fala: `${aviso} ${cta}`, tipo: "cta" },
  ];
  if (modelo === "problema") return [
    { q: "narrador", fala: `${A.hist}.`, tipo: "gancho" },
    { q: "narrador", fala: `Ele já estava cansado de ${A.dor}.`, tipo: "gancho" },
    { q: "narrador", fala: `Até que achou na PingPromo: ${nome}${com}.`, tipo: "revela" },
    { q: "narrador", fala: preco, tipo: "preco" },
    { q: "narrador", fala: `${maiusc(b[0])}. ${maiusc(b[1])}. E ${b[2]}.`, tipo: "beneficio" },
    { q: "narrador", fala: `Problema resolvido. ${aviso} ${cta}`, tipo: "cta" },
  ];
  const [p1, p2, p3] = A.pecas;
  return [
    { q: "narrador", fala: `Sabe como nasce ${A.art} ${A.objeto}? Vou te explicar peça por peça.`, tipo: "gancho" },
    { q: "narrador", fala: `Primeiro, você pega ${p1}.`, tipo: "peca", k: 0 },
    { q: "narrador", fala: `Só que isso sozinho não resolve. Precisa também de ${p2}.`, tipo: "peca", k: 1 },
    { q: "narrador", fala: `Aí alguém teve a ideia de juntar tudo com ${p3}, para ${A.uso}.`, tipo: "peca", k: 2 },
    { q: "narrador", fala: `Juntando tudo isso, a gente tem ${nome}${com}.`, tipo: "revela" },
    { q: "narrador", fala: `${maiusc(b[0])}, ${b[1]} e ${b[2]}.`, tipo: "beneficio" },
    { q: "narrador", fala: preco, tipo: "preco" },
    { q: "narrador", fala: `${aviso} ${cta}`, tipo: "cta" },
  ];
}

function montar(o, ext = {}) {
  const link = ext.link || "", loja = o.loja || "", amazon = loja === "Amazon";
  const modelo = MODELOS[ext.modelo] ? ext.modelo : "pecas", v = ext.variante || 0;
  const temPreco = !amazon && o.preco != null && o.preco !== "" && Number(o.preco) > 0;
  const pct = descontoDe(o), ant = temPreco && o.preco_antigo && Number(o.preco_antigo) > Number(o.preco) ? Number(o.preco_antigo) : null;
  const cupom = o.cupom ? String(o.cupom).toUpperCase() : "", nome = nomeCurto(o.nome), esgotada = o.status === "esgotada", A = arquetipo(o);
  const na = loja ? (loja === "Mercado Livre" ? "No " : "Na ") + loja : "";
  const precoFala = temPreco
    ? `${na ? na + ", " : ""}por ${falado(o.preco)}${ant ? `, de ${falado(ant)}${pct ? `, ${pct} por cento a menos` : ""}` : ""}.${cupom ? ` Use o cupom ${cupom}.` : ""}`
    : `${na ? na + ". " : ""}Confira o preço de hoje direto na página da loja.${cupom ? ` Use o cupom ${cupom}.` : ""}`;
  const linhas = linhasDoModelo(modelo, { A, nome, loja, precoFala, esp: specs(o), v }).map(l => ({ ...l, fala: l.fala.replace(/\s+/g, " ").trim() }));
  return montarPacote(o, { link, amazon, temPreco, pct, ant, cupom, nome, esgotada, loja, modelo, A, cenas: agendar(linhas, null), linhas, v });
}

/* tempo de cada cena: pelo tamanho da fala, ou (com voz pronta) pela duração real de cada trecho */
function agendar(linhas, duracoes) {
  let t = 0.4;
  return linhas.map((l, i) => {
    const d = duracoes && duracoes[i] != null ? duracoes[i] + GAP : Math.max(1.8, contar(l.fala) / PALAVRAS_POR_SEG + GAP);
    const c = { n: i + 1, ...l, inicio_s: +(i === 0 ? 0 : t).toFixed(2), fim_s: +(t + d).toFixed(2) };
    t += d; return c;
  });
}
const duracaoTotal = cenas => +(cenas[cenas.length - 1].fim_s + CAUDA).toFixed(2);

function montarPacote(o, x) {
  const { link, amazon, temPreco, pct, ant, cupom, nome, esgotada, loja, modelo, cenas, linhas } = x;
  const falaTotal = linhas.map(l => l.fala).join(" "), palavras = contar(falaTotal), dur = Math.round(duracaoTotal(cenas));
  const aviso = `Preço e estoque podem mudar a qualquer momento.${amazon ? " Na Amazon, o preço atualizado está na página do produto." : ""} Posso receber comissão pelas compras feitas pelos links.`;
  const linhaPreco = temPreco ? `💰 ${brl(o.preco)}${ant ? ` (de ${brl(ant)}${pct ? `, ${pct}% OFF` : ""})` : ""}` : "💰 Confira o preço atualizado na loja";
  const base = [`🔥 ${nome}`, linhaPreco, loja ? `🏬 ${loja}` : "", cupom ? `🎟️ Cupom: ${cupom}` : ""];
  const limpa = a => a.filter((l, i, arr) => l !== "" || arr[i - 1] !== "").join("\n");
  const legendas = {
    instagram: limpa([...base, "", "👉 Mais ofertas em www." + SITE + " (link na bio)", "", aviso, "", "#pingpromo #ofertas #promoção #desconto #achadinhos"]),
    whatsapp: limpa([...base, link ? `👉 ${link}` : "", "", aviso]),
    telegram: limpa([...base, link ? `👉 ${link}` : "", "", aviso]),
    discord: limpa([`**${nome}**`, linhaPreco.replace("💰 ", "💰 **") + (temPreco ? "**" : ""), loja ? `🏬 ${loja}` : "", cupom ? `🎟️ Cupom: \`${cupom}\`` : "", link ? `👉 ${link}` : "", "", `-# ${aviso}`]),
  };
  const avisos = [];
  if (amazon) avisos.push("Amazon: sem foto e sem preço fora da API oficial. A arte e o vídeo saem sem foto, sem preço e com o link original (sem encurtador).");
  if (loja === "Mercado Livre") avisos.push("Mercado Livre: use o seu link de afiliado manual, não o do canal de origem.");
  if (esgotada) avisos.push("Oferta marcada como esgotada: não publique.");
  if (!o.imagem && !amazon) avisos.push("Sem foto do produto: as artes saem sem foto.");
  if (!link) avisos.push("Sem link curto: a legenda sai sem o link; gere o link antes de postar.");
  avisos.push("O roteiro é um modelo pronto por tipo de produto: leia e ajuste antes de gerar, para não dizer nada que o produto não tenha. Texto, cenas e desenhos são originais; a foto, quando existe, vem da própria loja.");
  return {
    versao: 2, assinatura: ASSINATURA,
    oferta: { id: o.id || null, nome: o.nome || "", loja, preco: temPreco ? Number(o.preco) : null, preco_antigo: ant, desconto_pct: pct || null, cupom: cupom || null, estoque: esgotada ? "esgotada" : "ativa", link: link || null },
    flags: { amazon_sem_foto_preco: amazon, link_manual_ml: loja === "Mercado Livre", sem_foto: !o.imagem || amazon, esgotada, sem_link: !link },
    avisos,
    reels_preco: { duracao_s: 15, roteiro: [
      { de_s: 0, ate_s: 3, fala: temPreco ? `${nome} por ${falado(o.preco)}.` : `Achamos ${nome}${loja ? " na " + loja : ""}.`, tela: temPreco ? brl(o.preco) : "Oferta nova" },
      { de_s: 3, ate_s: 10, fala: `${ant && pct ? `São ${pct} por cento a menos que antes. ` : ""}${cupom ? `Use o cupom ${cupom}. ` : ""}${loja ? (loja === "Mercado Livre" ? "No " : "Na ") + loja + "." : ""}`.trim(), tela: pct ? `${pct}% OFF` : loja },
      { de_s: 10, ate_s: 15, fala: "Mais ofertas na PingPromo. Link na bio.", tela: SITE }] },
    historinha: {
      modelo, modelos: MODELOS, variante: x.v, duracao_s: dur, palavras, ritmo_palavras_por_s: PALAVRAS_POR_SEG, formato: "1080x1920 (9:16), 30 fps, MP4 com voz e música",
      roteiro_narracao: falaTotal, linhas, cenas,
      audio: {
        voz: { motor: "Piper (pt-BR, grátis, roda no navegador)", nivel: "referência (0 dB; picos até -3 dBFS)", observacao: "Na primeira vez o navegador baixa o modelo de voz (dezenas de MB) e guarda. Depois é rápido." },
        musica: { nivel_relativo_a_voz: "-6 dB (≈50% do volume da voz), -3 dB a mais enquanto alguém fala", estilo: "trilha leve criada no próprio painel (sem direitos autorais, sem arquivo de terceiros)" },
        sfx: { nivel_relativo_a_voz: "-6 dB (≈50%)", lista: cenas.map(c => ({ cena: c.n, efeito: ({ gancho: "pop", peca: "pop", dialogo: "pop suave", revela: "ding", preco: "caixa registradora", beneficio: "check", cta: "pop final" })[c.tipo] || "pop" })) },
      },
      legendas,
    },
    geracao: { modo: "sob_demanda", fila_max: 1, timeout_s: 240, fallback: "cards_estaticos", armazenamento: "memória do navegador (modelo de voz em cache do navegador); nada vai para servidor ou repositório" },
  };
}

/* ---------- animação 2D ---------- */
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function linhasTxt(ctx, txt, w) { const p = String(txt).split(/\s+/), out = []; let l = ""; for (const x of p) { const t = l ? l + " " + x : x; if (ctx.measureText(t).width > w && l) { out.push(l); l = x; } else l = t; } if (l) out.push(l); return out; }
function stick(ctx, x, y, s, pose, t, boca) {
  const b = Math.sin(t * 6) * 6 * s, pulo = pose === "pulo" ? -Math.abs(Math.sin(t * 7)) * 90 * s : 0, cab = pose === "cansado" ? 18 * s : 0;
  ctx.save(); ctx.translate(x, y + pulo); ctx.strokeStyle = C.texto; ctx.fillStyle = C.texto; ctx.lineWidth = 12 * s; ctx.lineCap = "round";
  const l = (a, b2, c, d) => { ctx.beginPath(); ctx.moveTo(a, b2); ctx.lineTo(c, d); ctx.stroke(); };
  l(0, -150 * s, 0, -40 * s + cab * 0.3); l(0, -40 * s, -42 * s, 70 * s); l(0, -40 * s, 42 * s, 70 * s);
  const ang = pose === "coca" ? Math.sin(t * 9) * 8 * s : 0;
  if (pose === "pulo") { l(0, -120 * s, -70 * s, -190 * s); l(0, -120 * s, 70 * s, -190 * s); }
  else if (pose === "aponta") { l(0, -120 * s, -64 * s, -80 * s + b); l(0, -120 * s, 120 * s, -150 * s); }
  else if (pose === "fala") { l(0, -120 * s, -64 * s, -80 * s + b); l(0, -120 * s, 80 * s, -170 * s + Math.sin(t * 8) * 18 * s); }
  else if (pose === "coca") { l(0, -120 * s, -60 * s, -70 * s); l(0, -120 * s, 40 * s, -215 * s + ang); }
  else { l(0, -120 * s, -58 * s, -62 * s + b); l(0, -120 * s, 58 * s, -62 * s - b); }
  ctx.beginPath(); ctx.arc(0, -205 * s + cab, 52 * s, 0, Math.PI * 2); ctx.fillStyle = C.painel2; ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.texto; const oy = -212 * s + cab; ctx.beginPath(); ctx.arc(-18 * s, oy, 6 * s, 0, 7); ctx.arc(18 * s, oy, 6 * s, 0, 7); ctx.fill(); ctx.lineWidth = 6 * s;
  if (boca || pose === "pulo" || pose === "aponta") { ctx.beginPath(); ctx.ellipse(0, oy + 28 * s, 16 * s, (6 + (boca ? Math.abs(Math.sin(t * 14)) * 12 : 10)) * s, 0, 0, 7); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, oy + 40 * s, 18 * s, Math.PI + 0.2, -0.2); ctx.stroke(); }
  if (pose === "coca") { ctx.fillStyle = "#6cc5ff"; ctx.beginPath(); ctx.ellipse(62 * s, -250 * s + ((t * 60) % 40), 8 * s, 13 * s, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
function fundoCena(ctx, W, H, tom, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, tom); g.addColorStop(1, C.fundo); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,.04)"; for (let i = 0; i < 9; i++) { const x = (i * 157 + t * 30) % (W + 100) - 50, y = (i * 263) % H; ctx.beginPath(); ctx.arc(x, y, 30 + (i % 3) * 22, 0, 7); ctx.fill(); }
}
function legenda(ctx, W, txt, k) {
  if (!txt) return; ctx.save(); ctx.globalAlpha = lim(k * 5); ctx.textAlign = "center";
  let fs = 58, ls; for (const f of [58, 50, 44, 40]) { fs = f; ctx.font = `800 ${f}px ${FONTE}`; ls = linhasTxt(ctx, txt, W - 220); if (ls.length <= (f > 50 ? 4 : 6)) break; }
  const lh = fs * 1.28, alt = ls.length * lh + 44, y0 = 1560 - alt / 2;
  ctx.fillStyle = "rgba(14,6,35,.78)"; rr(ctx, 70, y0, W - 140, alt, 30); ctx.fill();
  ctx.fillStyle = C.texto; ls.forEach((l, i) => ctx.fillText(l, W / 2, y0 + 22 + fs + i * lh)); ctx.restore();
}
function cartao(ctx, o, pack, M, k, t, escala = 1, cx = 540, cy = 760) {
  const amazon = pack.flags.amazon_sem_foto_preco, preco = pack.oferta.preco, pct = pack.oferta.desconto_pct, loja = o.loja || "";
  ctx.save(); ctx.translate(cx, cy); ctx.scale(escala * k, escala * k); ctx.translate(-540, -760);
  rr(ctx, 130, 300, 820, 920, 48); ctx.fillStyle = "#fff"; ctx.fill();
  if (M.foto && !amazon) { const r = Math.min(700 / M.foto.naturalWidth, 480 / M.foto.naturalHeight), w = M.foto.naturalWidth * r, hh = M.foto.naturalHeight * r; ctx.drawImage(M.foto, 540 - w / 2, 330 + (480 - hh) / 2, w, hh); }
  else { ctx.fillStyle = "#e7e1f7"; rr(ctx, 190, 340, 700, 450, 30); ctx.fill(); ctx.fillStyle = C.painel; ctx.font = `700 44px ${FONTE}`; ctx.textAlign = "center"; ctx.fillText(amazon ? "Confira o preço na Amazon" : loja, 540, 580); }
  ctx.textAlign = "center"; ctx.fillStyle = C.fundo; ctx.font = `800 50px ${FONTE}`; linhasTxt(ctx, nomeCurto(o.nome), 740).slice(0, 2).forEach((l, q) => ctx.fillText(l, 540, 880 + q * 60));
  if (preco != null) { ctx.fillStyle = C.roxo; ctx.font = `800 130px ${FONTE}`; ctx.fillText(brl(preco), 540, 1135); }
  if (pct && preco != null) { ctx.save(); ctx.translate(880, 340); ctx.rotate(-0.2 + Math.sin(t * 5) * 0.04); ctx.fillStyle = C.verm; ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = `800 70px ${FONTE}`; ctx.fillText(`-${pct}%`, 0, 24); ctx.restore(); }
  if (M.lojaLogo) { const r = Math.min(220 / M.lojaLogo.naturalWidth, 80 / M.lojaLogo.naturalHeight); ctx.drawImage(M.lojaLogo, 540 - M.lojaLogo.naturalWidth * r / 2, 1240, M.lojaLogo.naturalWidth * r, M.lojaLogo.naturalHeight * r); }
  ctx.restore();
}

function desenho(pack, o, M) {
  const h = pack.historinha, W = 1080, tons = { gancho: "#2a1066", peca: "#1f2f7a", dialogo: "#3b1a5c", revela: "#2a1066", preco: "#2a1066", beneficio: "#1f2f7a", cta: "#2a1066" };
  return (ctx, F, _o, _M, t) => {
    const cenas = h.cenas; t = t == null ? 0 : t; t = Math.min(t, h.duracao_s - 0.01);
    let i = cenas.findIndex(c => t >= c.inicio_s && t < c.fim_s); if (i < 0) i = cenas.length - 1;
    const c = cenas[i], dt = t - c.inicio_s, k = dt / Math.max(0.1, c.fim_s - c.inicio_s), pop = outBack(lim(dt / 0.5));
    fundoCena(ctx, W, 1920, tons[c.tipo] || "#2a1066", t); ctx.textAlign = "center";
    if (M.marca) ctx.drawImage(M.marca, 60, 70, 84, 84); ctx.fillStyle = C.suave; ctx.font = `700 34px ${FONTE}`; ctx.textAlign = "left"; ctx.fillText("PingPromo", 160, 124); ctx.textAlign = "center";
    if (c.tipo === "gancho") {
      ctx.fillStyle = C.painel; rr(ctx, 240, 330, 600, 600, 54); ctx.fill(); ctx.strokeStyle = C.roxo; ctx.lineWidth = 6; ctx.stroke();
      ctx.fillStyle = C.amar; ctx.font = `800 150px ${FONTE}`; ctx.fillText("?", 540, 690 + Math.sin(t * 4) * 8);
      ctx.fillStyle = C.suave; ctx.font = `700 44px ${FONTE}`; ctx.fillText(h.modelo === "pecas" ? "Como nasce?" : "Qual é o problema?", 540, 800);
      stick(ctx, 540, 1330, 1.15 * pop, "coca", t);
    } else if (c.tipo === "peca") {
      (pack._pecas || []).forEach((txt, q) => { const y = 380 + q * 300; if (q > c.k) return; const a = q === c.k ? pop : 1; ctx.save(); ctx.translate(540, y + 110); ctx.scale(a, a); ctx.translate(-540, -(y + 110)); rr(ctx, 150, y, 780, 220, 36); ctx.fillStyle = q === c.k ? C.lima : C.painel2; ctx.fill(); ctx.fillStyle = q === c.k ? C.fundo : C.texto; ctx.font = `800 52px ${FONTE}`; ctx.textAlign = "center"; linhasTxt(ctx, txt, 660).slice(0, 2).forEach((l, z) => ctx.fillText(l, 540, y + 100 + z * 62)); ctx.restore(); });
      stick(ctx, 540, 1400, 0.95, "fala", t, true);
    } else if (c.tipo === "revela") { cartao(ctx, o, pack, M, pop, t); stick(ctx, 190, 1430, 0.8, "pulo", t);
    } else if (c.tipo === "preco") { cartao(ctx, o, pack, M, 1, t); stick(ctx, 190, 1430, 0.8, "aponta", t);
    } else if (c.tipo === "beneficio") {
      (pack._beneficios || []).forEach((txt, q) => { const a = outBack(lim((dt - q * (c.fim_s - c.inicio_s) / 4) / 0.5)); if (a <= 0) return; const y = 420 + q * 250; ctx.save(); ctx.translate(540, y + 90); ctx.scale(a, a); ctx.translate(-540, -(y + 90)); rr(ctx, 130, y, 820, 190, 36); ctx.fillStyle = C.painel2; ctx.fill(); ctx.fillStyle = C.lima; ctx.font = `800 90px ${FONTE}`; ctx.textAlign = "left"; ctx.fillText("✓", 170, y + 125); ctx.fillStyle = C.texto; ctx.font = `700 46px ${FONTE}`; linhasTxt(ctx, txt, 600).slice(0, 2).forEach((l, z) => ctx.fillText(l, 290, y + 90 + z * 54)); ctx.restore(); });
      stick(ctx, 540, 1400, 0.95, "pulo", t);
    } else if (c.tipo === "dialogo") {
      if (c.produto) cartao(ctx, o, pack, M, 1, t, 0.52, 540, 560);
      const eu = c.q === "eu"; stick(ctx, 290, 1360, 0.9, eu ? "fala" : "coca", t, eu); stick(ctx, 790, 1360, 0.9, !eu ? "fala" : "coca", t, !eu);
      ctx.fillStyle = C.lima; ctx.font = `800 40px ${FONTE}`; ctx.fillText("Eu", 290, 1090); ctx.fillText("Primo", 790, 1090);
    } else {
      ctx.save(); ctx.translate(540, 560); ctx.scale(pop, pop); ctx.translate(-540, -560);
      if (M.marca) ctx.drawImage(M.marca, 400, 330, 280, 280); ctx.fillStyle = C.texto; ctx.font = `800 96px ${FONTE}`; ctx.fillText("PingPromo BR", 540, 740); ctx.fillStyle = C.lima; ctx.font = `700 50px ${FONTE}`; ctx.fillText(SITE, 540, 820); ctx.restore();
      ["Telegram", "WhatsApp", "Discord"].forEach((n, q) => { ctx.globalAlpha = lim((dt - 0.5 - q * 0.25) * 3); rr(ctx, 120 + q * 290, 900, 270, 90, 45); ctx.fillStyle = C.painel2; ctx.fill(); ctx.fillStyle = C.texto; ctx.font = `700 38px ${FONTE}`; ctx.fillText(n, 255 + q * 290, 959); }); ctx.globalAlpha = 1;
      ctx.fillStyle = C.suave; ctx.font = `500 30px ${FONTE}`; ctx.fillText("Preço e estoque podem mudar. Posso receber comissão pelas compras.", 540, 1780);
      ctx.font = `600 32px ${FONTE}`; ctx.fillText(ASSINATURA, 540, 1840);
    }
    legenda(ctx, W, c.fala, k);
  };
}

/* guarda no pacote o que as cenas desenham (peças e benefícios do tipo de produto) */
function preparar(pack, o) { const A = arquetipo(o); pack._pecas = A.pecas.map(p => p.replace(/^(uma?|um) /, "")).map(maiusc); pack._beneficios = A.ben.map(maiusc); return pack; }
/* depois de editar o roteiro e/ou gerar a voz: refaz o tempo das cenas */
function aplicarLinhas(pack, linhas, duracoes) {
  const h = pack.historinha; h.linhas = linhas; h.cenas = agendar(linhas.map(l => ({ ...l })), duracoes); h.duracao_s = Math.round(duracaoTotal(h.cenas) * 100) / 100;
  h.roteiro_narracao = linhas.map(l => l.fala).join(" "); h.palavras = contar(h.roteiro_narracao); return pack;
}
const montarCompleto = (o, ext) => preparar(montar(o, ext), o);

window.PPHistoria = { montar: montarCompleto, desenho, aplicarLinhas, falar, MODELOS, ASSINATURA, _teste: { nomeCurto, falado, specs, arquetipo } };
})();
