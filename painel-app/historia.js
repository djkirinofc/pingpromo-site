/* PingPromo · roteiros dos vídeos (v3): historinha com personagem, "pode ou não pode", A contra B, regras, diálogo e peça por peça.
   montar(): monta roteiro, cenas, legendas e avisos a partir da oferta (nome, preço, desconto, loja, cupom, foto). Sem servidor.
   desenho(): vem do toon.js (personagem 2D, cenas de metáfora, legenda palavra por palavra). Voz e música: voz.js. */
(() => {
"use strict";
const ASSINATURA = "PingPromo • por Tacet";
const SITE = "pingpromobr.com.br";
const PALAVRAS_POR_SEG = 2.9, GAP = 0.5, CAUDA = 0.9;
const MODELOS = { historia: "Historinha (o personagem conta)", pode: "Pode ou não pode?", versus: "Qual compensa? (A contra B)", regras: "Regras e lista", dialogo: "Diálogo com o primo", pecas: "Peça por peça" };

const semAcento = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const brl = n => Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const contar = t => (String(t).match(/\S+/g) || []).length;
const maiusc = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const descontoDe = o => o.desconto ? Math.round(o.desconto) : (o.preco_antigo && o.preco && o.preco_antigo > o.preco ? Math.round((1 - o.preco / o.preco_antigo) * 100) : 0);

const UN = ["zero","um","dois","três","quatro","cinco","seis","sete","oito","nove","dez","onze","doze","treze","quatorze","quinze","dezesseis","dezessete","dezoito","dezenove"], DZ = ["","","vinte","trinta","quarenta","cinquenta","sessenta","setenta","oitenta","noventa"], CT = ["","cento","duzentos","trezentos","quatrocentos","quinhentos","seiscentos","setecentos","oitocentos","novecentos"];
function extenso(n) {
  n = Math.floor(Number(n)); if (!isFinite(n) || n < 0 || n > 999999) return String(n);
  if (n < 20) return UN[n]; if (n < 100) return DZ[Math.floor(n / 10)] + (n % 10 ? " e " + UN[n % 10] : "");
  if (n === 100) return "cem"; if (n < 1000) return CT[Math.floor(n / 100)] + (n % 100 ? " e " + extenso(n % 100) : "");
  const m = Math.floor(n / 1000), r = n % 1000, mil = m === 1 ? "mil" : extenso(m) + " mil";
  return mil + (r ? (r < 100 || r % 100 === 0 ? " e " : " ") + extenso(r) : "");
}
function falado(n) { const v = Math.round(Number(n) * 100), r = Math.floor(v / 100), c = v % 100; return `${extenso(r)} ${r === 1 ? "real" : "reais"}${c ? ` e ${extenso(c)} centavos` : ""}`; }
/* o que vai para a voz: siglas e unidades que o sintetizador lê mal */
/* pronúncia abrasileirada: só vai para a voz, a legenda continua escrita normal. Pode ser ampliada pelo pronuncias.json */
const PRON = [
  ["AliExpress", "Ali Éspress"], ["Shopee", "Xópi"], ["Amazon", "Amazôn"], ["KaBuM!?", "Cabúm"], ["Terabyte", "Terabáite"], ["Mercado Livre", "Mercado Livre"], ["Magalu", "Magalu"],
  ["RAM", "rãm"], ["SSD", "ésse ésse dê"], ["HDD", "agá dê dê"], ["HD", "agá dê"], ["NVMe", "ene vê mê é"], ["DDR(\\d)", "dê dê érre $1"], ["CPU", "cê pê u"], ["GPU", "gê pê u"], ["PC", "pê cê"], ["TV", "tê vê"],
  ["USB", "u ésse bê"], ["HDMI", "agá dê ême i"], ["LED", "léd"], ["TWS", "tê dáblio ésse"], ["Bluetooth", "Blutúf"], ["Wi-?Fi", "uái fai"], ["RTX", "érre tê xis"], ["AMD", "a ême dê"], ["BIOS", "báios"],
  ["PlayStation", "Plêi Stêixon"], ["Xbox", "Xis Box"], ["Nintendo", "Nintêndo"], ["Switch", "Suítch"], ["iPhone", "aifone"], ["Apple", "Épou"], ["Samsung", "Sansung"], ["Xiaomi", "Xaomi"], ["Philips", "Fílips"],
  ["Kingston", "Kíngston"], ["Gigabyte", "Gigabáite"], ["Logitech", "Lojitéc"], ["Intel", "Intél"], ["Nvidia", "Envídia"], ["Ryzen", "Raizen"], ["Tuya", "Túia"], ["UGREEN", "Iugrin"], ["Baseus", "Bêzeus"], ["ASUS", "Ázus"], ["Ping ?Promo", "Ping Promo"]];
let PRON_EXTRA = [];
function registrarPronuncias(o) {
  PRON_EXTRA = []; const lista = Array.isArray(o) ? o.map(x => [x.de, x.para]) : Object.entries(o || {});
  for (const [de, para] of lista) { if (typeof de === "string" && typeof para === "string" && de.trim()) PRON_EXTRA.push([de.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), para]); }
  PRON_EXTRA.sort((a, b) => b[0].length - a[0].length); return PRON_EXTRA.length;
}
const pronunciar = s => { let r = String(s); for (const [de, para] of [...PRON_EXTRA, ...PRON]) { try { r = r.replace(new RegExp("(?<![\\p{L}\\d])(?:" + de + ")(?![\\p{L}\\d])", "giu"), para); } catch { /* padrão inválido */ } } return r; };
function falar(t) {
  return pronunciar(String(t).replace(/R\$\s?(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d{2}))?(?!\d)/g, (_, a, b) => falado(`${a.replace(/\./g, "")}.${b || "00"}`)).replace(/(\d)\s?mAh/gi, "$1 miliamperes-hora").replace(/(\d)\s?GB\b/gi, "$1 gigas").replace(/(\d)\s?TB\b/gi, "$1 teras")
    .replace(/(\d)\s?W\b/g, "$1 watts").replace(/(\d)\s?Hz\b/gi, "$1 hertz").replace(/(\d)\s?V\b/g, "$1 volts").replace(/(\d)\s?MHz\b/gi, "$1 megahertz").replace(/\b2[.,]4\s?GHz\b/gi, "dois ponto quatro gigahertz").replace(/(\d)\s?GHz\b/gi, "$1 gigahertz").replace(/(\d)\s?mm\b/g, "$1 milímetros").replace(/(\d)\s?cm\b/gi, "$1 centímetros").replace(/(\d)\s?kg\b/gi, "$1 quilos").replace(/(\d)\s?ml\b/gi, "$1 mililitros").replace(/(\d)\s?ms\b/g, "$1 milissegundos").replace(/\bUSB-?C\b/gi, "USB-C").replace(/\bRGB\b/g, "érre gê bê").replace(/\s+/g, " ").trim());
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
  let m; const tri = /tri[\s-]?mode|tri[\s-]?modo/i.test(t);
  if ((m = t.match(/(\d{3,5})\s?hz[^,]{0,25}polling|polling[^,\d]{0,15}(\d{3,5})/i))) add(`${m[1] || m[2]} de polling rate`);
  if (/hall[\s-]?effect|efeito hall/i.test(t)) add("Hall Effect");
  if (tri) add("conexão em três modos");
  else if (/bluetooth/i.test(t)) add("Bluetooth");
  if (!tri && /sem fio|wireless/i.test(t) && !/bluetooth/i.test(t)) add("conexão sem fio");
  if (/\b2[.,]4\s?g(hz)?\b/i.test(t) && !tri) add("2.4 GHz");
  if (/mec[aâ]nic/i.test(t)) add("switch mecânico");
  if (/magn[eé]tic/i.test(t)) add("switch magnético");
  if (/hot[\s-]?swap/i.test(t)) add("hot swap");
  if ((m = t.match(/(\d)\s?cores\b/i))) add(`${m[1]} opções de cor`);
  if (/\brgb\b/i.test(t)) add("iluminação RGB");
  if ((m = t.match(/(\d[\d.,]*)\s?mah/i))) add(`${m[1]} mAh de bateria`);
  if ((m = t.match(/\b(\d{2,4})\s?w\b/i))) add(`${m[1]} W de potência`);
  if (/\banc\b|cancelamento de ru[ií]do/i.test(t)) add("cancelamento de ruído");
  if (/\bip[x]?\d{1,2}\b|[aà] prova d/i.test(t)) add("resistência à água");
  if (/\boled\b|amoled/i.test(t)) add(/amoled/i.test(t) ? "tela AMOLED" : "tela OLED"); else if (/\bips\b/i.test(t)) add("tela IPS");
  if (/\b(4k|qhd|2k)\b/i.test(t)) add(`resolução ${t.match(/\b(4k|qhd|2k)\b/i)[1].toUpperCase()}`);
  if ((m = t.match(/\b(\d{2,3})\s?hz\b/i)) && !/polling/i.test(t)) add(`${m[1]} Hz`);
  if (/ddr[45]/i.test(t)) add(`memória ${t.match(/ddr[45]/i)[0].toUpperCase()}`);
  if (/nvme/i.test(t)) add("NVMe");
  if ((m = t.match(/\b(\d{1,4})\s?(gb|tb)\b/i))) add(`${m[1]} ${m[2].toUpperCase()}`);
  if (/usb-?c|type-?c/i.test(t)) add("entrada USB C");
  if (/bivolt/i.test(t)) add("bivolt");
  const nm = semAcento(falaNome(o.nome)).toLowerCase().replace(/\s+/g, "");
  return s.filter(x => !nm.includes(semAcento(x).toLowerCase().replace(/\s+/g, ""))).slice(0, 4);
}
const listaE = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1];
const ficha = (esp, v) => [`Olha só a ficha: ${listaE(esp)}.`, `Na ficha ele tem ${listaE(esp)}.`, `Ele vem com ${listaE(esp)}.`][v % 3];
function parcelaFala(p) {
  const t = String(p || ""), m = t.match(/(\d+)\s*x\b.*sem juros/i);
  if (m) return `Dá pra parcelar em ${extenso(m[1])} vezes sem juros.`;
  if (/pix/i.test(t)) return "Esse preço é à vista no Pix.";
  return "";
}


/* arquétipos: texto genérico e verdadeiro por tipo de produto (a loja não manda ficha técnica) */
const GEN_REGRAS = [{ ic: "🏷️", t: "Compara o preço em outra loja", f: "Compara o preço em outra loja" }, { ic: "⭐", t: "Lê as avaliações recentes", f: "Lê as avaliações recentes" }, { ic: "📦", t: "Confere o vendedor e o prazo", f: "Confere o vendedor e o prazo" }, { ic: "⏳", t: "Preço e estoque mudam rápido", f: "Lembra que preço e estoque mudam rápido" }];
const ARQ = [
  { re: /power ?bank|carregador portatil|bateria portatil/, objeto: "powerbank", art: "um", meta: "bateria", gancho: "E foi assim que eu fiquei sem celular no pior momento.", cartao: "E foi assim que fiquei sem celular", conflito: ["Bateria de celular acaba rápido, principalmente quando você mais precisa.", "Aí o aparelho desliga, e você fica sem mapa, sem mensagem e sem nada."], virada: "A solução é esse carinha aqui:", uso: "Você liga o celular nele e a carga continua, mesmo longe da tomada.", pecas: ["uma bateria", "uma carcaça para proteger a bateria", "uma saída USB para ligar o celular"], ben: ["leva carga extra com você", "cabe na mochila", "ajuda em emergência"], abertura: "Meu celular ia morrer na rua e eu nem me preocupei.", pergunta: "Como assim? Você não tá sem bateria?",
    regras: [{ ic: "🎒", t: "Uso diário → 10 mil mAh", f: "Pro dia a dia, 10 mil miliamperes-hora resolvem" }, { ic: "✈️", t: "Viagem → 20 mil mAh", f: "Pra viagem, vale pensar em 20 mil" }, { ic: "🔌", t: "Confere a saída USB C", f: "Confere a saída USB C" }, { ic: "❌", t: "Sem marca nem selo → desconfia", f: "Sem marca e sem selo, desconfia" }] },
  { re: /teclado/, objeto: "teclado", art: "um", meta: "teclado", gancho: "E foi assim que meu teclado me fez perder a partida.", cartao: "E foi assim que perdi a partida", conflito: ["Teclado velho falha tecla, atrasa o comando e estraga o seu jogo.", "E sempre acontece na hora mais importante."], virada: "A solução é esse teclado aqui:", uso: "Teclas mais confortáveis e resposta mais rápida, pro jogo e pro trabalho.", pecas: ["uma placa com as teclas", "uma carcaça firme", "uma conexão para o computador"], ben: ["digitação mais confortável", "visual que combina com o setup", "resposta rápida das teclas"], abertura: "Meu primo tentou usar meu teclado e não conseguiu parar de digitar.", pergunta: "Como assim? Que teclado é esse?",
    regras: [{ ic: "🎮", t: "Jogo → resposta rápida", f: "Pra jogar, procura resposta rápida" }, { ic: "💻", t: "Trabalho → conforto", f: "Pra trabalhar, conforto vem primeiro" }, { ic: "📡", t: "Sem fio → vê a bateria", f: "Se for sem fio, vê como é a bateria" }, { ic: "❌", t: "Sem marca → desconfia", f: "Sem marca, desconfia" }] },
  { re: /mouse(?!pad)/, objeto: "mouse", art: "um", meta: "mouse", gancho: "E foi assim que eu errei o clique mais importante do jogo.", cartao: "E foi assim que errei o clique", conflito: ["Mouse ruim falha no clique e perde a precisão.", "Você mira num lugar e o cursor vai pra outro."], virada: "A solução é esse mouse aqui:", uso: "Mais precisão no clique, e cabe bem na mão.", pecas: ["um sensor", "botões que respondem rápido", "uma carcaça que cabe na mão"], ben: ["mira mais precisa", "cabe bem na mão", "serve pra jogo e pra trabalho"], abertura: "Meu primo pegou meu mouse e ficou impressionado.", pergunta: "Como assim? Que mouse é esse?",
    regras: [{ ic: "🎯", t: "Jogo → sensor preciso", f: "Pra jogar, olha o sensor" }, { ic: "✋", t: "Confere o tamanho da mão", f: "Confere se o tamanho serve pra sua mão" }, { ic: "🔋", t: "Sem fio → vê a bateria", f: "Se for sem fio, vê a bateria" }, { ic: "❌", t: "Sem marca → desconfia", f: "Sem marca, desconfia" }] },
  { re: /headset|fone|earbud|airdots/, objeto: "fone", art: "um", meta: "fone", gancho: "E foi assim que eu perdi a call mais importante da semana.", cartao: "E foi assim que perdi a call", conflito: ["Fone ruim chia, falha e some o som na hora errada.", "Você não ouve, não é ouvido e ainda passa vergonha."], virada: "A solução é esse fone aqui:", uso: "Som mais limpo pra música, jogo e chamada.", pecas: ["um alto-falante pequeno", "uma estrutura que encaixa no ouvido", "uma bateria ou um cabo"], ben: ["som para música e jogo", "fácil de usar no dia a dia", "bom para chamadas"], abertura: "Meu primo ficou sem entender como eu ouvia tudo tão bem.", pergunta: "Como assim? Que fone é esse?",
    regras: [{ ic: "🎧", t: "Jogo → microfone claro", f: "Pra jogar, olha o microfone" }, { ic: "🔋", t: "Sem fio → vê a bateria", f: "Se for sem fio, vê a bateria" }, { ic: "👂", t: "Confere se encaixa bem", f: "Confere se encaixa bem no ouvido" }, { ic: "❌", t: "Sem marca → desconfia", f: "Sem marca, desconfia" }] },
  { re: /suporte.*(placa|gpu|video)|gpu|anti ?sag/, objeto: "suporte de placa de vídeo", art: "um", meta: "placa", meta1: "ponta", gancho: "E foi assim que eu perdi a minha placa de vídeo.", cartao: "E foi assim que perdi minha placa de vídeo", conflito: ["Placa de vídeo moderna é pesada, e fica pendurada só pelo encaixe da placa-mãe.", "Com o tempo, ela vai envergando devagarinho, sem você perceber, até morrer."], virada: "A solução é esse carinha aqui:", uso: "Você ajusta a altura embaixo da placa, e o peso deixa de ficar só no encaixe.", pecas: ["uma base firme", "uma haste que segura a placa", "um ajuste de altura"], ben: ["segura o peso da placa", "ajuda a manter ela reta", "instalação simples"], abertura: "Minha placa de vídeo estava entortando e eu não sabia o que fazer.", pergunta: "Como assim entortando? E resolveu?",
    regras: [{ ic: "⚖️", t: "Placa pesada → usa suporte", f: "Placa pesada pede suporte" }, { ic: "📏", t: "Mede a altura do gabinete", f: "Mede a altura dentro do gabinete" }, { ic: "🔧", t: "Ajusta até encostar", f: "Ajusta até encostar, sem forçar" }, { ic: "❌", t: "Nunca forçar a placa", f: "Nunca força a placa" }] },
  { re: /ssd|nvme|hd externo|pen ?drive|cartao de memoria/, objeto: "armazenamento", art: "um", meta: "disco", gancho: "E foi assim que meu PC virou uma carroça.", cartao: "E foi assim que meu PC virou carroça", conflito: ["Computador lento demora pra ligar e pra abrir tudo.", "Você aperta o botão e já vai tomar um café."], virada: "A solução é esse armazenamento aqui:", uso: "Seus programas e arquivos abrem mais rápido.", pecas: ["chips que guardam os dados", "um controlador que organiza tudo", "uma conexão com o computador"], ben: ["abre programas mais rápido", "guarda seus arquivos", "dá fôlego pro PC"], abertura: "Meu computador estava demorando demais pra ligar.", pergunta: "Como assim? E agora, melhorou?",
    regras: [{ ic: "🔌", t: "Confere o encaixe da placa-mãe", f: "Confere o encaixe da sua placa-mãe" }, { ic: "💾", t: "Pega o tamanho que você usa", f: "Pega o tamanho que você realmente usa" }, { ic: "🏷️", t: "Compara preço por gigabyte", f: "Compara o preço por gigabyte" }, { ic: "❌", t: "Sem marca → desconfia", f: "Sem marca, desconfia" }] },
  { re: /monitor|tv\b|smart tv/, objeto: "monitor", art: "um", meta: "tela", gancho: "E foi assim que eu trabalhei meses numa telinha apertada.", cartao: "E foi assim que vivi numa telinha", conflito: ["Tela pequena deixa tudo apertado, com janela em cima de janela.", "Você perde tempo só organizando o que está aberto."], virada: "A solução é esse monitor aqui:", uso: "Mais espaço na tela, pra jogo e pra trabalho.", pecas: ["um painel de imagem", "uma estrutura de apoio", "entradas para ligar o computador"], ben: ["mais espaço de tela", "imagem mais agradável", "bom para jogo e trabalho"], abertura: "Minha tela era tão pequena que eu mal enxergava.", pergunta: "Como assim? E agora, como tá?",
    regras: [{ ic: "📐", t: "Confere o tamanho da mesa", f: "Confere o tamanho da sua mesa" }, { ic: "🔌", t: "Confere as entradas", f: "Confere se tem as entradas que você usa" }, { ic: "🎮", t: "Jogo → taxa de atualização", f: "Pra jogar, olha a taxa de atualização" }, { ic: "❌", t: "Sem marca → desconfia", f: "Sem marca, desconfia" }] },
  { re: /cadeira/, objeto: "cadeira", art: "uma", meta: "costas", gancho: "E foi assim que minhas costas pediram socorro.", cartao: "E foi assim que minhas costas pediram socorro", conflito: ["Cadeira ruim judia da postura, principalmente depois de horas sentado.", "Quando você percebe, a dor já virou rotina."], virada: "A solução é essa cadeira aqui:", uso: "Mais conforto pra ficar sentado e ajuste pra sua postura.", pecas: ["um assento", "um encosto", "uma base com rodinhas"], ben: ["mais conforto pra ficar sentado", "ajuste pra sua postura", "visual para o setup"], abertura: "Minhas costas doíam de tanto ficar sentado.", pergunta: "Como assim? Você mudou a cadeira?",
    regras: [{ ic: "📏", t: "Confere altura e peso suportado", f: "Confere altura e peso suportado" }, { ic: "🪑", t: "Ajuste de altura e encosto", f: "Procura ajuste de altura e de encosto" }, { ic: "📦", t: "Vê se vem montada", f: "Vê se precisa montar" }, { ic: "❌", t: "Sem marca → desconfia", f: "Sem marca, desconfia" }] },
  { re: /cabo|carregador|fonte de celular|adaptador/, objeto: "carregador", art: "um", meta: "cabo", gancho: "E foi assim que meu cabo quebrou de novo.", cartao: "E foi assim que meu cabo quebrou de novo", conflito: ["Cabo ruim estraga rápido e quebra justo na ponta.", "E sempre na hora que o celular precisa de carga."], virada: "A solução é esse carregador aqui:", uso: "Leva energia até o seu aparelho e dá pra ter um de reserva.", pecas: ["um conector", "um fio resistente", "uma entrada de energia"], ben: ["carrega o aparelho", "fácil de levar", "bom pra ter reserva"], abertura: "Meu cabo de celular estragou de novo.", pergunta: "De novo? E aí, trocou?",
    regras: [{ ic: "🔌", t: "Confere o tipo de conector", f: "Confere o tipo de conector" }, { ic: "⚡", t: "Confere a potência", f: "Confere a potência que o seu aparelho aceita" }, { ic: "🧵", t: "Pega cabo reforçado", f: "Dá preferência pra cabo reforçado" }, { ic: "❌", t: "Sem marca → desconfia", f: "Sem marca, desconfia" }] },
  { re: /air ?fryer|fritadeira|liquidificador|cafeteira|panela|geladeira|ventilador|aspirador|ferro de passar/, objeto: "eletrodoméstico", art: "um", meta: "relogio", gancho: "E foi assim que eu perdi horas numa tarefa simples.", cartao: "E foi assim que perdi horas", conflito: ["Tarefa de casa sem a ferramenta certa toma o tempo todo.", "Quando você vê, o dia já passou."], virada: "A solução é esse aparelho aqui:", uso: "Facilita a tarefa e economiza o seu tempo.", pecas: ["um motor ou resistência", "uma carcaça segura", "um controle simples"], ben: ["ajuda na rotina da casa", "fácil de usar", "economiza tempo"], abertura: "Minha rotina em casa ficou bem mais fácil.", pergunta: "Como assim? O que você comprou?",
    regras: [{ ic: "⚡", t: "Confere a voltagem da tomada", f: "Confere a voltagem da sua tomada" }, { ic: "📏", t: "Mede o espaço da cozinha", f: "Mede o espaço onde ele vai ficar" }, { ic: "🧽", t: "Vê se é fácil de limpar", f: "Vê se é fácil de limpar" }, { ic: "❌", t: "Sem selo → desconfia", f: "Sem selo do Inmetro, desconfia" }] },
  { re: /mousepad|mouse pad/, objeto: "mousepad", art: "um", meta: "mouse", gancho: "E foi assim que meu mouse virou um sofrimento.", cartao: "E foi assim que meu mouse virou sofrimento", conflito: ["Mesa lisa ou riscada faz o mouse arrastar e travar.", "Você mira num ponto e o cursor erra o caminho."], virada: "A solução é esse mousepad aqui:", uso: "O mouse desliza melhor e a mesa fica protegida.", pecas: ["uma base antiderrapante", "uma superfície lisa", "bordas costuradas"], ben: ["mouse desliza melhor", "protege a mesa", "melhora o conforto"], abertura: "Meu mouse arrastava na mesa o tempo todo.", pergunta: "Como assim? E o que você fez?",
    regras: [{ ic: "📏", t: "Confere o tamanho da mesa", f: "Confere o tamanho da sua mesa" }, { ic: "🖱️", t: "Controle ou velocidade?", f: "Escolhe entre controle e velocidade" }, { ic: "🧼", t: "Vê se dá pra lavar", f: "Vê se dá pra lavar" }, { ic: "❌", t: "Base lisa → escorrega", f: "Base lisa escorrega, evita" }] },
];
const meta2 = (A, f) => { const x = semAcento(f).toLowerCase(); if (A.meta2) return A.meta2; if (/hora|tempo|esper|demora|minut|atras/.test(x) && A.meta !== "relogio") return "relogio"; if (/caro|gast|pag|dinheiro|conta|preco|bolso|custa/.test(x) && A.meta !== "dinheiro") return "dinheiro"; return mp(A.meta1 ? A.meta : (A.meta === "disco" || A.meta === "tela") ? "relogio" : A.meta); };
const visual = A => ILU_RAIVA.has(A.ilu) ? "raiva" : A.ilu === "gpu" ? "placa" : (A.ilu && A.ilu !== "generico" && typeof window !== "undefined" && window.PPObj && window.PPObj.OBJ[A.ilu]) ? "obj" : null;
const emo2 = f => { const x = semAcento(f).toLowerCase(); return /hora|tempo|esper|demora|minut|atras/.test(x) ? "⏰" : /caro|gast|pag|dinheiro|conta|preco|bolso|custa/.test(x) ? "💸" : "💢"; };
const mp = m => (m === "disco" || m === "tela") ? "raiva" : m;
const GENERICO = { objeto: "produto", art: "um", meta: "dinheiro", gancho: "E foi assim que eu cansei de perder tempo e dinheiro.", cartao: "E foi assim que cansei de perder dinheiro", conflito: ["Comprar sem comparar é um jeito fácil de pagar mais caro.", "E quando você percebe, a promoção já acabou."], virada: "A solução foi achar esse produto aqui:", uso: "Você vê o preço de hoje e decide com calma.", pecas: ["a ideia de resolver um problema", "um projeto pensado para isso", "um produto pronto pra usar"], ben: ["resolve um problema do dia a dia", "fácil de usar", "vale conferir o preço"], abertura: "Eu finalmente resolvi um problema que me incomodava.", pergunta: "Como assim? O que você comprou?", regras: GEN_REGRAS };
const EXTRAS = []; // tipos novos vindos do tipos.json (com padrão próprio)
const TEXTOS = {}; // textos por tipo da taxonomia (tipos.json sem padrão)
const TAX = []; // taxonomia: define o tipo de cada produto e qual desenho usar
const METAS = ["placa", "ponta", "bateria", "teclado", "mouse", "fone", "disco", "tela", "costas", "cabo", "relogio", "dinheiro", "escudo", "pergunta", "calor", "sinal", "raiva"];
const ILU_RAIVA = new Set(["ram", "ssd", "cpu", "placamae", "notebook", "tablet", "caixahd"]);
/* taxonomia.json: { objeto, art, ilu, padrao, texto } — o tipo vem do começo do nome do produto (primeiras palavras), depois do nome todo */
function registrarTaxonomia(lista) {
  TAX.length = 0; let ok = 0;
  for (const t of Array.isArray(lista) ? lista : []) { try { TAX.push({ ...t, re: new RegExp(t.padrao, "i") }); ok++; } catch { /* padrão inválido */ } }
  return ok;
}
function tipoDe(o) {
  if (!TAX.length) return null;
  const nome = semAcento(String(o.nome || "").replace(/[™®©]/g, "")).toLowerCase(), cab = (nome.match(/[a-z0-9"\-.]+/g) || []).slice(0, 9).join(" ");
  for (const txt of [cab, nome]) for (const t of TAX) if (t.re.test(txt)) return t;
  return null;
}
/* texto provisório que cita o produto (usado só enquanto o tipo não tem roteiro próprio) */
function textoPadrao(t) {
  const art = t.art || "um", obj = t.objeto, meu = art === "uma" ? "minha" : art === "umas" ? "minhas" : art === "uns" ? "meus" : "meu", Art = art.charAt(0).toUpperCase() + art.slice(1);
  const f = x => ({ ...GENERICO, objeto: obj, art, ...x });
  return f({
    gancho: `E foi assim que ${meu} ${obj} me deu dor de cabeça.`, cartao: `E foi assim que ${meu} ${obj} me deu dor de cabeça`,
    conflito: [`${Art} ${obj} ruim ou antigo atrapalha o seu dia.`, "E quase sempre dá problema na hora que você mais precisa."],
    virada: `A solução foi achar ${art} ${obj} melhor, esse aqui:`, uso: `Dá pra ver o preço de hoje e escolher ${art} ${obj} com calma.`,
    abertura: `Troquei ${meu} ${obj} e senti a diferença.`, pergunta: "Sério? E onde você achou?",
    variantes: [
      { gancho: `E foi assim que ${meu} ${obj} me fez perder tempo.`, cartao: `E foi assim que ${meu} ${obj} me fez perder tempo`, conflito: [`${Art} ${obj} fraco deixa tudo mais lento.`, "E ainda dá raiva de pagar caro numa coisa que não resolve."], virada: `Então fui atrás de ${art} ${obj} melhor, olha esse:`, uso: `Vale comparar o preço de hoje antes de escolher.`, abertura: `Cansei de perder tempo com ${meu} ${obj} velho.`, pergunta: "E o que você fez?" },
      { gancho: `E foi assim que percebi que ${meu} ${obj} precisava de troca.`, cartao: `Percebi que ${meu} ${obj} precisava de troca`, conflito: [`Dava pra notar que ${art} ${obj} já tinha dado o que tinha que dar.`, "Insistir no antigo sai mais caro no fim das contas."], virada: `E achei esta oferta de ${obj}:`, uso: `Dá pra conferir o desconto e decidir com calma.`, abertura: `Finalmente troquei ${meu} ${obj}.`, pergunta: "E valeu a pena?" },
      { gancho: `E foi assim que ${meu} ${obj} quase me fez desistir.`, cartao: `${Art} ${obj} quase me fez desistir`, conflito: [`Quando ${art} ${obj} falha, o resto do dia vai junto.`, "Eu precisava de algo mais confiável."], virada: `Aí apareceu esta oferta de ${obj}:`, uso: `Compare o preço e veja se faz sentido pra você.`, abertura: `Achei ${art} ${obj} em oferta hoje.`, pergunta: "Mostra aí, qual é?" }
    ]
  });
}
const ARQ_POR = {};
const textoDe = t => TEXTOS[t.objeto] || (t.texto && (TEXTOS[t.texto] || ARQ.find(a => a.objeto === t.texto) || EXTRAS.find(a => a.objeto === t.texto))) || null;
/* escolhe a variação de roteiro (cada tipo pode ter várias em "variantes") */
function variar(A, variante, o) {
  const v = Array.isArray(A.variantes) ? A.variantes.filter(x => x && typeof x === "object") : []; if (!v.length) return A;
  const h = [...String(o.nome || "")].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7), i = ((Number(variante) || 0) + h) % (v.length + 1);
  return i === 0 ? A : { ...A, ...v[i - 1] };
}
const arquetipo = o => {
  const t = tipoDe(o);
  if (t) { const own = textoDe(t), base = own || textoPadrao(t); return { ...base, objeto: t.objeto, art: t.art || base.art, ilu: t.ilu, _tax: true, _gen: !own }; }
  const x = semAcento(`${o.categoria || ""} ${o.nome || ""}`).toLowerCase(); return ARQ.find(a => a.re.test(x)) || EXTRAS.find(a => a.re.test(x)) || GENERICO;
};
const mesmoTipo = (a, b) => arquetipo(a).objeto === arquetipo(b).objeto && !ehGenerico(a) && !ehGenerico(b);
const ehGenerico = o => { const a = arquetipo(o); return a === GENERICO || !!a._gen; };
const strs = (a, n) => Array.isArray(a) && a.length >= n && a.every(x => typeof x === "string" && x.trim());
/* tipos.json: lista de tipos de produto novos (padrao, textos). Entradas com erro são ignoradas e listadas. */
function registrarTipos(lista) {
  const erros = []; let ok = 0; EXTRAS.length = 0; for (const k of Object.keys(TEXTOS)) delete TEXTOS[k];
  (Array.isArray(lista) ? lista : []).forEach((t, i) => {
    const id = (t && (t.objeto || t.nome)) || "#" + i;
    try {
      if (!t || typeof t !== "object") throw new Error("entrada inválida");
      for (const k of ["objeto", "art", "gancho", "cartao", "virada", "uso", "abertura", "pergunta"]) if (typeof t[k] !== "string" || !t[k].trim()) throw new Error("falta " + k);
      if (!METAS.includes(t.meta)) throw new Error("meta inválida");
      if (!strs(t.conflito, 2)) throw new Error("conflito precisa de 2 frases"); if (!strs(t.pecas, 3)) throw new Error("pecas precisa de 3"); if (!strs(t.ben, 3)) throw new Error("ben precisa de 3");
      if (!Array.isArray(t.regras) || t.regras.length < 3 || !t.regras.every(r => r && r.ic && r.t && r.f)) throw new Error("regras precisa de 3 a 4 itens com ic, t e f");
      if (t.variantes !== undefined && !Array.isArray(t.variantes)) throw new Error("variantes precisa ser lista");
      const bloco = { ...t, regras: t.regras.slice(0, 4) };
      if (typeof t.padrao === "string" && t.padrao.trim()) EXTRAS.push({ ...bloco, re: new RegExp(t.padrao, "i") }); else TEXTOS[t.objeto] = bloco;
      ok++;
    } catch (e) { erros.push(`${id}: ${e.message}`); }
  });
  return { ok, erros };
}
/* escolhe sozinho a oferta para comparar: mesmo tipo > mesma categoria > preço parecido > mais recente */
function melhorPar(o, lista) {
  const ta = arquetipo(o), pa = Number(o.preco) || 0, pal = new Set(semAcento(o.nome).toLowerCase().split(/\W+/).filter(w => w.length > 3));
  let best = null, bs = -1e9;
  const temMesmo = (lista || []).some(x => x && x.id !== o.id && arquetipo(x).objeto === ta.objeto && !ehGenerico(x));
  for (const x of lista || []) {
    if (temMesmo && !(x && arquetipo(x).objeto === ta.objeto && !ehGenerico(x))) continue;
    if (!x || x.id === o.id || !x.preco || x.status === "esgotada" || x.loja === "Amazon" || !(Number(x.preco) > 0)) continue;
    const ps = new Set(semAcento(x.nome).toLowerCase().split(/\W+/).filter(w => w.length > 3)), comum = [...ps].filter(w => pal.has(w)).length / Math.max(1, Math.min(ps.size, pal.size));
    if (comum >= 0.85) continue; // praticamente o mesmo produto
    const tx = arquetipo(x), mesmoTipo = tx.objeto === ta.objeto && !ehGenerico(x), ratio = Math.abs(Math.log(Number(x.preco) / (pa || Number(x.preco))));
    if (ratio > (mesmoTipo ? 2.5 : 1.4)) continue; // preço muito distante: comparação sem sentido
    const rec = x.criado_em ? -(Date.now() - new Date(x.criado_em)) / 8.64e7 / 30 : 0, s = (mesmoTipo ? 4 : 0) + (x.categoria && x.categoria === o.categoria ? 2 : 0) + (comum > 0.25 ? 1 : 0) - ratio * 1.5 + rec * 0.3;
    if (s > bs) { bs = s; best = x; }
  }
  return best;
}
const ICB = ["✅", "✅", "✅"];

const ITENS = (arr, ic = "✅") => arr.map(t => ({ ic, t: maiusc(t) }));
function linhasDoModelo(modelo, x) {
  const { A, nome, nomeB, loja, precoFala: preco, esp, v, pct, temPreco, cupom, amazon, o, B } = x;
  const com0 = esp.length ? `, com ${listaE(esp)}` : "", b = A.ben, F = esp.length >= 2 ? { fala: ficha(esp, v), itens: esp.map(t => ({ ic: "✅", t: maiusc(t) })) } : null;
  const com = F ? "" : com0;
  const cta = ["Quer mais achado assim? Entra no nosso site, no Telegram e no canal do WhatsApp. Tem oferta conferida todo dia na PingPromo.", "Gostou? Então entra no site da PingPromo e segue a gente no Telegram e no canal do WhatsApp. Tem oferta nova todo dia.", "Todo dia tem oferta conferida no nosso site, no Telegram e no canal do WhatsApp. É só entrar na PingPromo."][v % 3];
  const aviso = ["Mas corre, que esse preço pode mudar a qualquer hora.", "Vai rápido, porque preço e estoque mudam fácil.", "Só não vacila, que oferta assim não dura."][v % 3];
  const ganchoAlt = [A.gancho, `Sabe quando você cansa de ${A.objeto} que não resolve? Pois é.`, `Você não vai acreditar no que aconteceu com ${A.art} ${A.objeto}.`][v % 3];
  if (modelo === "dialogo") return [
    { q: "eu", fala: A.abertura, tipo: "dialogo", titulo: "ONDE ACHOU?" },
    { q: "primo", fala: A.pergunta, tipo: "dialogo", titulo: "ONDE ACHOU?" },
    { q: "eu", fala: `É que eu comprei ${nome}${com}. ${maiusc(b[0])}.`, tipo: "dialogo", produto: true, titulo: "ONDE ACHOU?" },
    { q: "primo", fala: `${maiusc(b[1])}? Onde você achou? Eu preciso comprar.`, tipo: "dialogo", produto: true, titulo: "ONDE ACHOU?" },
    { q: "eu", fala: `Achei na PingPromo. ${preco}`, tipo: "dialogo", produto: true, titulo: "ONDE ACHOU?" },
    { q: "primo", fala: "Valeu, vou ver agora.", tipo: "dialogo", produto: true, titulo: "ONDE ACHOU?" },
    { q: "eu", fala: `${aviso} ${cta}`, tipo: "cta", pal: "verde" },
  ];
  if (modelo === "pode") {
    let ver, fv;
    const fecha = F ? "Pelo que ele entrega nesse preço, vale a chance." : `Por esse preço, é uma boa chance de levar ${A.art} ${A.objeto} que ${b[0]} e ${b[2]}.`;
    if (amazon || !temPreco) { ver = { t: "CONFIRA", cor: "#ff9a3d", ic: "?" }; fv = F ? "Meu veredito: confere o preço direto na página da loja antes de decidir. Se estiver bom, a ficha é boa." : `Meu veredito: confira o preço direto na página da loja antes de decidir. Se o valor estiver bom, ele ${b[0]} e ${b[1]}.`; }
    else if (pct >= 20) { ver = { t: "PODE", cor: "#1fcf6a", ic: "✓" }; fv = `Meu veredito: pode comprar, tá bem abaixo do preço normal. ${fecha}`; }
    else if (pct >= 8) { ver = { t: "VALE VER", cor: "#ffd23f", ic: "!" }; fv = `Meu veredito: vale dar uma olhada. O desconto é pequeno, então compara com outras lojas antes. Se o preço servir pra você, ${F ? "a ficha ajuda" : `ele ${b[0]} e ${b[1]}`}.`; }
    else { ver = { t: "COMPARE", cor: "#ff9a3d", ic: "?" }; fv = `Meu veredito: compara antes de comprar. Não tem desconto que chame atenção, então vale olhar outras opções de ${A.objeto}.`; }
    const rows = [["💰", "Preço hoje", temPreco ? brl(o.preco) : "ver na loja"]]; if (pct) rows.push(["🏷️", "Desconto", `-${pct}%`]); if (loja) rows.push(["🏬", "Loja", loja]); if (cupom) rows.push(["🎟️", "Cupom", cupom]);
    return [
      { q: "narrador", fala: `Será que ${nome} vale a pena? Vamos ver os números.`, tipo: "gancho", titulo: "VALE A PENA?", sub: A.objeto, pose: "choque", pal: "roxo" },
      { q: "narrador", fala: preco, tipo: "preco", titulo: "O PREÇO", pal: "roxo" },
      { q: "narrador", fala: F ? `O que ele entrega? ${F.fala}` : `O que ele entrega? ${maiusc(b[0])}, ${b[1]} e ${b[2]}.`, tipo: "lista", titulo: "O QUE ENTREGA", itens: F ? F.itens : ITENS(b), pal: "azul" },
      { q: "narrador", fala: fv, tipo: "veredito", veredito: ver, linhas: rows.slice(0, 4), pal: ver.t === "PODE" ? "verde" : ver.t === "VALE VER" ? "azul" : "quente" },
      { q: "narrador", fala: `${aviso} ${cta}`, tipo: "cta", pal: "verde" },
    ];
  }
  if (modelo === "versus") {
    const pa = o.preco, pb = B.preco, dif = Math.abs(pa - pb), baratoA = pa <= pb, ba = baratoA ? nome : nomeB;
    return [
      { q: "narrador", fala: `${nome} ou ${nomeB}? Vamos comparar o preço.`, tipo: "gancho", titulo: "QUAL COMPENSA MAIS?", sub: "NO PREÇO", pose: "choque", pal: "escuro" },
      { q: "narrador", fala: `${nome} custa ${falado(pa)}. ${nomeB} custa ${falado(pb)}.`, tipo: "versus", titulo: "O PREÇO", rotulo: "PREÇO", pal: "escuro" },
      { q: "narrador", fala: dif < 0.5 ? "Os dois custam praticamente o mesmo. Então compare a ficha e as avaliações." : `A diferença é de ${falado(dif)}. Pelo preço, ${ba} sai na frente.`, tipo: "versus", titulo: "A DIFERENÇA", rotulo: "DIFERENÇA", pal: "escuro" },
      { q: "narrador", fala: `Quer gastar menos? Vai de ${ba}. Mas compare a ficha e leia as avaliações antes.`, tipo: "regra", titulo: "A REGRA", itens: [{ ic: "💸", t: `Quer gastar menos → ${ba}` }, { ic: "🔎", t: "Compara a ficha técnica" }, { ic: "⭐", t: "Lê as avaliações recentes" }, { ic: "⏳", t: "Preço e estoque mudam rápido" }], pal: "escuro" },
      { q: "narrador", fala: `E você, ${nome} ou ${nomeB}? Conta nos comentários. ${cta}`, tipo: "cta", pal: "verde" },
    ];
  }
  if (modelo === "regras") return [
    { q: "narrador", fala: `Antes de comprar ${A.art} ${A.objeto}, guarda essas regras.`, tipo: "gancho", titulo: `ANTES DE COMPRAR`, sub: A.objeto, pose: "feliz", pal: "azul" },
    { q: "narrador", fala: A.regras.map((r, i) => `${["Primeira", "Segunda", "Terceira", "Quarta"][i]}: ${r.f}.`).join(" "), tipo: "regra", titulo: "A REGRA", itens: A.regras.map(r => ({ ic: r.ic, t: r.t })), pal: "escuro" },
    { q: "narrador", fala: `E o preço de hoje. ${preco}`, tipo: "preco", titulo: "O ACHADO", pal: "roxo" },
    { q: "narrador", fala: `${aviso} ${cta}`, tipo: "cta", pal: "verde" },
  ];
  if (modelo === "pecas") {
    const [p1, p2, p3] = A.pecas, its = A.pecas.map(p => ({ ic: "🔩", t: maiusc(p) }));
    return [
      { q: "narrador", fala: `Sabe como nasce ${A.art} ${A.objeto}? Vou te explicar peça por peça.`, tipo: "gancho", titulo: "COMO NASCE?", sub: A.objeto, pose: "feliz", pal: "azul" },
      { q: "narrador", fala: `Primeiro, você pega ${p1}.`, tipo: "lista", titulo: "PEÇA POR PEÇA", itens: its.slice(0, 1), pal: "azul" },
      { q: "narrador", fala: `Só que isso sozinho não resolve. Precisa também d${/^(o|a|os|as)\s/i.test(p2) ? p2.replace(/^(o|a|os|as)\s/i, m => m.trim().toLowerCase() + " ") : "e " + p2}.`, tipo: "lista", titulo: "PEÇA POR PEÇA", itens: its.slice(0, 2), fixos: 1, pal: "azul" },
      { q: "narrador", fala: `Aí alguém teve a ideia de juntar tudo com ${p3}. ${maiusc(A.uso.replace(/^Você /, ""))}`, tipo: "lista", titulo: "PEÇA POR PEÇA", itens: its, fixos: 2, pal: "azul" },
      { q: "narrador", fala: `Juntando tudo isso, a gente tem o ${nome}${com}.`, tipo: "solucao", titulo: "TUDO JUNTO", pal: "roxo" },
      { q: "narrador", fala: F ? F.fala : `${maiusc(b[0])}, ${b[1]} e ${b[2]}.`, tipo: "lista", titulo: F ? "A FICHA" : "POR QUE É BOM", itens: F ? F.itens : ITENS(b), pal: "verde" },
      { q: "narrador", fala: preco, tipo: "preco", titulo: "O PREÇO", pal: "roxo" },
      { q: "narrador", fala: `${aviso} ${cta}`, tipo: "cta", pal: "verde" },
    ];
  }
  // historinha: o personagem conta o perrengue, a virada e o achado
  return [
    { q: "narrador", fala: ganchoAlt, tipo: "gancho", titulo: A.cartao, pose: "triste", meta: visual(A) === "obj" ? "obj" : A.meta, ilu: A.ilu, pal: "quente" },
    { q: "narrador", fala: A.conflito[0], tipo: "meta", meta: visual(A) || mp(A.meta1 || A.meta), ilu: A.ilu, ok: false, titulo: "O PROBLEMA", pal: "roxo" },
    { q: "narrador", fala: A.conflito[1], tipo: "meta", meta: visual(A) === "obj" ? "obj" : meta2(A, A.conflito[1]), ilu: A.ilu, emo: emo2(A.conflito[1]), ok: false, alt: true, titulo: "O PROBLEMA", pal: "roxo" },
    { q: "narrador", fala: `${A.virada} ${nome}${com}.`, tipo: "solucao", meta: visual(A) || mp(A.meta1 || A.meta), ilu: A.ilu, titulo: "A SOLUÇÃO", pal: "azul" },
    { q: "narrador", fala: A.uso, tipo: "meta", meta: visual(A) || mp(A.meta), ilu: A.ilu, ok: true, titulo: "COMO RESOLVE", pal: "verde" },
    { q: "narrador", fala: F ? F.fala : `${maiusc(b[0])}, ${b[1]} e ${b[2]}.`, tipo: "lista", titulo: F ? "A FICHA" : "POR QUE É BOM", itens: F ? F.itens : ITENS(b), pal: "azul" },
    { q: "narrador", fala: preco, tipo: "preco", titulo: "O PREÇO", pal: "roxo" },
    { q: "narrador", fala: `${aviso} ${cta}`, tipo: "cta", pal: "verde" },
  ];
}

/* nome mais curto para a voz */
const CATEG = /^(controle|teclado|mouse|fone|fones|headset|headphone|caixa|monitor|smartphone|celular|notebook|cabo|carregador|ssd|hd|webcam|microfone|mousepad|gabinete|cooler|fonte|roteador|tablet|smartwatch|relógio|relogio|ventilador|liquidificador|cafeteira|lâmpada|lampada|kit|jogo)$/i;
const CORTA = /^(compat[ií]vel|compat[ií]veis|para|pra|com|sem|c\/|s\/|\+|-|–|\||\/|original|novo|nova|premium|gamer|gaming|wireless|bluetooth|mec[aâ]nico|mec[aâ]nica|rgb|hall|tri[\w-]*|\d+\s?(hz|mah|w|gb|tb|g|cores)|\d+[.,]?\d*(hz|mah|w|gb|tb)|usb|usb-c|type-c|led|fio|1000hz|8000hz|e|de)$/i;
function falaNome(n) {
  let p = nomeCurto(n).split(" ").filter(Boolean);
  if (p.length > 2 && CATEG.test(p[0])) p = p.slice(1);
  const FILL = /^(de|do|da|ouvido|ouvidos|gamer|gaming|mec[aâ]nico|mec[aâ]nica|sem|fio|fios|bluetooth|wireless|rgb|profissional|port[aá]til|externo|interno|inteligente|smart|ultra|super|pro-?)$/i;
  let g = 0; while (p.length > 2 && FILL.test(p[0].replace(/[,.:;]+$/, "")) && g++ < 4) p = p.slice(1);
  if (p.length > 2 && /^(de|do|da)$/i.test(p[0])) p = p.slice(1);
  const cut = p.findIndex((w, i) => i >= 2 && CORTA.test(w.replace(/[,.:;]+$/, "")));
  if (cut > 1) p = p.slice(0, cut);
  p = p.slice(0, 3);
  while (p.length > 1 && /^(sem|com|c\/|s\/|de|do|da|para|pra|e|ou|em|\+|-|\/)$/i.test(p[p.length - 1].replace(/[,.:;]+$/, ""))) p.pop();
  return p.join(" ").replace(/[,.:;\-\/+]+$/, "");
}
function modelosDisponiveis(temB) { const m = { ...MODELOS }; if (!temB) delete m.versus; return m; }

function montar(o, ext = {}) {
  const link = ext.link || "", loja = o.loja || "", amazon = loja === "Amazon", B = ext.b || null;
  const modelo = MODELOS[ext.modelo] && (ext.modelo !== "versus" || (B && B.preco && o.preco)) ? ext.modelo : "historia", v = ext.variante || 0;
  const temPreco = !amazon && o.preco != null && o.preco !== "" && Number(o.preco) > 0;
  const pct = descontoDe(o), ant = temPreco && o.preco_antigo && Number(o.preco_antigo) > Number(o.preco) ? Number(o.preco_antigo) : null;
  const cupom = o.cupom ? String(o.cupom).toUpperCase() : "", nome = nomeCurto(o.nome), esgotada = o.status === "esgotada", A = variar(arquetipo(o), ext.variante, o);
  const lj = !loja ? "" : (loja === "Mercado Livre" ? "no " : "na ") + loja, Lj = maiusc(lj), parc = parcelaFala(o.parcelamento);
  const cp = cupom ? " com cupom" : "";
  let precoFala;
  if (temPreco) {
    const pa = falado(o.preco), pn = ant ? falado(Math.round(ant)) : "";
    const ops = ant ? [`${lj ? Lj + ", o" : "O"} bagulho tava ${pn} e eu paguei ${pa}${cp}.`, `Tava ${pn} e saiu por ${pa}${cp}${lj ? ", " + lj : ""}.`, `${lj ? Lj + " tá" : "Tá"} ${pa}${cp}. O preço normal era ${pn}.`]
      : [`${lj ? Lj + " ele" : "Ele"} tá saindo por ${pa}${cp}.`, `Tá ${pa}${cp}${lj ? " " + lj : ""}.`, `Achei ${lj ? lj + " " : ""}por ${pa}${cp}.`];
    precoFala = ops[v % 3] + (parc ? " " + parc : "");
  } else precoFala = `${lj ? Lj + ". " : ""}Confira o preço de hoje direto na página da loja.${cupom ? " Tem cupom também." : ""}`;
  const nomeB = B ? falaNome(B.nome) : "";
  const linhas = linhasDoModelo(modelo, { A, nome: falaNome(o.nome), nomeB, loja, precoFala, esp: specs(o), v, pct, temPreco, cupom, amazon, o, B }).map(l => ({ ...l, fala: l.fala.replace(/\s+/g, " ").trim() }));
  const pk = montarPacote(o, { link, amazon, temPreco, pct, ant, cupom, nome, esgotada, loja, modelo, A, cenas: agendar(linhas, null), linhas, v });
  if (modelo === "versus") pk.versus = { nome_curto: nomeB, preco: Number(B.preco), loja: B.loja || "", nome: B.nome };
  return pk;
}

/* tempo de cada cena: pelo tamanho da fala, ou (com voz pronta) pela duração real de cada trecho */
function agendar(linhas, duracoes) {
  let t = 0.4;
  return linhas.map((l, i) => {
    const d = duracoes && duracoes[i] != null ? duracoes[i] + GAP + 0.25 : Math.max(2, contar(l.fala) / PALAVRAS_POR_SEG + GAP + 0.25);
    const c = { n: i + 1, ...l, inicio_s: +(i === 0 ? 0 : t).toFixed(2), fim_s: +(t + d).toFixed(2), voz_s: +Math.max(0.6, d - GAP - 0.25).toFixed(2) };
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
    oferta: { id: o.id || null, nome: o.nome || "", nome_curto: nome, loja, preco: temPreco ? Number(o.preco) : null, preco_antigo: ant, desconto_pct: pct || null, cupom: cupom || null, estoque: esgotada ? "esgotada" : "ativa", link: link || null },
    flags: { amazon_sem_foto_preco: amazon, link_manual_ml: loja === "Mercado Livre", sem_foto: !o.imagem || amazon, esgotada, sem_link: !link },
    avisos,
    reels_preco: { duracao_s: 15, roteiro: [
      { de_s: 0, ate_s: 3, fala: temPreco ? `${nome} por ${falado(o.preco)}.` : `Achamos ${nome}${loja ? " na " + loja : ""}.`, tela: temPreco ? brl(o.preco) : "Oferta nova" },
      { de_s: 3, ate_s: 10, fala: `${ant ? `Antes tava ${falado(Math.round(ant))}. ` : ""}${cupom ? "Com cupom. " : ""}${loja ? (loja === "Mercado Livre" ? "No " : "Na ") + loja + "." : ""}`.trim(), tela: pct ? `${pct}% OFF` : loja },
      { de_s: 10, ate_s: 15, fala: "Mais ofertas na PingPromo. Link na bio.", tela: SITE }] },
    historinha: {
      modelo, modelos: MODELOS, variante: x.v, duracao_s: dur, palavras, ritmo_palavras_por_s: PALAVRAS_POR_SEG, formato: "1080x1920 (9:16), 30 fps, MP4 com voz, música e efeitos",
      roteiro_narracao: falaTotal, linhas, cenas,
      audio: {
        voz: { motor: "Piper (pt-BR, grátis, roda no navegador)", nivel: "referência (0 dB; picos até -3 dBFS)", observacao: "Na primeira vez o navegador baixa o modelo de voz (dezenas de MB) e guarda. Depois é rápido." },
        musica: { nivel_relativo_a_voz: "-6 dB (≈50% do volume da voz), -3 dB a mais enquanto alguém fala", estilo: "trilha leve criada no próprio painel (sem direitos autorais, sem arquivo de terceiros)" },
        sfx: { nivel_relativo_a_voz: "-6 dB (≈50%)", lista: cenas.map(c => ({ cena: c.n, efeito: ({ gancho: "pop", meta: "pop suave", solucao: "ding", lista: "check", regra: "check", preco: "caixa registradora", veredito: "ding", versus: "pop", dialogo: "pop suave", cta: "pop final" })[c.tipo] || "pop" })) },
      },
      legendas,
    },
    geracao: { modo: "sob_demanda", fila_max: 1, timeout_s: 240, fallback: "cards_estaticos", armazenamento: "memória do navegador (modelo de voz em cache do navegador); nada vai para servidor ou repositório" },
  };
}


/* depois de editar o roteiro e/ou gerar a voz: refaz o tempo das cenas */
function aplicarLinhas(pack, linhas, duracoes) {
  const h = pack.historinha; h.linhas = linhas; h.cenas = agendar(linhas.map(l => ({ ...l })), duracoes); h.duracao_s = Math.round(duracaoTotal(h.cenas) * 100) / 100;
  h.roteiro_narracao = linhas.map(l => l.fala).join(" "); h.palavras = contar(h.roteiro_narracao); return pack;
}
const desenho = (pack, o, M) => window.PPToon.desenho(pack, o, M);

window.PPHistoria = { registrarTaxonomia, tipoDe, registrarPronuncias, pronunciar, registrarTipos, melhorPar, mesmoTipo, ehGenerico, METAS, montar, desenho, aplicarLinhas, falar, MODELOS, modelosDisponiveis, ASSINATURA, _teste: { nomeCurto, falado, specs, arquetipo } };
})();
