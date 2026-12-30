
const LINKS = {
  wa: "https://whatsapp.com/channel/0029VbESag53mFY4znDrzP41",
  tg: "https://t.me/pingpromobr",
  dc: "https://discord.gg/Ge6CeC6a3X",
  ig: "https://www.instagram.com/pingpromobr/",
  th: "https://www.threads.com/@pingpromobr"
};
function $(id) { return document.getElementById(id); }
["b-wa","r-wa","c-wa"].forEach(i => $(i).href = LINKS.wa);
["r-tg","c-tg"].forEach(i => $(i).href = LINKS.tg);
["r-dc","c-dc"].forEach(i => $(i).href = LINKS.dc);
["r-ig","c-ig"].forEach(i => { if ($(i)) $(i).href = LINKS.ig; });
["r-th","c-th"].forEach(i => { if ($(i)) $(i).href = LINKS.th; });

const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
const reais = n => n == null ? "" : Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
// Amazon: as regras do programa de afiliados so deixam mostrar foto e preco que vem da propria Amazon, entao aqui vai o aviso no lugar
const ehAmazon = o => String(o.loja || "").toLowerCase() === "amazon";
const precoDe = o => o.preco == null && ehAmazon(o) ? "Ver preço na Amazon" : reais(o.preco);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const semAcento = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const seguro = u => /^https?:\/\//i.test(u || "") ? u : "";
const chave = o => String(o.id ?? o.link);
const hrefOferta = o => o._prod ? "/p/" + encodeURIComponent(o._prod) + "/" : "/oferta/" + encodeURIComponent(chave(o));
function ha(d) { const m = Math.round((Date.now() - new Date(d).getTime()) / 60000); if (!d || isNaN(m)) return ""; if (m < 60) return `há ${Math.max(m, 1)} min`; if (m < 1440) return `há ${Math.floor(m / 60)} h`; return `há ${Math.floor(m / 1440)} d`; }
const ehNova = o => o.criado_em && (Date.now() - new Date(o.criado_em).getTime()) < 2 * 3600e3;

/* ---------- lojas ---------- */
const LOJAS = ["Shopee", "AliExpress", "Amazon", "Mercado Livre", "KaBuM"];
const CANON = Object.fromEntries(LOJAS.map(l => [semAcento(l), l]));
// Cores e arquivos de logo. Se existir lojas/<arquivo>.png, o logo aparece; senão, o nome com a cor da loja.
const MARCAS = {
  "shopee": { cor: "#ee4d2d", dom: "shopee.com.br", arq: "shopee" },
  "aliexpress": { cor: "#e62e2e", dom: "aliexpress.com", arq: "aliexpress" },
  "amazon": { cor: "#ff9900", txt: "#052e22", dom: "amazon.com.br", arq: "amazon" },
  "mercado livre": { cor: "#ffe600", txt: "#052e22", dom: "mercadolivre.com.br", arq: "mercadolivre" },
  "kabum": { cor: "#ff6500", dom: "kabum.com.br", arq: "kabum" },
  "terabyte": { cor: "#d3202a", dom: "terabyteshop.com.br", arq: "terabyte" }
};
const marca = n => MARCAS[semAcento(n)] || { cor: "#059669", dom: "", arq: semAcento(n).replace(/[^a-z0-9]/g, "") };
// Logos oficiais que já estão na pasta lojas/ (arquivo e fundo onde ficam legíveis)
const LOGOS = { shopee: ["svg", "#ffffff"], amazon: ["svg", "#ffffff"], kabum: ["svg", "#ffffff"], terabyte: ["png", "#2b2b2b"], mercadolivre: ["png", "#ffffff"], aliexpress: ["png", "#ffffff"] };
const ICONES = { shopee: 1, aliexpress: 1, amazon: 1, mercadolivre: 1, kabum: 1, terabyte: 1 }; // lojas/icone-<arq>.png
const bol = (n, extra = "") => { const m = marca(n); return ICONES[m.arq] ? `<span class="bolinha ic"${extra}><img src="lojas/icone-${m.arq}.png" alt="" loading="lazy"></span>` : `<span class="bolinha" style="--cor:${m.cor};${m.txt ? "color:" + m.txt : ""}"${extra}>${esc(String(n)[0] || "?")}</span>`; };
const temLogo = n => !!LOGOS[marca(n).arq];
const fundoLogo = n => temLogo(n) ? LOGOS[marca(n).arq][1] : "";
const logoLoja = n => { const m = marca(n), l = LOGOS[m.arq]; return l ? `<img src="lojas/${m.arq}.${l[0]}" alt="${esc(n)}">` : `<img src="lojas/${m.arq}.png" alt="${esc(n)}" onerror="this.replaceWith(document.createTextNode(this.alt))">`; };

/* ---------- categorias detalhadas (por palavras do nome) ---------- */
const TAXO = [
  { cat: "Hardware", subs: ["Placas de vídeo", "Processadores", "Memória RAM", "SSD e HD", "Placas-mãe", "Fontes", "Coolers e ventoinhas", "Gabinetes"] },
  { cat: "Periféricos", subs: ["Mouses", "Teclados", "Headsets", "Monitores", "Mousepads", "Webcams e microfones", "Captura e streaming", "Acessórios de mesa"] },
  { cat: "Games", subs: ["Consoles", "Controles e acessórios", "Cadeiras e mesas", "Jogos"] },
  { cat: "Celulares e acessórios", subs: ["Smartphones", "Carregadores e power banks", "Capas e películas", "Smartwatches"] },
  { cat: "TV e áudio", subs: ["TVs", "Caixas de som", "Fones de ouvido", "Projetores", "Streaming e assistentes"] },
  { cat: "Redes e informática", subs: ["Roteadores e redes", "Impressoras", "Notebooks", "Tablets e acessórios", "Adaptadores e armazenamento"] },
  { cat: "Casa e eletrodomésticos", subs: ["Climatização", "Eletrodomésticos", "Cozinha", "Utilidades domésticas", "Cama, mesa e banho", "Decoração", "Ferramentas", "Elétrica e segurança", "Iluminação e casa inteligente", "Jardim, piscina e camping", "Móveis"] },
  { cat: "Moda e acessórios", subs: ["Roupas", "Calçados", "Cuecas, calcinhas e meias", "Bolsas, mochilas e malas", "Relógios", "Óculos", "Joias e bijuterias", "Bonés e acessórios"] },
  { cat: "Saúde, beleza e fitness", subs: ["Perfumes", "Skincare e maquiagem", "Cabelos", "Higiene pessoal", "Barbear e depilação", "Suplementos", "Fitness e esportes"] },
  { cat: "Mercado", subs: ["Alimentos", "Bebidas", "Limpeza", "Pet"] },
  { cat: "Brinquedos, bebês e geek", subs: ["Brinquedos", "LEGO e blocos", "Colecionáveis e cards", "Bebês"] },
  { cat: "Automotivo", subs: ["Carro", "Moto e bike"] },
  { cat: "Livros e papelaria", subs: [] },
  { cat: "Outros", subs: [] }
];
const REGRAS = [
  [/^(?!.*(ventilador|argb|\bfan\b)).*(\blego\b|blocos de montar)/, "Brinquedos, bebês e geek", "LEGO e blocos"],
  [/automotiv|lavar (carro|moto)|pretinho|cera (automotiva|carnauba)|\bpneus?\b|calibrador/, "Automotivo", "Carro"],
  [/^lava.?loucas|lava.?loucas \d+ servicos|maquina de lavar loucas/, "Casa e eletrodomésticos", "Eletrodomésticos"],
  [/sabao (liquido|em po)|tira.?manchas|lava.?roupas|amaciante|desinfetante|detergente|limpador (multiuso|perfumado|sanitario|para limpeza|\d)|limpa.?telas|papel (toalha|higienico)|guardanapo/, "Mercado", "Limpeza"],
  [/processador de alimentos|chaleira|torradeira|espremedor|\bmixer\b/, "Casa e eletrodomésticos", "Cozinha"],
  [/papa bolinhas|tira pelos de roupa|porta capsulas|suporte (de )?escova|dispenser|garrafa (de agua )?termica|\bcopo termico/, "Casa e eletrodomésticos", "Utilidades domésticas"],
  [/adega|filtro de agua|purificador de agua/, "Casa e eletrodomésticos", "Eletrodomésticos"],
  [/escova (alisadora|secadora|rotativa)|secador de cabelo|chapinha|prancha (alisadora|de cabelo)|modelador de cachos/, "Saúde, beleza e fitness", "Cabelos"],
  [/escova (de dente|dental|eletrica oral)|oral-?b|creme dental|fio dental|enxaguante/, "Saúde, beleza e fitness", "Higiene pessoal"],
  [/smart ?band|smart ?watch|relogio .*(chamadas|bluetooth|inteligente)|apple watch|garmin|forerunner|galaxy watch/, "Celulares e acessórios", "Smartwatches"],
  [/rato (de jogos|gamer|sem fio)/, "Periféricos", "Mouses"],
  [/alloy origins|combo gamer/, "Periféricos", "Teclados"],
  [/gamesir|game ?controller|gaming controller|pro controller|hyperx clutch/, "Games", "Controles e acessórios"],
  [/auriculares/, "TV e áudio", "Fones de ouvido"],
  [/suporte .*(\btv\b|televis|polegadas)|^tilt-?\d/, "TV e áudio", "TVs"],
  [/roku (streaming|express|stick)|streaming stick/, "TV e áudio", "Streaming e assistentes"],
  [/carro eletrico .*(infantil|controle)|mini moto|\b(6|12) ?v\b.*(infantil|menin)|carrinho(?! de (bebe|compras)| moises)|controle remoto .*(carro|picape|brinquedo)|brinquedo/, "Brinquedos, bebês e geek", "Brinquedos"],
  [/bebe conforto|travel system|carrinho de bebe|moises|baba eletronica|fralda|mamadeira|chupeta|\bbaby\b.*(lenco|bepantol)/, "Brinquedos, bebês e geek", "Bebês"],
  [/cadeira|\bmesa (com|gamer|digital|escritorio)|escrivaninha/, "Games", "Cadeiras e mesas"],
  [/\bsofa\b|poltrona|estante|guarda-?roupa/, "Casa e eletrodomésticos", "Móveis"],
  [/volante|controlador|gamepad|driving force|cambio .*(logitech|thrustmaster)/, "Games", "Controles e acessórios"],
  [/\bcase (hd|ssd)|gaveta|enclosure|hd externo|gabinete externo|ssd (caso|case)\b/, "Redes e informática", "Adaptadores e armazenamento"],
  [/placa de captura|capturadora|captura de video/, "Periféricos", "Captura e streaming"],
  [/power ?bank|carregador|\bgan\b|cabo (usb|tipo|type)|carregamento rapido/, "Celulares e acessórios", "Carregadores e power banks"],
  [/^(?!.*(edredom|cafe)).*(pelicula|capa (para|de|protetora)|\bcase (para|de)\b)/, "Celulares e acessórios", "Capas e películas"],
  [/organizador de cabo|clipe de cabo|gerenciador de cabo|suporte (de )?(mesa|monitor|headset|notebook)|articulado/, "Periféricos", "Acessórios de mesa"],
  [/impressora|tanque de tinta|toner|cartucho/, "Redes e informática", "Impressoras"],
  [/adaptador|hub usb|pendrive|cartao de memoria|micro ?sd|leitor de cartao|cabo hdmi|transmissor/, "Redes e informática", "Adaptadores e armazenamento"],
  [/headset|headphone|fone gamer/, "Periféricos", "Headsets"],
  [/fone|earbud|\btws\b|true wireless|flowbuds|ouvido|airdots|\bbuds\b|freebuds|soundcore (p|r|a|v)\d|soundcore (liberty|space|life|sport|aerofit)/, "TV e áudio", "Fones de ouvido"],
  [/smart ?watch|relogio inteligente|amazfit|mi band|smart band|\bbip\b/, "Celulares e acessórios", "Smartwatches"],
  [/^(?!.*(console|controle|controller|dualsense|headset|base|dock|capa|suporte|cabo|carregador|edicao digital|\d+ ?(gb|tb)\b)).* - (playstation|ps[45]|xbox|nintendo switch)( ?[45]| series [xs]| ?2)?$/, "Games", "Jogos"],
  [/(controle|dualsense|dock|capa|cooler|\bfan\b|cooling|kit|chave|joystick|suporte|carregamento).*(ps[345]\b|playstation|xbox|switch)|(ps[345]\b|playstation|xbox|switch).*(controle|dualsense|dock|capa|cooler|\bfan\b|cooling|chave|joystick|carregamento)/, "Games", "Controles e acessórios"],
  [/nintendo switch|playstation ?5|\bconsole\b|xbox series/, "Games", "Consoles"],
  [/\bps[345]\b|playstation|xbox|nintendo|joystick|controle (sem fio|gamer)/, "Games", "Controles e acessórios"],
  [/\bjogo\b(?!.*\b(cama|lencol|panelas?|talheres|copos|tacas|pratos|facas|xicaras|toalhas?|chaves|ferramentas|soquetes|brocas|jantar|americano|banho)\b)/, "Games", "Jogos"],
  [/^(?!.*(memoria|\bram\b|\bssd\b|suporte|limpeza|mochila|capa|bolsa)).*(notebook|laptop|chromebook)/, "Redes e informática", "Notebooks"],
  [/tablet|\bipad\b|apple pencil|caneta (stylus|touch|para (ipad|tablet|apple))/, "Redes e informática", "Tablets e acessórios"],
  [/\b(iphone|redmi|poco|galaxy ?[sazm]\d*|moto(rola)? ?(g|e|edge)\b|smartphone|xiaomi (note|\d)|realme (c|gt|note|\d)\w*)\b/, "Celulares e acessórios", "Smartphones"],
  [/placa de video|\brtx ?\d|\bgtx ?\d|radeon|geforce|\brx ?\d{3,4}\b/, "Hardware", "Placas de vídeo"],
  [/placa[- ]?mae|motherboard|\b(a520|b450|b550|b650|b850|h610|h510|h81|z790|x570)\b/, "Hardware", "Placas-mãe"],
  [/dissipador|air cooler/, "Hardware", "Coolers e ventoinhas"],
  [/processador|ryzen|core i[3579]|intel (core )?ultra|athlon|xeon/, "Hardware", "Processadores"],
  [/memoria (pc|ram|ddr)|\bddr[345]\b|memoria .*(kingston|corsair|fury|husky)/, "Hardware", "Memória RAM"],
  [/\bssd\b|nvme|\bhdd\b|\bwd (red|blue|purple|black|green)\b|\bhd (externo|interno|sata)|disco rigido|\bhd \d+ ?(gb|tb)/, "Hardware", "SSD e HD"],
  [/\bfonte\b|80 plus/, "Hardware", "Fontes"],
  [/^(?!.*(gabinete|argb|cpu|pc gamer)).*ventilador/, "Casa e eletrodomésticos", "Climatização"],
  [/caixa termica|bolsa termica/, "Casa e eletrodomésticos", "Jardim, piscina e camping"],
  [/water ?cooler|\bcooler\b|ventoinha|\bfans?\b|pasta termica/, "Hardware", "Coolers e ventoinhas"],
  [/gabinete/, "Hardware", "Gabinetes"],
  [/lumin[aá]ria|barra .*led|lampada|led rgb|fita de led|zigbee|tomada inteligente|camera de seguranca|camera (wi-?fi|ip)\b/, "Casa e eletrodomésticos", "Iluminação e casa inteligente"],
  [/mouse ?pad|mousepad/, "Periféricos", "Mousepads"],
  [/^(?!.*(limpeza|pano de)).*teclado/, "Periféricos", "Teclados"],
  [/\bmouse\b/, "Periféricos", "Mouses"],
  [/monitor/, "Periféricos", "Monitores"],
  [/webcam|microfone/, "Periféricos", "Webcams e microfones"],
  [/projetor/, "TV e áudio", "Projetores"],
  [/fire tv|kindle|\becho\b|alexa|chromecast|tv ?box/, "TV e áudio", "Streaming e assistentes"],
  [/smart tv|televisao|\btv\b.*(4k|qled|uhd|\d{2}["' ]|polegadas)/, "TV e áudio", "TVs"],
  [/caixa (de )?som|soundbar|speaker/, "TV e áudio", "Caixas de som"],
  [/roteador|repetidor|\bmesh\b|tp-?link|access point/, "Redes e informática", "Roteadores e redes"],
  [/ar condicionado|climatizador|aquecedor/, "Casa e eletrodomésticos", "Climatização"],
  [/geladeira|fogao|microondas|lavadora|lava e seca|bebedouro|maquina de lavar|aspirador|secadora|freezer/, "Casa e eletrodomésticos", "Eletrodomésticos"],
  [/panela|frigideira|fritadeira|air ?fryer|cafeteira|liquidificador|batedeira|sanduicheira/, "Casa e eletrodomésticos", "Cozinha"],
  [/furadeira|parafusadeira|makita|ferramenta|serra |chave de fenda|torx/, "Casa e eletrodomésticos", "Ferramentas"],
  [/colonia|hinode|eau de|\bedp\b|\bedt\b|parfum|\bperfume\b|shakira|body splash|kaiak|\bzaad\b|boticario|lattafa|kit presente/, "Saúde, beleza e fitness", "Perfumes"],
  [/barbear|barbeador|depilar|depilacao|gillette|aparador|oneblade|maquina de (corte|acabamento)|lamina(s)? de/, "Saúde, beleza e fitness", "Barbear e depilação"],
  [/shampoo|condicionador|leave-?in|capilar|cabelo|mascara (de tratamento|wella|capilar)|\btruss\b|\bwella\b|elseve|pantene|\bjuba\b|\bamend\b|siage|bond intense/, "Saúde, beleza e fitness", "Cabelos"],
  [/protetor solar|serum|facial|hidratante|locao|base liquida|maquiagem|batom|protetor labial|rimel|creme (intensivo|noturno|retexturizador)|effaclar|medicube|principia|sallve|bioderma|eucerin|la roche|isdin|skin aqua|biore|glycolic|eudora|darrow/, "Saúde, beleza e fitness", "Skincare e maquiagem"],
  [/sabonete|desodorante|antitranspirante|adidas .*invisible|absorvente|cotonete|lenco umedecido|gel higienizante|alcool gel|papel higienico/, "Saúde, beleza e fitness", "Higiene pessoal"],
  [/creatina|whey|proteina|barra proteica|doctor bar|pasta de amendoim|suplemento|bcaa|colageno|pre.?treino|energy gel|melatonina|vitamina|softgel|cafeina|\d+ capsulas (veganas|vegetais|softgel)/, "Saúde, beleza e fitness", "Suplementos"],
  [/esteira|bicicleta ergometrica|halter|academia|chuteira|munhequeira|porta medalhas|corrida|ciclismo|\bskate|patins|massageador|balanca corporal|bioimpedancia|bola de|abdominal/, "Saúde, beleza e fitness", "Fitness e esportes"],
  // moda
  [/tenis|chinelo|sandalia|\bslide\b|\bbota\b|sapato|sapatenis|rasteira|tamanco|palmilha/, "Moda e acessórios", "Calçados"],
  [/cueca|calcinha|sutia|\bmeias?\b|pijama|baby doll|samba cancao|soquete|jockstrap/, "Moda e acessórios", "Cuecas, calcinhas e meias"],
  [/mochila|bolsa|\bmala\b|malas? de|pochete|carteira|lancheira|shoulder bag|necessaire/, "Moda e acessórios", "Bolsas, mochilas e malas"],
  [/relogio|invicta|technos|\bcasio\b|\borient\b|g-?shock|\bwatch\b/, "Moda e acessórios", "Relógios"],
  [/oculos/, "Moda e acessórios", "Óculos"],
  [/colar|pulseira(?!s? (de silicone|esportivas?|para))|bracelete|\banel\b|brinco|pandora|prata de lei|corrente/, "Moda e acessórios", "Joias e bijuterias"],
  [/\bbone\b|guarda.?chuva|\bcinto\b/, "Moda e acessórios", "Bonés e acessórios"],
  [/camiseta|camisa|blusa|regata|\bcalca\b|bermuda|\bshorts?\b|vestido|\bsaia\b|jaqueta|casaco|moletom|legging|conjunto (feminino|masculino)|\btop (esportivo|basic|fitness|feminino|cropped|academia)|sunga|saida de praia|t-?shirt|\bpolo\b|segunda pele/, "Moda e acessórios", "Roupas"],
  // casa
  [/\bmanta\b|colcha|lencol|edredom|jogo de (cama|banho)|travesseiro|toalha|cobertor|fronha/, "Casa e eletrodomésticos", "Cama, mesa e banho"],
  [/piscina|\bboia\b|guarda.?sol|ombrelone|gazebo|\btenda\b|camping|ducha|banheira|mangueira|churrasqueira|jardim/, "Casa e eletrodomésticos", "Jardim, piscina e camping"],
  [/fechadura|porteiro|interfone|campainha|tomada|interruptor|cabo flexivel|fio unipolar|disjuntor|extensao eletrica|filtro de linha/, "Casa e eletrodomésticos", "Elétrica e segurança"],
  [/esmerilhadeira|lixadeira|\bescada\b|alicate|trena/, "Casa e eletrodomésticos", "Ferramentas"],
  [/split|\bbtu\b/, "Casa e eletrodomésticos", "Climatização"],
  [/espelho|quadro|tapete|cortina|banner|decoracao/, "Casa e eletrodomésticos", "Decoração"],
  [/tabua|utensilio|escorredor|balanca (digital )?(de )?cozinha|\bbowls?\b|tigela|tijela|cesto|mandolin|fatiar|\bpotes?\b|garrafa termica|\bcopo|\btacas?\b|coqueteleira|caipirinha|talher|porta escova|capsulas?( de cafe)? (reutilizave|recarregave)|filtros? de cafe recarregave/, "Casa e eletrodomésticos", "Utilidades domésticas"],
  // mercado
  [/whisky|\bgin\b|vodka|\bvinho|cerveja|energetico|licor|cachaca|\brum\b/, "Mercado", "Bebidas"],
  [/ketchup|mostarda|maionese|geleia|alfajor|chiclete|trident|wafer|ovomaltine|creme crocante|biscoito|chocolate|bombom|\bcafe\b|achocolatado|azeite|arroz|feijao|macarrao|dolce gusto|nescafe|panettone/, "Mercado", "Alimentos"],
  [/coleira|antipulga|areia (sanitaria|biodegradavel|higienica)|cama pet|\bracao\b|\bpet\b|petisco|arranhador|\bkadi\b/, "Mercado", "Pet"],
  [/limpador(?! de tela)|saponaceo|agua sanitaria|tira limo|\bfinish\b|para lava.?loucas|odorizante|odores|sanitario|\bpato\b|\bcif\b|\bveja\b|limppano|lixo|comfort|brilhante|esponja|escova de limpeza|vassoura|\bbalde\b|repelente|inseticida/, "Mercado", "Limpeza"],
  // outros grupos
  [/funko|boneco|boneca|miniatura|pokemon|\btcg\b|estatua|fantasia|colecionavel|action figure/, "Brinquedos, bebês e geek", "Colecionáveis e cards"],
  [/rack .*carro|para.?brisa|painel (do|de) carro|limpeza (interna )?de painel|restaurax|\bcarros?\b/, "Automotivo", "Carro"],
  [/\bmoto\b|capacete|bicicleta|patinete|scooter/, "Automotivo", "Moto e bike"],
  [/\blivro|capa mole|\bebook|caderno|agenda|papelaria|caneta|papel sulfite/, "Livros e papelaria", ""]
];
const DE_PARA = { "Moda": "Moda e acessórios", "Geek": "Brinquedos, bebês e geek", "Hardware": "Hardware", "Periféricos": "Periféricos", "Games e espaço gamer": "Games", "Celular e acessórios": "Celulares e acessórios", "TV e áudio": "TV e áudio", "Eletrodomésticos": "Casa e eletrodomésticos", "Computadores": "Redes e informática", "Casa inteligente e redes": "Redes e informática" };
// palavras que o robo aprendeu sozinho (p/vocab.json, gerado toda hora pelo catalogo/aprender.js)
const STOP_VOCAB = new Set("para com sem kit unidade unidades original premium novo nova preto preta branco branca azul rosa cinza verde vermelho prata dourado masculino feminino unissex adulto infantil tamanho cores sortido sortidas grande pequeno medio mini super extra ultra plus max pro pack combo pecas conjunto completo inox lava seca steam power portatil eletrico eletrica digital profissional universal compativel".split(" "));
function palavrasVocab(nome) { return semAcento(nome).split(/[^a-z0-9]+/).filter(p => p.length >= 4 && !/\d/.test(p) && !STOP_VOCAB.has(p)); }
function usarVocab(o, soCat) {
  // soCat: a loja ja disse a categoria; o vocabulario so escolhe a subcategoria dentro dela
  if (!VOCAB) return false;
  const pontos = {};
  for (const p of new Set(palavrasVocab(o.nome))) { const v = VOCAB[p]; if (v && (!soCat || v[0] === soCat)) { const k = v[0] + "|" + v[1]; pontos[k] = (pontos[k] || 0) + v[2] * Math.min(1, v[3] / 5); } }
  const ord = Object.entries(pontos).sort((x, y) => y[1] - x[1]);
  if (!ord.length || ord[0][1] < (soCat ? 0.8 : 1.5) || (ord[1] && ord[0][1] < ord[1][1] * 1.5)) return false;
  [o._cat, o._sub] = ord[0][0].split("|"); o._aprendido = true; return true;
}
function classificar(o) {
  const n = semAcento(o.nome), cabeca = n.split(/\s+/).slice(0, 6).join(" ");
  for (const txt of [cabeca, n]) for (const [re, cat, sub] of REGRAS) if (re.test(txt)) { o._cat = cat; o._sub = sub; o._regra = true; return; }
  const daLoja = DE_PARA[o.categoria];
  if (usarVocab(o, daLoja)) return;
  o._cat = daLoja || "Outros"; o._sub = "";
}

/* ---------- estado ---------- */
let VOCAB = null;
const VOCAB_P = fetch("p/vocab.json").then(r => r.ok ? r.json() : null).then(v => { VOCAB = v; }).catch(() => {});
let precoMin = null, precoMax = null, descMin = 0, soHoje = false, CFG = {}, MODO = null;
let ofertas = [], q = "", lojaAtiva = "", catAtiva = "", subAtiva = "", ordem = "recentes", soCupom = false, soSalvos = false, cupomFiltro = "", pagina = 1, paginaC = 1, vista = "grade", lojaCup = "", rotaAtual = "ofertas", yLista = 0;
let salvos = new Set(), alertas = [], avisados = new Set();
// catálogo: a mesma tela de lista e filtros, com todos os produtos que já passaram pelo site (de todas as lojas)
let fonte = "ofertas", CATALOGO = null, marcaAtiva = "", soAtiva = false, soVarias = false;
const listaAtual = () => fonte === "catalogo" ? (CATALOGO || []) : ofertas;
// marca = a que aparece primeiro no nome; fabricante do chip (AMD, Intel, NVIDIA) so se nao tiver outra (placa Gigabyte com "NVIDIA GeForce" e Gigabyte)
const CHIPS = new Set(["AMD", "Intel", "NVIDIA"]);
function marcaDe(nome) {
  const ns = semAcento(nome); let melhor = "", pos = Infinity, chip = "", posC = Infinity;
  marcaDe.re ||= MARCAS_PROD.map(m => [m, new RegExp("(^|[^a-z0-9])" + semAcento(m).replace(/[-]/g, "[- ]?") + "([^a-z0-9]|$)")]);
  for (const [m, re] of marcaDe.re) { const r = re.exec(ns); if (!r) continue;
    if (CHIPS.has(m)) { if (r.index < posC) { posC = r.index; chip = m; } } else if (r.index < pos) { pos = r.index; melhor = m; } }
  return melhor || chip;
}
function carregarCatalogo() {
  if (CATALOGO) return Promise.resolve(CATALOGO);
  return Promise.all([catBusca(), VOCAB_P]).then(([l]) => {
    CATALOGO = l.map(p => {
      const o = { id: "p:" + p.s, _prod: p.s, nome: p.n, imagem: p.i, categoria: p.c, preco: p.p, preco_antigo: p.pa, desconto: p.d || 0,
        loja: p.l[0], _lojas: p.l, _ativa: p.a, cupom: p.cp || null, criado_em: p.t, link: location.origin + "/p/" + p.s + "/", _rep: true, _lojaRep: true };
      o.loja = CANON[semAcento(o.loja)] || o.loja; o._lojas = o._lojas.map(l => CANON[semAcento(l)] || l);
      classificar(o); o._marca = marcaDe(o.nome); return o;
    });
    return CATALOGO;
  });
}
const ler_ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || d); } catch (_) { return JSON.parse(d); } };
const gravar_ls = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
salvos = new Set(ler_ls("pp_salvos", "[]")); alertas = ler_ls("pp_alertas", "[]"); avisados = new Set(ler_ls("pp_avisados", "[]"));
const tamanho = () => { // linhas completas: 16 por pagina arredondado pro numero de colunas da grade
  if (innerWidth <= 1060) return 12;
  const g = document.getElementById("grade"), c = g ? getComputedStyle(g).gridTemplateColumns.split(" ").length : 4;
  return c > 1 ? c * Math.ceil(16 / c) : 16;
};

/* ---------- utilidades de interação ---------- */
let tt;
function aviso(t) { const el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 2300); }
function confete(x, y) {
  if (reduz) return;
  const c = $("confete"), g = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
  const cores = ["#34d399", "#ffffff", "#ff4d5e", "#6ee7b7", "#ffd400"];
  const ps = Array.from({ length: 80 }, () => ({ x, y, vx: (Math.random() - .5) * 11, vy: -Math.random() * 11 - 3, r: Math.random() * 5 + 3, c: cores[Math.random() * cores.length | 0], a: Math.random() * 6, va: (Math.random() - .5) * .4 }));
  let f = 0;
  (function an() {
    g.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => { p.vy += .36; p.x += p.vx; p.y += p.vy; p.a += p.va; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); });
    if (++f < 95) requestAnimationFrame(an); else g.clearRect(0, 0, c.width, c.height);
  })();
}
function copiarTexto(texto, msg, el) {
  const r = el ? el.getBoundingClientRect() : null, x = r ? r.left + r.width / 2 : innerWidth / 2, y = r ? r.top + r.height / 2 : innerHeight / 2;
  const pronto = () => { aviso(msg); if (el && el.dataset.cupom) confete(x, y); };
  const velho = () => { const t = document.createElement("textarea"); t.value = texto; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); pronto(); } catch (_) {} t.remove(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(pronto, velho); else velho();
}
function contar(el, para, suf = "") {
  if (reduz || el.dataset.v == para) { el.textContent = para + suf; el.dataset.v = para; return; }
  el.dataset.v = para; const ini = performance.now();
  (function f(t) { const k = Math.min(1, (t - ini) / 1000); el.textContent = Math.round(para * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(f); })(ini);
}
document.addEventListener("pointerdown", e => {
  const b = e.target.closest(".cta,.btn-b,.b-cop,.rede.forte,.bt-loja,.det-cupom button"); if (!b || reduz) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement("span");
  s.className = "onda"; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  b.appendChild(s); setTimeout(() => s.remove(), 650);
});
document.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || reduz) return;
  const c = e.target.closest(".card"); if (!c) return;
  const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
  c.style.setProperty("--ry", (px * 7).toFixed(2) + "deg"); c.style.setProperty("--rx", (-py * 7).toFixed(2) + "deg");
});
document.addEventListener("pointerout", e => { const c = e.target.closest && e.target.closest(".card"); if (c && !c.contains(e.relatedTarget)) { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); } });
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("on"); io.unobserve(x.target); } }), { threshold: .12 }) : null;
const observar = () => $$(".rev:not(.on)").forEach(el => io ? io.observe(el) : el.classList.add("on"));
function medirTopo() { document.documentElement.style.setProperty("--hdr", $("topo").offsetHeight + "px"); }
addEventListener("scroll", () => {
  const h = document.documentElement, y = scrollY;
  $("progresso").style.width = (y / Math.max(1, h.scrollHeight - innerHeight) * 100) + "%";
  $("topo").classList.toggle("peq", y > 40); medirTopo();
  $("subir").classList.toggle("on", y > 700);
}, { passive: true });
addEventListener("resize", medirTopo);
$("subir").onclick = () => scrollTo({ top: 0, behavior: reduz ? "auto" : "smooth" });

/* ---------- dados ---------- */
const BANCO = "https://mjsncncovhlydlzbyqby.supabase.co/rest/v1/vitrine?select=*&order=atualizado_em.desc";
const CHAVE_PUBLICA = "sb_publishable_x5YAeluiJloJYx_lDR9DJQ_-Kqx15EV";
const CURTO = "https://pingpromobr.com.br/o/";
function paraISO(t) { if (t == null) return null; const n = Number(t); if (!isNaN(n)) return new Date(n > 1e12 ? n : n * 1000).toISOString(); const d = new Date(t); return isNaN(d) ? null : d.toISOString(); }
/* ---------- página fixa de produto (/p/<slug>/): a mesma tela da oferta, com todas as lojas ---------- */
const PRODUTO = window.PRODUTO || null;
const idProduto = () => PRODUTO && PRODUTO.principal;
function juntarProduto() {
  if (!PRODUTO) return;
  const grupo = PRODUTO.ofertas.map(po => {
    let o = ofertas.find(x => chave(x) === po.id);
    if (!o) {
      o = { ...po, link: po.slug ? CURTO + po.slug : po.link };
      o.loja = CANON[semAcento(o.loja)] || o.loja; classificar(o);
      o._rep = o._lojaRep = false; // não aparece nas listas da página inicial
      ofertas.push(o);
    }
    o._velha = !po.ativa; o._visto = po.visto;
    return o;
  });
  grupo.forEach(o => { o._grupo = grupo.length > 1 ? grupo : null; });
}
async function ler() {
  let lista;
  await VOCAB_P;
  try {
    // todas as ofertas ativas (o banco entrega de 1000 em 1000)
    lista = [];
    for (let de = 0; de < 10000; de += 1000) {
      const r = await fetch(BANCO + `&limit=1000&offset=${de}`, { headers: { apikey: CHAVE_PUBLICA }, cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      const parte = await r.json();
      lista.push(...parte);
      if (parte.length < 1000) break;
    }
    lista = lista.map(o => ({ ...o, link: o.slug ? CURTO + o.slug : o.link }));
  } catch (_) {
    const r = await fetch("./vitrine.json?t=" + Date.now(), { cache: "no-store" });
    lista = await r.json();
  }
  return agrupar(lista.map(o => {
    o.loja = CANON[semAcento(o.loja)] || o.loja; o.criado_em = o.criado_em || paraISO(o.timestamp);
    // oferta que voltou a sair nos canais: conta como nova (senao fica no fim da lista com a data do 1o post)
    if (o.atualizado_em && new Date(o.atualizado_em) > new Date(o.criado_em)) { o._primeiro = o.criado_em; o.criado_em = o.atualizado_em; }
    classificar(o); return o;
  }));
}
/* ---------- mesmo produto: junta anúncios repetidos e o mesmo item em lojas diferentes ---------- */
const RUIDO = new Set("novo nova novos original originais oficial promocao promo oferta lacrado lacrada envio imediato pronta entrega frete gratis gratuito com sem de da do das dos para pra e em a o as os kit unidade unidades un brasil br".split(" "));
function tokensProd(nome) { return semAcento(nome).replace(/(\d)[,.](\d)/g, "$1$2").replace(/[^a-z0-9]+/g, " ").split(" ").filter(w => w && !RUIDO.has(w) && !/^\d{1,3}$/.test(w) && (w.length > 1)); }
const UNID = /^\d+(gb|tb|mb|mhz|ghz|hz|w|mah|mm|cm|m|v|a|pol|k|p|fps|ms|l|ml|kg|g)$/, GEN = /^(g?ddr\d|usb\d+|pc\d|wifi\d+e?|bt\d|\dg|lpddr\d+x?|gen\d|x\d|\d+bits?|\d+a\d+a|[abhxz]\d{3}[me]?|rtx\d+|gtx\d+|rx\d+|i\d|\d+x\d+|\d+p\d*|pcie\d)$/;
const modelos = o => [...o._spec].filter(w => w.length >= 5 && /\d.*[a-z]|[a-z].*\d.*\d/.test(w) && !UNID.test(w) && !GEN.test(w));
const caps = o => [...o._spec].filter(w => /^\d+(gb|tb)$/.test(w)).sort().join(",");
function mesmoProduto(a, b) {
  // mesmo código de modelo (ex.: 24ms500 e 24ms500-b) e mesma capacidade: é o mesmo produto, mesmo com títulos bem diferentes
  const ma = modelos(a), mb = modelos(b);
  if (ma.length && mb.length && caps(a) === caps(b) && ma.some(x => mb.some(y => x === y || (x.length >= 6 && y.startsWith(x)) || (y.length >= 6 && x.startsWith(y))))) {
    let c = 0; a._tok.forEach(t => { if (b._tok.has(t)) c++; }); if (c / Math.min(a._tok.size, b._tok.size) >= 0.3) return true;
  }
  const ea = a._spec, eb = b._spec;
  if (ea.size !== eb.size || [...ea].some(t => !eb.has(t))) return false; // modelo, capacidade, frequência... tudo igual
  let comum = 0; a._tok.forEach(t => { if (b._tok.has(t)) comum++; });
  const jac = comum / (a._tok.size + b._tok.size - comum || 1);
  return ea.size ? jac >= 0.6 : jac >= 0.85;
}
function agrupar(lista) {
  lista.forEach(o => { const t = tokensProd(o.nome || ""); o._tok = new Set(t); o._spec = new Set(t.filter(w => /[a-z]/.test(w) && /\d/.test(w))); });
  const pai = lista.map((_, i) => i), acha = i => pai[i] === i ? i : (pai[i] = acha(pai[i]));
  for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) if (acha(i) !== acha(j) && mesmoProduto(lista[i], lista[j])) pai[acha(j)] = acha(i);
  const grupos = {}; lista.forEach((o, i) => (grupos[acha(i)] ||= []).push(o));
  const melhor = (a, b) => (a.preco == null) - (b.preco == null) || (a.preco ?? 0) - (b.preco ?? 0) || (b.nota || 0) - (a.nota || 0) || (b.vendas || 0) - (a.vendas || 0) || new Date(b.criado_em) - new Date(a.criado_em); // mesmo preço: melhor avaliado e mais vendido primeiro
  Object.values(grupos).forEach(g => {
    g.sort(melhor);
    const porLoja = {}; g.forEach(o => { o._lojaRep = !porLoja[o.loja]; porLoja[o.loja] ||= o; o._rep = false; });
    g[0]._rep = true;
    const lojas = Object.values(porLoja).sort(melhor);
    g.forEach(o => { o._grupo = lojas; });
  });
  return lista;
}
const contagens = k => { const c = {}; ofertas.filter(o => o._lojaRep).forEach(o => { if (o[k]) c[o[k]] = (c[o[k]] || 0) + 1; }); return c; };
function cupons() {
  const m = new Map();
  ofertas.forEach(o => { if (!o.cupom) return; const k = o.loja + "|" + o.cupom; if (!m.has(k)) m.set(k, { loja: o.loja, codigo: o.cupom, itens: [] }); m.get(k).itens.push(o); });
  return [...m.values()].map(c => ({ ...c, max: Math.max(...c.itens.map(i => i.desconto || 0)) })).sort((a, b) => b.itens.length - a.itens.length || b.max - a.max);
}
function arvore(lista = ofertas) {
  return TAXO.map(t => {
    const itens = lista.filter(o => o._cat === t.cat), subs = {};
    itens.forEach(o => { if (o._sub) subs[o._sub] = (subs[o._sub] || 0) + 1; });
    return { cat: t.cat, total: itens.length, subs: t.subs.filter(s => subs[s]).map(s => [s, subs[s]]) };
  }).filter(t => t.total);
}

/* ---------- topo: ticker, lojas, departamentos ---------- */
function montarTicker() {
  const itens = ofertas.slice(0, 10).map(o => `<a href="${hrefOferta(o)}"><span class="vivo"></span><b>${esc(o.loja)}</b> ${esc(o.nome.slice(0, 46))}${o.nome.length > 46 ? "…" : ""} <b>${precoDe(o)}</b></a>`).join("");
  $("trilho").innerHTML = itens + itens;
}
function lojasLista() { const c = contagens("loja"), oc = (CFG.lojasOcultas || []).map(semAcento); const extras = Object.keys(c).filter(l => !LOJAS.includes(l)); return [...LOJAS, ...extras].map(l => [l, c[l] || 0]).filter(([l, n]) => n > 0 && !oc.includes(semAcento(l))); }
function montarLojasMenu() {
  $("p-lojas").innerHTML = lojasLista().map(([l, n]) => { const m = marca(l); return `<a href="${esc(hrefLoja(l))}" data-loja="${esc(l)}">${bol(l)}<span>${esc(l)}<small>${n ? n + (n === 1 ? " oferta" : " ofertas") : "sem ofertas agora"}</small></span></a>`; }).join("");
}
let megaCat = "";
const slugCat = c => semAcento(c).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function montarMega() {
  // Departamentos = o catálogo inteiro (todas as lojas), com as subcategorias; clicar leva pra lista com filtros
  const arv = arvore();
  const desenha = () => {
    const t = arvore(CATALOGO); if (!t.length) return;
    if (!megaCat || !t.find(x => x.cat === megaCat)) megaCat = t[0].cat;
    const h = (c, sb) => "/catalogo/" + slugCat(c) + (sb ? "/" + slugCat(sb) : "");
    $("mega-l").innerHTML = t.map(x => `<a href="${h(x.cat)}" data-mc="${esc(x.cat)}" class="${x.cat === megaCat ? "on" : ""}">${esc(x.cat)}<small>${x.total}</small></a>`).join("")
      + `<a class="mega-cat" href="/catalogo">Ver todos os produtos</a>`;
    const x = t.find(y => y.cat === megaCat);
    const prods = CATALOGO.filter(o => o._cat === megaCat).sort((a, b) => (b._ativa - a._ativa) || (!!b.imagem - !!a.imagem) || (b.desconto - a.desconto)).slice(0, 4);
    $("mega-r").innerHTML = `<h3><a href="${h(x.cat)}">${esc(x.cat)}</a></h3>
      ${x.subs.length ? `<div class="subs">${x.subs.map(([sb, n]) => `<a href="${h(x.cat, sb)}">${esc(sb)} <small>${n}</small></a>`).join("")}</div>` : ""}
      <div class="mega-p">${prods.map(p => `<a href="${hrefOferta(p)}"><span class="mf">${p.imagem ? `<img src="${esc(p.imagem)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}</span><span class="mt">${esc(p.nome)}</span><b>${p.preco ? reais(p.preco) : "Ver preço"}</b></a>`).join("")}</div>
      <a class="tudo" href="${h(x.cat)}">Ver os ${x.total} produtos de ${esc(x.cat)}</a>`;
  };
  // o catálogo (≈600 KB) só baixa quando o Departamentos é aberto, não ao abrir o site
  if (CATALOGO) desenha(); else if ($("mega").classList.contains("aberto")) carregarCatalogo().then(desenha);
  $("quick").innerHTML = arv.filter(t => t.cat !== "Outros").map(t => `<a class="sl${catAtiva === t.cat ? " on" : ""}" href="${esc(hrefCat(t.cat))}" data-cat="${esc(t.cat)}" data-sub="">${esc(t.cat)}</a>`).join("");
  ajustaQuick();
}
function ajustaQuick() {
  const bs = $$("#quick .sl"), box = $("quick").parentNode; bs.forEach(b => b.hidden = false);
  for (let i = bs.length - 1; i >= 0 && box.scrollWidth > box.clientWidth + 1; i--) bs[i].hidden = true;
}
addEventListener("resize", () => ajustaQuick());
function abrirMega(abrir) {
  if (abrir && !CATALOGO) carregarCatalogo().then(() => montarMega()); else if (abrir && !$("mega-l").children.length) montarMega(); // catálogo já veio pela tela /catalogo
  $("mega").classList.toggle("aberto", abrir); $("fundo-mega").classList.toggle("aberto", abrir); $("btn-dep").setAttribute("aria-expanded", abrir);
}
function montarGaveta() {
  const arv = arvore();
  $("gaveta-miolo").innerHTML = `<a class="logo" href="/" data-home><img src="logo.png?v=2" alt=""><span style="display:inline">PingPromo<em class="br">BR</em></span></a>
    <h3>Navegar</h3><a class="lk" href="/" data-home>Ofertas</a><a class="lk" href="/cupons" data-fecha>Cupons</a><a class="lk" href="/catalogo" data-fecha>Catálogo (todos os produtos)</a><button class="lk" type="button" data-abrir-salvos>Salvos</button><button class="lk" type="button" data-abrir-alertas>Meus alertas</button>
    <h3>Lojas</h3>${lojasLista().map(([l]) => `<a class="lk" href="${esc(hrefLoja(l))}" data-loja="${esc(l)}">${bol(l)}${esc(l)}</a>`).join("")}
    <h3>Departamentos</h3>${arv.map(t => `<details><summary>${esc(t.cat)} <span style="color:var(--suave)">${t.total}</span></summary><a class="lk" href="${esc(hrefCat(t.cat))}" data-cat="${esc(t.cat)}" data-sub="">Ver tudo</a>${t.subs.map(([s, n]) => `<a class="lk" href="${esc(hrefCat(t.cat, s))}" data-cat="${esc(t.cat)}" data-sub="${esc(s)}">${esc(s)} (${n})</a>`).join("")}</details>`).join("")}
    <h3>Comunidades</h3><a class="lk" href="${LINKS.wa}" target="_blank" rel="noopener">WhatsApp</a><a class="lk" href="${LINKS.tg}" target="_blank" rel="noopener">Telegram</a><a class="lk" href="${LINKS.dc}" target="_blank" rel="noopener">Discord</a><a class="lk" href="${LINKS.ig}" target="_blank" rel="noopener">Instagram</a><a class="lk" href="${LINKS.th}" target="_blank" rel="noopener">Threads</a>`;
}
function fecharMenus() { $$(".drop.aberto").forEach(d => { d.classList.remove("aberto"); d.querySelector("button").setAttribute("aria-expanded", "false"); }); abrirMega(false); }
function gaveta(abrir) { $("gaveta").classList.toggle("aberta", abrir); $("menu-btn").setAttribute("aria-expanded", abrir); document.body.style.overflow = abrir ? "hidden" : ""; }

/* ---------- hero ---------- */
let slideAtual = 0, tHero, nSlides = 0, pausado = false;
function montarHero() {
  const top = heroLista();
  nSlides = top.length; slideAtual = Math.min(slideAtual, Math.max(0, nSlides - 1));
  $("hero").hidden = !nSlides;
  $("slides").innerHTML = top.map((o, i) => { const m = marca(o.loja), u = seguro(o.imagem);
    return `<a class="slide${i === slideAtual ? " on" : ""}" href="${hrefOferta(o)}" style="--cor:${m.cor}" aria-hidden="${i !== slideAtual}" aria-label="Abrir oferta: ${esc(o.nome)}"${i !== slideAtual ? ' tabindex="-1"' : ""}>
      <div class="tx"><span class="selo"><span class="vivo"></span>${esc(MODO ? MODO.nome : (o._fixo ? "Destaque" : "Maior desconto do dia"))} · ${esc(o.loja)}</span>
        <div class="grande">-${Math.round(o.desconto)}%</div>
        <h2>${esc(o.nome)}</h2>
        <div class="pr"><b>${precoDe(o)}</b>${o.preco_antigo > o.preco ? `<s>${reais(o.preco_antigo)}</s>` : ""}</div>
        </div>
      <div class="vis">${u ? `<img src="${esc(u)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}</div></a>`; }).join("");
  $("pontos").innerHTML = top.map((_, i) => `<button type="button" class="${i === slideAtual ? "on" : ""}" data-slide="${i}" aria-label="Ir para o destaque ${i + 1}"></button>`).join("");
  ciclo();
}
const diaBR = d => new Date(d).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
const ehHoje = d => !!d && diaBR(d) === diaBR(Date.now());
function heroLista() {
  // maiores descontos do dia (horário de Brasília); fixados no painel vêm primeiro; o banner tem tantos slides quanto houver (até o limite)
  const max = Math.min(12, Math.max(1, Number(CFG.heroMax) || 8)), per = CFG.heroPeriodo || "hoje";
  const base = ofertas.filter(o => o._rep && o.desconto > 0 && o.preco != null);
  const fix = (CFG.fixados || []).map(id => ofertas.find(o => chave(o) === String(id))).filter(Boolean).map(o => Object.assign(o, { _fixo: true }));
  const janela = { hoje: o => ehHoje(o.criado_em), "24h": o => Date.now() - new Date(o.criado_em) < 864e5, "3d": () => true }[per] || (o => ehHoje(o.criado_em));
  let l = base.filter(janela); if (!l.length) l = base.filter(o => Date.now() - new Date(o.criado_em) < 864e5); if (!l.length) l = base;
  l.sort((a, b) => b.desconto - a.desconto);
  return [...fix, ...l.filter(o => !fix.includes(o))].slice(0, max);
}
function irSlide(n) {
  if (!nSlides) return; slideAtual = (n + nSlides) % nSlides;
  $$("#slides .slide").forEach((s, i) => { s.classList.toggle("on", i === slideAtual); s.setAttribute("aria-hidden", i !== slideAtual); s.tabIndex = i === slideAtual ? 0 : -1; });
  $$("#pontos button").forEach((b, i) => b.classList.toggle("on", i === slideAtual));
  ciclo();
}
function ciclo() {
  clearTimeout(tHero); const p = $("prog"); p.classList.remove("anda"); void p.offsetWidth;
  if (reduz || nSlides < 2 || pausado) return;
  p.classList.add("anda"); tHero = setTimeout(() => irSlide(slideAtual + 1), 6000);
}
$("hero").addEventListener("pointerenter", e => { if (e.pointerType !== "mouse") return; pausado = true; clearTimeout(tHero); $("prog").classList.remove("anda"); });
$("hero").addEventListener("pointerleave", e => { if (e.pointerType !== "mouse") return; pausado = false; ciclo(); });
$("h-ant").onclick = () => irSlide(slideAtual - 1); $("h-prox").onclick = () => irSlide(slideAtual + 1);
let x0 = null;
$("hero").addEventListener("pointerdown", e => { x0 = e.clientX; });
$("hero").addEventListener("pointerup", e => { if (x0 != null && Math.abs(e.clientX - x0) > 60) irSlide(slideAtual + (e.clientX < x0 ? 1 : -1)); x0 = null; });

/* ---------- ofertas ---------- */
// versão menor da foto (a loja serve a grande, de 100+ KB): se a pequena falhar, volta pra original
function miniatura(u) {
  try {
    if (/cf\.shopee\.com\.br\/file\/[^/?#_]+$/.test(u)) return u + "_tn";
    if (/mlstatic\.com\/.*-F\.(webp|jpg)$/.test(u)) return u.replace(/-F\.(webp|jpg)$/, "-O.$1"); // 500 px no lugar de 1200
    if (/(alicdn|aliexpress-media)\.com\/.*\.(jpg|jpeg|png|webp)$/i.test(u) && !/_\d+x\d+/.test(u)) return u + "_350x350.jpg";
    if (/media-amazon\.com\/images\/I\//.test(u)) return u.replace(/\._[^/]*_\.(jpg|png)$/i, "._AC_SL400_.$1").replace(/(\/I\/[^./]+)\.(jpg|png)$/i, "$1._AC_SL400_.$2");
  } catch (_) {}
  return u;
}
function foto(o) { const u = seguro(o.imagem); if (!u) return ""; const p = miniatura(u); return `<img src="${esc(p)}" alt="" loading="lazy" referrerpolicy="no-referrer"${p !== u ? ` data-orig="${esc(u)}"` : ""} onerror="if(this.dataset.orig&&this.src!==this.dataset.orig){this.src=this.dataset.orig;this.removeAttribute('data-orig')}else{this.parentNode.classList.add('quebrada');this.remove()}">`; }
const coracaoSvg = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3 5.5 6.2 5.5c2 0 3.2 1 3.8 2 .6-1 1.8-2 3.8-2 3.2 0 5 3.1 3.7 6.3C19.5 16.4 12 21 12 21z"/></svg>`;
const zapSvg = `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6c-.2.2-.3.4-.1.7.9 1.5 2.1 2.3 3.6 3 .3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 .9c.3.2.5.3.5.5.1.2.1 1-.1 1.6z"/></svg>`;
// na pagina de um produto, so as ofertas dele usam o endereco da pagina (as relacionadas tem o proprio)
// compartilhar: prefere a pagina do produto (/p/...), que sempre mostra foto e titulo na previa do WhatsApp
let IDS_PROD = null;
function linkPagina(o) {
  if (PRODUTO && PRODUTO.ofertas.some(x => x.id === chave(o))) return PRODUTO.url;
  const s = o._prod || (IDS_PROD && IDS_PROD[chave(o)]);
  return s ? location.origin + "/p/" + encodeURIComponent(s) + "/" : location.origin + hrefOferta(o);
}
function textoZap(o) { return encodeURIComponent(`${o.nome}${o.preco != null ? "\nPor " + reais(o.preco) : ""}${o.cupom ? " | cupom " + o.cupom : ""}\n${linkPagina(o)}`); }
function card(o, i) {
  const m = marca(o.loja), k = chave(o), tem = o.preco_antigo && o.preco_antigo > o.preco, s = salvos.has(k);
  return `<article class="card" style="--i:${i};--cor:${m.cor}">
    <div class="foto${seguro(o.imagem) ? "" : " quebrada"}${ehAmazon(o) ? " amz" : ""}">${foto(o)}<a class="abre" href="${hrefOferta(o)}" aria-label="Abrir oferta: ${esc(o.nome)}"></a>${o.desconto > 0 ? `<span class="desc">-${Math.round(o.desconto)}%</span>` : ""}<span class="loja">${esc(o.loja)}</span>${!lojaAtiva && o._grupo && o._grupo.length > 1 ? `<a class="mais-lojas" href="${hrefOferta(o)}">+${o._grupo.length - 1} ${o._grupo.length === 2 ? "loja" : "lojas"} · comparar</a>` : ""}
      <button class="coracao${s ? " on" : ""}" type="button" data-salvar="${esc(k)}" aria-pressed="${s}" aria-label="${s ? "Remover dos salvos" : "Salvar oferta"}">${coracaoSvg}</button></div>
    <div class="corpo">
      <div class="meta"><span class="ponto"${o._prod && !o._ativa ? ' style="background:var(--suave)"' : ""}></span>${o._prod ? `${o._ativa ? "Em oferta" : "Último preço " + ha(o.criado_em)} · ${o._lojas.length} ${o._lojas.length > 1 ? "lojas" : "loja"}` : (ehNova(o) ? "Nova · " : "") + ha(o.criado_em)}</div>
      <h2><a href="${hrefOferta(o)}">${esc(o.nome)}</a></h2>
      <div class="preco">${tem ? `<s>${reais(o.preco_antigo)}</s>` : ""}${!lojaAtiva && o._grupo && o._grupo.length > 1 && o.preco != null ? `<small class="apartir">a partir de</small>` : ""}<b class="${o.preco == null && ehAmazon(o) ? "amz-p" : ""}">${precoDe(o)}</b>${tem ? `<span class="econ">-${reais(o.preco_antigo - o.preco)}</span>` : ""}</div>
      ${o.parcelamento ? `<div class="parc">${esc(o.parcelamento)}</div>` : ""}
      ${o.cupom ? `<button class="cupom" type="button" data-cupom="${esc(o.cupom)}"><span>Cupom <code>${esc(o.cupom)}</code></span><small>copiar</small></button>` : ""}
      <div class="acoes">${o._prod ? `<a class="cta" href="${hrefOferta(o)}">${o._lojas.length > 1 ? "Comparar preços" : "Ver preço"}</a>` : `<a class="cta" href="${esc(seguro(o.link))}" target="_blank" rel="noopener noreferrer">Ver promoção</a>`}
        <a class="zap-b" href="https://wa.me/?text=${textoZap(o)}" target="_blank" rel="noopener" aria-label="Compartilhar no WhatsApp">${zapSvg}</a></div>
    </div></article>`;
}
function filtrar() {
  const nq = semAcento(q.trim());
  const ps = nq.split(/\s+/).filter(Boolean);
  const l = listaAtual().filter(o => (lojaAtiva ? o._lojaRep : o._rep)).filter(o => (!ps.length || (t => ps.every(w => t.includes(w)))(semAcento(o.nome + " " + o.loja + " " + o._cat + " " + o._sub))) && (!catAtiva || o._cat === catAtiva) && (!subAtiva || o._sub === subAtiva) && (!lojaAtiva || (o._lojas ? o._lojas.includes(lojaAtiva) : o.loja === lojaAtiva)) && (!marcaAtiva || (o._marca ?? (o._marca = marcaDe(o.nome))) === marcaAtiva) && (!soAtiva || o._ativa) && (!soVarias || (o._lojas || []).length > 1) && (!soCupom || o.cupom) && (!cupomFiltro || o.cupom === cupomFiltro) && (!soSalvos || salvos.has(chave(o))) && (precoMin == null || (o.preco != null && o.preco >= precoMin)) && (precoMax == null || (o.preco != null && o.preco <= precoMax)) && (!descMin || (o.desconto || 0) >= descMin) && (!soHoje || ehHoje(o.criado_em)));
  const por = { recentes: (a, b) => new Date(b.criado_em) - new Date(a.criado_em), desconto: (a, b) => (b.desconto || 0) - (a.desconto || 0), menor: (a, b) => (a.preco == null) - (b.preco == null) || a.preco - b.preco, maior: (a, b) => (a.preco == null) - (b.preco == null) || b.preco - a.preco }[ordem]; // sem preço (Amazon) vai pro fim
  return l.sort(por);
}
function paginacao(total, atual, tam, alvo, info) {
  const n = Math.max(1, Math.ceil(total / tam)), ini = total ? (atual - 1) * tam + 1 : 0, fim = Math.min(total, atual * tam);
  $(info).textContent = total ? `Mostrando ${ini}–${fim} de ${total}` : "";
  if (n < 2) { $(alvo).innerHTML = ""; return; }
  const nums = [...new Set([1, atual - 1, atual, atual + 1, n].filter(p => p >= 1 && p <= n))].sort((a, b) => a - b);
  let h = `<button type="button" data-p="${atual - 1}" ${atual === 1 ? "disabled" : ""} aria-label="Página anterior">‹</button>`, ant = 0;
  nums.forEach(p => { if (p - ant > 1) h += `<span class="pt">…</span>`; h += `<button type="button" data-p="${p}" ${p === atual ? 'aria-current="page"' : ""}>${p}</button>`; ant = p; });
  h += `<button type="button" data-p="${atual + 1}" ${atual === n ? "disabled" : ""} aria-label="Próxima página">›</button>`;
  $(alvo).innerHTML = h;
}
/* ---------- catálogo (páginas fixas em /p/, geradas de hora em hora) ---------- */
let _cat = null, _catIds = null;
const catBusca = () => _cat ||= fetch("p/busca.json").then(r => r.ok ? r.json() : []).catch(() => []);
const catIds = () => _catIds ||= fetch("p/ids.json").then(r => r.ok ? r.json() : {}).catch(() => ({}));
catIds().then(m => { IDS_PROD = m; });
function mostraCatalogo() {
  const box = $("no-catalogo"), termo = q.trim(), nq = semAcento(termo);
  if (!box) return;
  if (nq.length < 3 || rotaAtual !== "ofertas" || fonte === "catalogo") { box.hidden = true; return; }
  catBusca().then(l => {
    if (q.trim() !== termo) return;
    const ps = nq.split(/\s+/).filter(Boolean);
    const achados = l.filter(p => { const t = semAcento(p.n + " " + p.c + " " + p.l.join(" ")); return ps.every(w => t.includes(w)); })
      .sort((a, b) => (b.a - a.a) || (!!b.i - !!a.i));
    if (!achados.length) { box.hidden = true; return; }
    box.innerHTML = `<div class="nocat-h"><h2>No catálogo: ${achados.length} produto${achados.length > 1 ? "s" : ""}</h2><a href="${esc(urlDe({ fonte: "catalogo", pagina: 1 }))}">Ver no catálogo</a></div>
      <div class="nocat-g">${achados.slice(0, 12).map(p => `<a class="nocat-c" href="/p/${encodeURIComponent(p.s)}/"><span class="nocat-f">${p.i ? `<img src="${esc(p.i)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}</span><span class="nocat-t">${esc(p.n)}</span><span class="nocat-p"><b>${p.p ? reais(p.p) : "Ver preço"}</b><small>${p.l.length} loja${p.l.length > 1 ? "s" : ""}${p.a ? " · em oferta" : ""}</small></span></a>`).join("")}</div>`;
    box.hidden = false;
  });
}
function renderOfertas() {
  const lista = filtrar(), tam = tamanho(), n = Math.max(1, Math.ceil(lista.length / tam));
  pagina = Math.min(Math.max(1, pagina), n);
  $("grade").className = "grade" + (vista === "lista" ? " lista" : "");
  $("grade").innerHTML = lista.slice((pagina - 1) * tam, pagina * tam).map(card).join("");
  $("vazio").hidden = lista.length > 0;
  $("contagem").innerHTML = fonte === "catalogo" ? `<span class="vivo"></span>Catálogo: ${lista.length === 1 ? "1 produto" : lista.length + " produtos"} de todas as lojas <a class="volta-of" href="${esc(urlDe({ fonte: "ofertas", pagina: 1 }))}">ver só as ofertas de hoje</a>`
    : `<span class="vivo"></span>${lista.length === 1 ? "1 oferta" : lista.length + " ofertas"}${q.trim() || catAtiva ? ` <a class="volta-of" href="${esc(urlDe({ fonte: "catalogo", pagina: 1 }))}">procurar em todos os produtos (catálogo)</a>` : ""}`;
  paginacao(lista.length, pagina, tam, "pag-o", "pag-info-o");
  mostraCatalogo();
  const at = [];
  if (catAtiva) at.push(`<button type="button" data-tira="cat">${esc(catAtiva)} ×</button>`);
  if (subAtiva) at.push(`<button type="button" data-tira="sub">${esc(subAtiva)} ×</button>`);
  if (lojaAtiva) at.push(`<button type="button" data-tira="loja">Loja: ${esc(lojaAtiva)} ×</button>`);
  if (marcaAtiva) at.push(`<button type="button" data-tira="marca">Marca: ${esc(marcaAtiva)} ×</button>`);
  if (soAtiva) at.push(`<button type="button" data-tira="ativa">Em oferta agora ×</button>`);
  if (soVarias) at.push(`<button type="button" data-tira="varias">2 ou mais lojas ×</button>`);
  if (cupomFiltro) at.push(`<button type="button" data-tira="cupom">Cupom: ${esc(cupomFiltro)} ×</button>`);
  if (q.trim()) at.push(`<button type="button" data-tira="busca">Busca: ${esc(q.trim())} ×</button>`);
  if (precoMin != null || precoMax != null) at.push(`<button type="button" data-tira="preco">Preço: ${precoMin != null ? reais(precoMin) : "R$ 0"} a ${precoMax != null ? reais(precoMax) : "∞"} ×</button>`);
  if (descMin) at.push(`<button type="button" data-tira="desc">-${descMin}% ou mais ×</button>`);
  if (soHoje) at.push(`<button type="button" data-tira="hoje">Só de hoje ×</button>`);
  $("ativos").innerHTML = at.join("");
  const t = arvore().find(x => x.cat === catAtiva);
  $("chips-sub").innerHTML = t ? `<a class="chip" href="${esc(hrefCat(t.cat))}" data-cat="${esc(t.cat)}" data-sub=""${!subAtiva ? ' aria-current="true"' : ""}>Tudo em ${esc(t.cat)}</a>` + t.subs.map(([s, c]) => `<a class="chip" href="${esc(hrefCat(t.cat, s))}" data-cat="${esc(t.cat)}" data-sub="${esc(s)}"${subAtiva === s ? ' aria-current="true"' : ""}>${esc(s)} (${c})</a>`).join("") : "";
  $("chips-sub").hidden = !t;
  $$("#abas button").forEach(b => b.setAttribute("aria-pressed", b.dataset.ordem === ordem));
  $$("[data-vista]").forEach(b => b.setAttribute("aria-pressed", b.dataset.vista === vista));
  $("so-cupom").setAttribute("aria-pressed", soCupom); $("so-salvos").setAttribute("aria-pressed", soSalvos);
  $$("#marcas .marca").forEach(b => b.classList.toggle("on", b.dataset.loja === lojaAtiva));
  $$("#quick .sl").forEach(b => b.classList.toggle("on", b.dataset.cat === catAtiva));
  renderFiltros();
}
function buscando() { return rotaAtual === "ofertas" && (fonte === "catalogo" || !!(q.trim() || lojaAtiva || catAtiva || cupomFiltro || precoMin != null || precoMax != null || descMin || soHoje || soCupom || marcaAtiva)); }
function renderFiltros() {
  const ativo = buscando(); document.body.classList.toggle("buscando", ativo); if (!ativo) { $("filtros").classList.remove("aberto"); return; }
  const nq = semAcento(q.trim()), ps = nq.split(/\s+/).filter(Boolean), cat = fonte === "catalogo";
  const base = listaAtual().filter(o => o._lojaRep).filter(o => !ps.length || ps.every(w => semAcento(o.nome + " " + o.loja + " " + o._cat + " " + o._sub).includes(w)));
  const conta = (k, l = base) => { const c = {}; l.forEach(o => { const v = k === "loja" && o._lojas ? o._lojas : k === "_marca" ? [o._marca ?? (o._marca = marcaDe(o.nome))] : [o[k]]; v.forEach(x => { if (x) c[x] = (c[x] || 0) + 1; }); }); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
  const daCat = base.filter(o => !catAtiva || o._cat === catAtiva), marcas = conta("_marca", daCat.filter(o => !subAtiva || o._sub === subAtiva));
  const op = (attrs, on, rot, n) => `<button class="op" type="button" ${attrs} aria-pressed="${on}">${rot}${n != null ? `<small>${n}</small>` : ""}</button>`;
  const rapP = [[null, 100], [null, 300], [null, 1000], [1000, null]];
  $("filtros").innerHTML = `<div class="topo-f"><b>Filtros</b><button class="icone" type="button" data-fecha-filtros aria-label="Fechar filtros">×</button></div>
    <details open><summary>Lojas</summary>${conta("loja", daCat.filter(o => !subAtiva || o._sub === subAtiva)).map(([l, n]) => op(`data-loja="${esc(l)}" data-f="1"`, lojaAtiva === l, bol(l) + esc(l), n)).join("") || '<p class="meta">Nada encontrado.</p>'}</details>
    <details open><summary>Preço</summary>
      <div class="preco"><input id="f-min" type="number" min="0" inputmode="decimal" placeholder="Mínimo" value="${precoMin ?? ""}"><span>–</span><input id="f-max" type="number" min="0" inputmode="decimal" placeholder="Máximo" value="${precoMax ?? ""}"></div>
      <div class="rap">${rapP.map(([a, b]) => `<button type="button" data-fp="${a ?? ""}|${b ?? ""}" aria-pressed="${precoMin === a && precoMax === b}">${a == null ? "Até R$ " + b.toLocaleString("pt-BR") : "Acima de R$ " + a.toLocaleString("pt-BR")}</button>`).join("")}</div></details>
    <details open><summary>Desconto</summary><div class="rap">${[0, 10, 30, 50, 70].map(d => `<button type="button" data-fd="${d}" aria-pressed="${descMin === d}">${d ? d + "% ou mais" : "Qualquer"}</button>`).join("")}</div></details>
    <details open><summary>Categorias</summary>${conta("_cat").map(([c, n]) => op(`data-cat="${esc(c)}" data-sub="" data-f="1"`, catAtiva === c, esc(c), n)).join("")}</details>
    ${catAtiva ? `<details open><summary>${esc(catAtiva)}: tipo</summary>${conta("_sub", daCat).map(([c, n]) => op(`data-fsub="${esc(c)}"`, subAtiva === c, esc(c), n)).join("") || '<p class="meta">Sem divisões.</p>'}</details>` : ""}
    ${marcas.length ? `<details open><summary>Marca</summary><div class="f-marcas">${marcas.slice(0, 14).map(([c, n]) => op(`data-fmarca="${esc(c)}"`, marcaAtiva === c, esc(c), n)).join("")}</div></details>` : ""}
    <details open><summary>Mais filtros</summary>${cat ? op('data-fx="ativa"', soAtiva, "Em oferta agora") + op('data-fx="varias"', soVarias, "Em 2 ou mais lojas") : ""}${op('data-fx="cupom"', soCupom, "Com cupom")}${cat ? "" : op('data-fx="hoje"', soHoje, "Só ofertas de hoje")}</details>
    <button class="limpa" type="button" data-limpar>Limpar filtros</button>`;
}
function renderMarcas() {
  $("marcas").style.setProperty("--n", Math.max(1, lojasLista().length));
  $("marcas").innerHTML = lojasLista().map(([l, n]) => { const m = marca(l);
    return `<a class="marca${n ? "" : " vazia"}${temLogo(l) ? " comlogo" : ""}" href="${esc(hrefLoja(l, true))}" data-loja="${esc(l)}" style="--cor:${m.cor};${m.txt ? "--txt:" + m.txt : ""}${temLogo(l) ? ";--fl:" + fundoLogo(l) : ""}" aria-label="Ver ofertas de ${esc(l)}"><span class="nome">${logoLoja(l)}</span><small>${n ? n + (n === 1 ? " oferta" : " ofertas") : "sem ofertas agora"}</small></a>`; }).join("");
}
function renderCuponsAlta() {
  const cs = cupons(); $("sec-cup").hidden = !cs.length;
  $("tiles").innerHTML = cs.slice(0, 4).map(c => `<button class="tile" type="button" data-cupom="${esc(c.codigo)}" style="--cor:${marca(c.loja).cor}">${bol(c.loja)}<span><small>${esc(c.loja)} · ${c.itens.length} ${c.itens.length === 1 ? "oferta" : "ofertas"}</small><code>${esc(c.codigo)}</code></span><span class="cp">copiar</span></button>`).join("");
  $("r-cupons").innerHTML = cs.slice(0, 3).map(c => `<button class="cup-li" type="button" data-cupom="${esc(c.codigo)}">${bol(c.loja)}<span><code>${esc(c.codigo)}</code><small>${esc(c.loja)} · toque para copiar</small></span></button>`).join("") || `<p style="margin:0">Sem cupons no momento.</p>`;
}
function renderNumeros() {
  // contagem do dia (horario de Brasilia): zera todo dia as 00:00. Se o banco nao responder, vale a vitrine atual.
  const dePadrao = () => {
    contar($("n-total"), ofertas.length);
    const max = Math.max(0, ...ofertas.map(o => o.desconto || 0)); contar($("n-max"), Math.round(max), "%");
    contar($("n-cupom"), ofertas.filter(o => o.cupom).length);
  };
  fetch(BANCO.replace(/vitrine\?.*$/, ["resumo", "dia"].join("_")) + "?select=*", { headers: { apikey: CHAVE_PUBLICA }, cache: "no-store" })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(l => { const d = l && l[0]; if (!d) throw new Error("vazio");
      contar($("n-total"), d.ofertas); contar($("n-max"), Math.round(d.max_desconto), "%"); contar($("n-cupom"), d.cupons); })
    .catch(dePadrao);
}

/* ---------- cupons (tela) ---------- */
function renderCupons() {
  const nq = semAcento(q.trim());
  const todos = cupons(), lojas = [...new Set(todos.map(c => c.loja))];
  $("chips-lojas-c").innerHTML = `<button class="chip" type="button" data-lc="" aria-pressed="${!lojaCup}">Todas as lojas</button>` + lojas.map(l => `<button class="chip" type="button" data-lc="${esc(l)}" aria-pressed="${lojaCup === l}">${esc(l)}</button>`).join("");
  const lista = todos.filter(c => (!lojaCup || c.loja === lojaCup) && (!nq || semAcento(c.codigo + " " + c.loja + " " + c.itens.map(i => i.nome).join(" ")).includes(nq)));
  const tam = tamanho(), n = Math.max(1, Math.ceil(lista.length / tam)); paginaC = Math.min(Math.max(1, paginaC), n);
  $("cup-grade").innerHTML = lista.slice((paginaC - 1) * tam, paginaC * tam).map((c, i) => { const m = marca(c.loja);
    return `<article class="cup" style="--i:${i};--cor:${m.cor}"><div class="lado" style="${m.txt ? "color:" + m.txt : ""}${temLogo(c.loja) ? ";background:" + fundoLogo(c.loja) : ""}"><b>${logoLoja(c.loja)}</b></div>
      <div class="info"><div class="codigo">${esc(c.codigo)}</div><p>Vale em ${c.itens.length} ${c.itens.length === 1 ? "oferta" : "ofertas"}${c.max ? ", com até -" + Math.round(c.max) + "%" : ""}. Ex.: ${esc(c.itens[0].nome)}</p>
        <div class="bt"><button class="b-cop" type="button" data-cupom="${esc(c.codigo)}">Copiar cupom</button><button class="b-ver" type="button" data-ver-cupom="${esc(c.codigo)}">Ver ofertas</button></div></div></article>`; }).join("");
  $("vazio-c").hidden = lista.length > 0;
  $("contagem-c").innerHTML = `<span class="vivo"></span>${lista.length === 1 ? "1 cupom" : lista.length + " cupons"}`;
  paginacao(lista.length, paginaC, tam, "pag-c", "pag-info-c");
}

/* ---------- pagina da oferta ---------- */
function renderOferta(id) {
  const o = ofertas.find(x => chave(x) === id), v = $("v-oferta");
  if (!o) {
    document.title = "Oferta indisponível · PingPromoBR";
    v.innerHTML = `<div class="vazio"><b>Esta oferta não está mais disponível</b>Ela pode ter esgotado ou saído do ar. <a href="/" data-home>Veja as ofertas de hoje</a>.</div>`; return;
  }
  document.title = o.nome.slice(0, 70) + " · PingPromoBR";
  const m = marca(o.loja), k = chave(o), s = salvos.has(k), tem = o.preco_antigo && o.preco_antigo > o.preco, u = seguro(o.imagem);
  const rel = ofertas.filter(x => x._rep && !(o._grupo || []).includes(x) && chave(x) !== k && x._cat === o._cat).sort((a, b) => (b._sub === o._sub) - (a._sub === o._sub) || (b.desconto || 0) - (a.desconto || 0)).slice(0, 4);
  const linhas = [
    ["Loja", `${esc(o.loja)}${m.dom ? " · " + m.dom : ""}`],
    ["Categoria", `<button type="button" data-cat="${esc(o._cat)}" data-sub="">${esc(o._cat)}</button>${o._sub ? ` › <button type="button" data-cat="${esc(o._cat)}" data-sub="${esc(o._sub)}">${esc(o._sub)}</button>` : ""}`],
    o.desconto > 0 ? ["Desconto", `-${Math.round(o.desconto)}%`] : null,
    tem ? ["Você economiza", reais(o.preco_antigo - o.preco)] : null,
    o.parcelamento ? ["Parcelamento", esc(o.parcelamento)] : null,
    o.cupom ? ["Cupom", `<code>${esc(o.cupom)}</code>`] : null,
    o.criado_em ? ["Publicada", `${ha(o.criado_em)} (${new Date(o.criado_em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })})`] : null,
    o.cliques ? ["Interesse", `${o.cliques} ${o.cliques === 1 ? "pessoa já abriu" : "pessoas já abriram"} esta oferta`] : null
  ].filter(Boolean);
  v.innerHTML = `
    <nav class="cam" aria-label="Você está em"><a href="/" data-home>Início</a><span class="s">/</span><a href="/categoria/${slugCat(o._cat)}">${esc(o._cat)}</a>${o._sub ? `<span class="s">/</span><a href="/categoria/${slugCat(o._cat)}/${slugCat(o._sub)}">${esc(o._sub)}</a>` : ""}</nav>
    <div class="det">
      <div class="det-img${u ? "" : " quebrada"}${ehAmazon(o) ? " amz" : ""}">${u ? `<img src="${esc(u)}" alt="${esc(o.nome)}" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('quebrada');this.remove()">` : ""}${o.desconto > 0 ? `<span class="desc">-${Math.round(o.desconto)}%</span>` : ""}</div>
      <div class="det-info" style="--cor:${m.cor}">
        <div class="det-meta"><span class="l"${temLogo(o.loja) ? ' style="background:' + fundoLogo(o.loja) + ';padding:4px 12px"' : ""}>${temLogo(o.loja) ? logoLoja(o.loja).replace("<img ", '<img style="height:22px;display:block" ') : esc(o.loja)}</span><span>${ehNova(o) ? "Nova · " : ""}${ha(o.criado_em)}</span>${o.cliques ? `<span>· ${o.cliques} ${o.cliques === 1 ? "clique" : "cliques"}</span>` : ""}</div>
        <h1>${esc(o.nome)}</h1>${o._velha ? `<div class="velha-aviso">Esta oferta acabou. Este foi o último preço que vimos na ${esc(o.loja)}, ${ha(o.criado_em)}: confira o preço de hoje na loja.</div>` : ""}
        <div class="vend">Vendido por <b>${esc(o.loja)}</b></div>
        <div class="det-preco">${tem ? `<s>${reais(o.preco_antigo)}</s>` : ""}<b class="${o.preco == null && ehAmazon(o) ? "amz-p" : ""}">${precoDe(o)}</b>${tem ? `<span class="econ">economize ${reais(o.preco_antigo - o.preco)}</span>` : ""}${o.parcelamento ? `<div class="parc" style="margin-top:6px">${esc(o.parcelamento)}</div>` : ""}</div>
        ${o.cupom ? `<div class="det-cupom"><div><small>Use o cupom no carrinho</small><code>${esc(o.cupom)}</code></div><button type="button" data-cupom="${esc(o.cupom)}">Copiar cupom</button></div>` : ""}
        <a class="bt-loja" href="${esc(seguro(o.link))}" target="_blank" rel="noopener noreferrer">Ir para a loja</a>
        <div class="det-acoes">
          <button type="button" data-alerta-de="${esc(k)}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>Criar alerta</button>
          <button type="button" class="${s ? "on" : ""}" data-salvar="${esc(k)}" aria-pressed="${s}">${coracaoSvg}${s ? "Salvo" : "Salvar"}</button>
          <a href="https://wa.me/?text=${textoZap(o)}" target="_blank" rel="noopener" style="color:#25d366">${zapSvg}Compartilhar</a>
          <button type="button" data-copiar-link="${esc(linkPagina(o))}">Copiar link</button>
        </div>
        <p class="aviso-p">Preço e estoque podem mudar a qualquer momento. Confira o valor final na página da loja.</p>
      </div>
    </div>
    ${o._grupo && o._grupo.length > 1 ? `<div class="cmp-topo"><h2 class="t" style="font-family:var(--titulo);font-size:1.4rem">Compare em ${o._grupo.length} lojas</h2>
      <label class="cmp-ord">Ordenar por <select id="cmp-ord"><option value="preco">Menor preço</option><option value="desconto">Maior desconto</option><option value="recente">Mais recente</option><option value="cupom">Com cupom primeiro</option><option value="parcela">Parcelado primeiro</option></select></label></div>
      <div class="cmp" id="cmp" data-k="${esc(k)}">${htmlComparar(o, "preco")}</div>` : ""}
    ${PRODUTO ? "" : `<a class="ver-prod" id="ver-prod" hidden>Ver todas as lojas e o histórico completo deste produto</a>`}
    <h2 class="t" style="font-family:var(--titulo);font-size:1.4rem;margin:30px 0 10px">Histórico de preços</h2>
    <div class="hist" id="hist-box"><div class="hist-graf"><p class="nota-p">Carregando histórico…</p></div></div>
    ${fichaHtml(o)}
    <h2 class="t" style="font-family:var(--titulo);font-size:1.4rem;margin:30px 0 10px">Sobre esta oferta</h2>
    <dl class="tabela">${linhas.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>
    <div class="como"><h2>Como aproveitar</h2><ol><li>Toque em “Ir para a loja” e confira o preço na página.</li>${o.cupom ? `<li>Copie o cupom <b style="color:var(--lima)">${esc(o.cupom)}</b> e cole no carrinho.</li>` : ""}<li>Quer conversar sobre a oferta ou ver se ainda está valendo? Entre no <a href="${LINKS.dc}" target="_blank" rel="noopener" style="color:var(--lima)">Discord</a> ou no <a href="${LINKS.tg}" target="_blank" rel="noopener" style="color:var(--lima)">Telegram</a>.</li></ol></div>
    ${rel.length ? `<h2 class="t" style="font-family:var(--titulo);font-size:1.4rem;margin:34px 0 12px">Ofertas relacionadas</h2><div class="grade" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr))">${rel.map(card).join("")}</div>` : ""}`;
  carregaHist(o);
  catIds().then(m => { const a = $("ver-prod"), s = m[chave(o)]; if (a && s) { a.href = "/p/" + s + "/"; a.hidden = false; } });
}


function htmlComparar(o, ord) {
  const k = chave(o), menor = Math.min(...o._grupo.filter(x => x.preco != null).map(x => x.preco));
  const fs = { preco: (a, b) => (a.preco == null) - (b.preco == null) || a.preco - b.preco || (b.nota || 0) - (a.nota || 0) || (b.vendas || 0) - (a.vendas || 0), desconto: (a, b) => (b.desconto || 0) - (a.desconto || 0), recente: (a, b) => new Date(b.criado_em) - new Date(a.criado_em),
    cupom: (a, b) => !!b.cupom - !!a.cupom || a.preco - b.preco, parcela: (a, b) => !!b.parcelamento - !!a.parcelamento || a.preco - b.preco };
  return [...o._grupo].sort(fs[ord] || fs.preco).map(x => { const u = seguro(x.imagem), barato = x.preco != null && x.preco === menor;
    return `<div class="cmp-l${barato ? " barato" : ""}${chave(x) === k ? " aqui" : ""}">${barato ? `<span class="tag">Menor preço</span>` : ""}
      <a class="cmp-f" href="${hrefOferta(x)}">${u ? `<img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}</a>
      <div class="cmp-p"><b>${precoDe(x)}</b>${x.preco != null ? ` <small>à vista</small>` : ""}${x.parcelamento ? `<div class="parc">${esc(x.parcelamento)}</div>` : ""}${x.cupom ? `<button class="cupom" type="button" data-cupom="${esc(x.cupom)}"><span>Cupom <code>${esc(x.cupom)}</code></span><small>copiar</small></button>` : ""}<small class="quando">${x.nota ? "★ " + (x.nota / 20).toFixed(1).replace(".", ",") + " · " : ""}${x.vendas ? Number(x.vendas).toLocaleString("pt-BR") + " vendidos · " : ""}${x._velha ? "último preço visto " : ""}${ha(x.criado_em)}</small></div>
      <div class="cmp-loja">${bol(x.loja)}<b>${esc(x.loja)}</b></div>
      <a class="cmp-ir" href="${esc(seguro(x.link))}" target="_blank" rel="noopener noreferrer">Ir à loja</a></div>`; }).join("");
}
document.addEventListener("change", e => { if (e.target.id !== "cmp-ord") return; const box = $("cmp"), o = ofertas.find(x => chave(x) === box.dataset.k); if (o) box.innerHTML = htmlComparar(o, e.target.value); });

/* ---------- ficha tecnica (lida do titulo do anuncio) ---------- */
const MARCAS_PROD = ["Acer","Samsung","Xiaomi","Apple","Kingston","Corsair","Redragon","Logitech","Razer","HyperX","AMD","Intel","NVIDIA","Asus","Gigabyte","MSI","Zotac","Galax","PNY","Lenovo","Dell","HP","LG","AOC","Philips","TP-Link","Baseus","Ugreen","Anker","JBL","Sony","Motorola","Semp","TCL","Gamemax","Pichau","Mancer","Husky","Fifine","Western Digital","Seagate","Crucial","Lexar","Colorful","Maxsun","Juhor","Haylou","Amazon","Rise Mode","Ajazz","Smailwolf","Mchose","Hinode","Havit","Multilaser","Positivo","Nintendo","Microsoft","Realme","Poco","Tecno","Oppo"];
function especs(o) {
  const n = o.nome, ns = semAcento(n), g = { "Informações básicas": [], "Desempenho": [], "Tela": [], "Conectividade e energia": [] };
  const add = (grupo, k, v) => { if (v && !g[grupo].some(x => x[0] === k)) g[grupo].push([k, String(v).trim()]); };
  const marca = marcaDe(n);
  add("Informações básicas", "Marca", marca);
  const mod = (n.match(/\b[A-Za-z0-9]{2,}(?:-[A-Za-z0-9]+){1,}\b/g) || []).filter(x => /\d/.test(x) && /[A-Za-z]/.test(x) && x.length >= 6).pop();
  add("Informações básicas", "Modelo", mod);
  const cor = ns.match(/\b(preto|branco|azul|rosa|cinza|vermelho|verde|prata|dourado|roxo)\b/);
  add("Informações básicas", "Cor", cor && cor[1][0].toUpperCase() + cor[1].slice(1));
  const cpu = n.match(/ryzen ?[3579] ?\d{3,5}[A-Za-z0-9]*|core i[3579][- ]?\d{3,5}[A-Za-z]*|core ultra ?[3579] ?\d+[A-Za-z]*|core [357] ?\d{3}[A-Za-z]*|athlon [^ ,]+/i);
  add("Desempenho", "Processador", cpu && cpu[0].replace(/^./, c => c.toUpperCase()));
  const gpu = n.match(/rtx ?\d{4}( ?ti| ?super)?|gtx ?\d{3,4}( ?ti)?|\brx ?\d{4}( ?xt)?/i);
  add("Desempenho", "Placa de vídeo", gpu && gpu[0].toUpperCase().replace(/ (TI|SUPER|XT)$/, m => m[0] + m.slice(1).toLowerCase()));
  const ddr = ns.match(/ddr[345]/), mhz = ns.match(/(\d{3,5}) ?mhz/);
  const ramPar = ns.match(/(\d+) ?(gb|tb) (de )?ram|ram (\d+) ?(gb|tb)|memoria (\d+) ?gb/);
  const todosGb = [...ns.matchAll(/(\d+) ?(gb|tb)/g)].map(m => ({ txt: m[1] + m[2].toUpperCase(), v: +m[1] * (m[2] === "tb" ? 1024 : 1) }));
  if (ramPar) { const q = ramPar[1] || ramPar[4] || ramPar[6]; add("Desempenho", "Memória RAM", q + "GB"); }
  else if (o._sub === "Memória RAM" && todosGb.length) add("Desempenho", "Capacidade", todosGb[0].txt);
  add("Desempenho", "Tipo de memória", ddr && ddr[0].toUpperCase());
  add("Desempenho", "Frequência", mhz && mhz[1] + " MHz");
  const st = ns.match(/(ssd|nvme|hd|hdd)[^,]{0,14}?(\d+ ?(gb|tb))|(\d+ ?(gb|tb)) ?(ssd|nvme|hd)/);
  if (st) add("Desempenho", "Armazenamento", ((st[1] || st[6] || "").toUpperCase()) + " " + (st[2] || st[4]).toUpperCase().replace(/\s/g, ""));
  else if (o._sub === "Smartphones" || o._sub === "Tablets e acessórios") { const ram = ramPar ? +(ramPar[1] || ramPar[4] || ramPar[6]) : -1; const maior = todosGb.filter(x => x.v !== ram).sort((a, b) => b.v - a.v)[0]; if (maior) add("Desempenho", "Armazenamento", maior.txt); }
  const so = ns.match(/\b(linux|windows ?\d*|android ?\d*|ios ?\d*|freedos)\b/);
  add("Desempenho", "Sistema", so && so[1].replace(/^./, c => c.toUpperCase()));
  const pol = n.match(/(\d{2}(?:[.,]\d)?) ?(?:"|''|”|polegadas|pol\b)|[Tt]ela (\d{2}(?:[.,]\d)?)/);
  add("Tela", "Tamanho", pol && (pol[1] || pol[2]) + '"');
  const res = ns.match(/\b(wuxga|full ?hd|fhd|qhd|uhd|4k|2k|8k)\b/);
  add("Tela", "Resolução", res && res[1].toUpperCase().replace("FULLHD", "FULL HD").replace("FULL  HD", "FULL HD"));
  const hz = ns.match(/(\d{2,3}) ?hz/); add("Tela", "Taxa de atualização", hz && hz[1] + " Hz");
  const painel = ns.match(/\b(ips|oled|amoled|qled|va)\b/); add("Tela", "Painel", painel && painel[1].toUpperCase());
  const ms = ns.match(/(\d(?:[.,]\d)?) ?ms\b/); add("Tela", "Tempo de resposta", ms && ms[1] + " ms");
  const bt = ns.match(/bluetooth ?(\d\.\d)?/); add("Conectividade e energia", "Bluetooth", bt && (bt[1] || "Sim"));
  const wf = ns.match(/wi-?fi ?(\d(?:\.\d)?e?)?/); add("Conectividade e energia", "Wi-Fi", wf && (wf[1] ? "Wi-Fi " + wf[1] : "Sim"));
  const cx = []; if (/usb[- ]?c|type[- ]?c|tipo[- ]?c/.test(ns)) cx.push("USB-C"); if (/hdmi/.test(ns)) cx.push("HDMI"); if (/\bnfc\b/.test(ns)) cx.push("NFC"); if (/\b5g\b/.test(ns)) cx.push("5G"); if (/sem fio|wireless/.test(ns)) cx.push("Sem fio");
  add("Conectividade e energia", "Recursos", cx.join(", "));
  const w = ns.match(/(\d{2,4}) ?w\b/); add("Conectividade e energia", "Potência", w && w[1] + " W");
  const mah = ns.match(/(\d{3,6}) ?mah/); add("Conectividade e energia", "Bateria", mah && mah[1] + " mAh");
  if (/\banc\b/.test(ns)) add("Conectividade e energia", "Cancelamento de ruído", "ANC");
  return g;
}
function fichaHtml(o) {
  const g = especs(o), grupos = Object.entries(g).filter(([, l]) => l.length), total = grupos.reduce((a, [, l]) => a + l.length, 0);
  if (total < 2) return "";
  const t = ([nome, l]) => `<div><h3>${nome}</h3><dl class="tabela">${l.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div>`;
  return `<h2 class="t" style="font-family:var(--titulo);font-size:1.4rem;margin:30px 0 10px">Ficha técnica</h2><div class="ficha">${grupos.map(t).join("")}<p class="ficha-nota">Informações lidas do título do anúncio na loja. Para a ficha completa, abra o produto na loja.</p></div>`;
}

/* ---------- historico de precos ---------- */
const REST = BANCO.split("?")[0].replace(/\/vitrine$/, "");
const dd = t => new Date(t).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "");
const hh = t => new Date(t).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const rs0 = v => "R$ " + Math.round(v).toLocaleString("pt-BR");
function carregaHist(o) {
  const id = chave(o), box = $("hist-box"); if (!box) return;
  if (PRODUTO) {
    const ids = PRODUTO.ofertas.map(x => x.id);
    fetch(REST + "/catalogo_historico?select=oferta_id,preco,registrado_em&oferta_id=in.(" + ids.map(x => '"' + encodeURIComponent(x) + '"').join(",") + ")&order=registrado_em.asc", { headers: { apikey: CHAVE_PUBLICA } })
      .then(r => r.ok ? r.json() : []).catch(() => [])
      .then(l => {
        PRODUTO.ofertas.forEach(x => { if (x.preco) l.push({ oferta_id: x.id, preco: x.preco, registrado_em: x.criado_em }); });
        l.sort((a, b) => new Date(a.registrado_em) - new Date(b.registrado_em));
        const ult = {}, pts = [];
        l.forEach(h => { if (!(Number(h.preco) > 0)) return; ult[h.oferta_id] = Number(h.preco); const t = new Date(h.registrado_em).getTime(), p = Math.min(...Object.values(ult)); if (!pts.length || pts[pts.length - 1].p !== p) pts.push({ t, p }); });
        desenhaHist(o, pts);
      });
    return;
  }
  fetch(REST + "/vitrine_historico?select=preco,registrado_em&oferta_id=eq." + encodeURIComponent(id) + "&order=registrado_em.asc", { headers: { apikey: CHAVE_PUBLICA } })
    .then(r => r.ok ? r.json() : []).catch(() => [])
    .then(l => { if (rotaAtual !== "oferta" || idAtual !== id) return; desenhaHist(o, l.map(p => ({ t: new Date(p.registrado_em).getTime(), p: Number(p.preco) }))); });
}
function desenhaHist(o, pts) {
  const box = $("hist-box"), agora = Date.now();
  pts = pts.filter(x => x.p > 0);
  // Amazon nao manda preco: sem preco, sem grafico de R$ 0
  const atual = o.preco != null ? Number(o.preco) : (pts.length ? pts[pts.length - 1].p : null);
  if (atual == null) { box.innerHTML = `<div class="hist-graf"><p class="nota-p">Esta loja não deixa mostrar o preço aqui, então não temos histórico. Confira o valor na página da loja.</p></div>`; return; }
  if (!pts.length) pts = [{ t: o.criado_em ? new Date(o.criado_em).getTime() : agora, p: atual }];
  if (pts[pts.length - 1].p !== atual) pts.push({ t: agora, p: atual });
  const precos = pts.map(x => x.p), min = Math.min(...precos), max = Math.max(...precos), dia = 864e5;
  const valEm = t => { let v = pts[0].p; for (const x of pts) { if (x.t <= t) v = x.p; else break; } return v; };
  const tem = o.preco_antigo && o.preco_antigo > o.preco;
  let per = "tudo";
  const gauge = max > min ? (() => { const pos = Math.min(1, Math.max(0, (atual - min) / (max - min))); return `<div class="gauge"><i style="left:${pos * 100}%"></i></div><p>${atual <= min ? "Este é o menor preço que registramos." : `Está ${reais(atual - min)} acima do menor preço registrado (${reais(min)}).`}</p>`; })() : `<p>Ainda estamos juntando dados de preço desta oferta. Cada mudança de valor passa a ser registrada aqui.</p>`;
  box.innerHTML = `<div class="hist-graf"><div class="hist-stats">
      <div><small>Preço agora</small><b>${precoDe(o)}</b></div>
      <div><small>Menor registrado</small><b>${reais(min)}</b></div>
      <div><small>Maior registrado</small><b>${reais(max)}</b></div>
      ${tem ? `<div><small>“De” informado pela loja</small><b>${reais(o.preco_antigo)}</b></div>` : ""}</div>
      <div id="graf"></div><div class="dica" id="dica"></div>
      <div class="periodos" id="periodos"><button class="chip" type="button" data-hper="7" aria-pressed="false">7 dias</button><button class="chip" type="button" data-hper="30" aria-pressed="false">30 dias</button><button class="chip" type="button" data-hper="tudo" aria-pressed="true">Tudo</button></div>
      <p class="nota-p">Registro iniciado em ${dd(pts[0].t)}. ${PRODUTO ? "O gráfico mostra o menor preço entre as lojas em cada momento." : "Ofertas de outras lojas e preços de dias anteriores à criação desta página não entram."}</p></div>
    <div class="hist-lado"><div class="caixa"><h3>Que tal criar um alerta?</h3>${gauge}<button class="btn-b" type="button" data-alerta-de="${esc(chave(o))}" style="border:0;margin-top:10px">Avisar quando baixar</button></div></div>`;
  const W = 640, H = 250, L = 62, R = 14, T = 14, B = 30;
  function desenha() {
    const ini0 = per === "tudo" ? pts[0].t : agora - (+per) * dia, ini = Math.min(ini0, agora - 6 * 3600e3);
    const S = [{ t: ini, p: valEm(ini) }, ...pts.filter(x => x.t > ini), { t: agora, p: atual }];
    let lo = Math.min(...S.map(x => x.p)), hi = Math.max(...S.map(x => x.p));
    if (hi === lo) { lo *= .95; hi *= 1.05; } else { const m = (hi - lo) * .15; lo -= m; hi += m; }
    const X = t => L + (t - ini) / (agora - ini) * (W - L - R), Y = v => T + (hi - v) / (hi - lo) * (H - T - B);
    let d = `M${X(S[0].t).toFixed(1)} ${Y(S[0].p).toFixed(1)}`;
    for (let i = 1; i < S.length; i++) d += ` H${X(S[i].t).toFixed(1)} V${Y(S[i].p).toFixed(1)}`;
    const area = d + ` V${H - B} H${L} Z`;
    let grade = "";
    for (let i = 0; i < 4; i++) { const v = lo + (hi - lo) * i / 3, y = Y(v); grade += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="#262b35" stroke-width="1"/><text x="${L - 8}" y="${y + 4}" text-anchor="end" fill="#a3a9b7" font-size="12">${rs0(v)}</text>`; }
    let xs = ""; for (let i = 0; i < 4; i++) { const t = ini + (agora - ini) * i / 3; xs += `<text x="${X(t)}" y="${H - 8}" text-anchor="${i === 0 ? "start" : i === 3 ? "end" : "middle"}" fill="#a3a9b7" font-size="12">${agora - ini < 2 * dia ? hh(t) + (i === 0 ? " " + dd(t) : "") : dd(t)}</text>`; }
    $("graf").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico do histórico de preços"><defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34d399" stop-opacity=".35"/><stop offset="1" stop-color="#34d399" stop-opacity="0"/></linearGradient></defs>${grade}${xs}<path d="${area}" fill="url(#gf)"/><path d="${d}" fill="none" stroke="#34d399" stroke-width="3" stroke-linejoin="round"/><line id="gv" y1="${T}" y2="${H - B}" stroke="#34d399" stroke-dasharray="4 4" style="display:none"/><circle id="gp" r="6" fill="#fff" stroke="#34d399" stroke-width="3" cx="${X(agora)}" cy="${Y(S[S.length - 1].p)}"/><rect id="gr" x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="transparent"/></svg>`;
    const svg = $("graf").firstChild, dica = $("dica");
    const move = e => {
      const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W, t = ini + Math.min(1, Math.max(0, (px - L) / (W - L - R))) * (agora - ini), v = valEm(t);
      const gv = svg.querySelector("#gv"), gp = svg.querySelector("#gp"); gv.setAttribute("x1", X(t)); gv.setAttribute("x2", X(t)); gv.style.display = ""; gp.setAttribute("cx", X(t)); gp.setAttribute("cy", Y(v));
      dica.style.display = "block"; dica.innerHTML = `${reais(v)}<small>${dd(t)}, ${hh(t)}</small>`;
      const gr = svg.parentNode.parentNode.getBoundingClientRect(); dica.style.left = (e.clientX - gr.left) + "px"; dica.style.top = (r.top - gr.top + Y(v) / H * r.height) + "px";
    };
    svg.addEventListener("pointermove", move); svg.addEventListener("pointerleave", () => { dica.style.display = "none"; });
  }
  box.querySelector("#periodos").addEventListener("click", e => { const b = e.target.closest("[data-hper]"); if (!b) return; per = b.dataset.hper; $$("#periodos .chip").forEach(c => c.setAttribute("aria-pressed", c === b)); desenha(); });
  desenha();
}

/* ---------- alertas (guardados neste navegador) ---------- */
function casa(a, o) { const n = semAcento(o.nome + " " + o.loja); return a.termo.split(/\s+/).filter(Boolean).every(t => n.includes(semAcento(t))) && (!a.max || (o.preco != null && o.preco <= a.max)); }
function achadosDosAlertas() {
  const mapa = new Map();
  alertas.forEach(a => ofertas.forEach(o => { if (casa(a, o)) mapa.set(chave(o), o); }));
  return [...mapa.values()].sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em));
}
function novosDosAlertas() { return achadosDosAlertas().filter(o => !avisados.has(chave(o)) && alertas.some(a => casa(a, o) && new Date(o.criado_em) > new Date(a.criado))); }
function atualizaAlertas(avisar) {
  const novos = novosDosAlertas(), b = $("n-alertas"); b.hidden = !novos.length; b.textContent = novos.length;
  if (avisar && novos.length) {
    const fresh = novos.filter(o => !avisados.has("n:" + chave(o)));
    if (fresh.length) {
      aviso(`${fresh.length} ${fresh.length === 1 ? "oferta nova" : "ofertas novas"} nos seus alertas`);
      fresh.forEach(o => avisados.add("n:" + chave(o))); gravar_ls("pp_avisados", [...avisados]);
      if ("Notification" in window && Notification.permission === "granted") try { new Notification("PingPromoBR: " + fresh[0].nome.slice(0, 60), { body: reais(fresh[0].preco) + " · " + fresh[0].loja, icon: "logo.png" }); } catch (_) {}
    }
  }
  $("al-lista").innerHTML = alertas.map(a => `<li><span>${esc(a.termo)}<small>${a.max ? "até " + reais(a.max) : "qualquer preço"}</small></span><button type="button" data-al-del="${esc(a.id)}">Remover</button></li>`).join("") || `<li><span style="color:var(--suave)">Você ainda não tem alertas.</span></li>`;
  const ach = achadosDosAlertas().slice(0, 8);
  $("al-achados").innerHTML = ach.length ? `<h3>Ofertas que combinam agora</h3>` + ach.map(o => `<a class="achado" href="${hrefOferta(o)}" data-fecha-al>${seguro(o.imagem) ? `<img src="${esc(o.imagem)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<span>${esc(o.nome)}<b>${precoDe(o)}</b></span></a>`).join("") : "";
}
function abrirAlertas(abrir, preencher) {
  $("al").classList.toggle("aberto", abrir);
  if (abrir) {
    if (preencher) { $("al-termo").value = preencher.termo; $("al-max").value = preencher.max || ""; }
    novosDosAlertas().forEach(o => avisados.add(chave(o))); gravar_ls("pp_avisados", [...avisados]); atualizaAlertas(false);
    $("al-notif").hidden = !("Notification" in window) || Notification.permission !== "default";
    setTimeout(() => $("al-termo").focus(), 250);
  }
}
$("al-form").addEventListener("submit", e => {
  e.preventDefault();
  const termo = $("al-termo").value.trim(), max = Number($("al-max").value) || 0; if (!termo) return;
  alertas.push({ id: String(Date.now()), termo, max, criado: new Date().toISOString() }); gravar_ls("pp_alertas", alertas);
  $("al-termo").value = ""; $("al-max").value = ""; atualizaAlertas(false); aviso("Alerta criado");
});
$("al-notif").onclick = () => { Notification.requestPermission().then(r => { $("al-notif").hidden = true; aviso(r === "granted" ? "Avisos do navegador ativados" : "Avisos não ativados"); }); };
$("al-fechar").onclick = () => abrirAlertas(false);
$("btn-alertas").onclick = () => abrirAlertas(!$("al").classList.contains("aberto"));
$("r-alerta").onclick = () => abrirAlertas(true);
function termoDe(o) { return semAcento(o.nome).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 2 && !/^(para|com|sem|kit|novo|original)$/.test(w)).slice(0, 3).join(" "); }

/* ---------- rotas e render geral ---------- */
// Cada tela tem endereço de verdade (History API, sem #):
//   /  /cupons  /maiores-descontos  /novidades  /loja/<loja>  /categoria/<cat>/<sub>  /catalogo/<cat>/<sub>  /oferta/<id>
// Filtros e busca vão na query (?q=rtx&preco-max=2000&pagina=2), então dá pra copiar o link e o voltar/avançar funciona.
// As páginas fixas (/p/<produto>/, /p/c/...) são outro HTML: lá os links abrem normalmente (sem SPA).
const FIXA = !!(PRODUTO || window.PAGINA_FIXA);
const ORD = { recentes: "recentes", desconto: "maior-desconto", menor: "menor-preco", maior: "maior-preco" };
const ORD_R = Object.fromEntries(Object.entries(ORD).map(([a, b]) => [b, a]));
let novid = false, idAtual = null, urlModo = "push";
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
const catPorSlug = s => (TAXO.find(t => slugCat(t.cat) === s) || {}).cat || "";
const subPorSlug = (c, s) => ((TAXO.find(t => t.cat === c) || {}).subs || []).find(x => slugCat(x) === s) || "";
const lojaPorSlug = s => !s ? "" : [...LOJAS, ...Object.keys(contagens("loja")), ...Object.keys(MARCAS)].map(l => CANON[semAcento(l)] || l).find(l => slugCat(l) === slugCat(s)) || "";
const numUrl = v => v == null || v === "" || isNaN(+v) ? null : Math.max(0, +v);
function urlDe(over) {
  const s = Object.assign({ rota: rotaAtual === "fixa" ? "ofertas" : rotaAtual, fonte, q: q.trim(), loja: lojaAtiva, cat: catAtiva, sub: subAtiva, ordem, soCupom, soSalvos,
    cupom: cupomFiltro, pagina, paginaC, lojaCup, marca: marcaAtiva, soAtiva, soVarias, min: precoMin, max: precoMax, desc: descMin, hoje: soHoje, novid, id: idAtual }, over);
  const sp = new URLSearchParams(); let p = "/";
  if (s.rota === "oferta") return "/oferta/" + encodeURIComponent(s.id || "");
  if (s.rota === "cupons") {
    p = "/cupons"; if (s.lojaCup) sp.set("loja", slugCat(s.lojaCup)); if (s.q) sp.set("q", s.q); if (s.paginaC > 1) sp.set("pagina", s.paginaC);
  } else {
    const cs = s.cat ? "/" + slugCat(s.cat) + (s.sub ? "/" + slugCat(s.sub) : "") : "";
    let ordPadrao = "recentes", lojaNoCaminho = false;
    if (s.fonte === "catalogo") p = "/catalogo" + cs;
    else if (s.cat) p = "/categoria" + cs;
    else if (s.loja) { p = "/loja/" + slugCat(s.loja); lojaNoCaminho = true; }
    else if (s.ordem === "desconto") { p = "/maiores-descontos"; ordPadrao = "desconto"; }
    else if (s.novid && s.ordem === "recentes") p = "/novidades";
    if (s.loja && !lojaNoCaminho) sp.set("loja", slugCat(s.loja));
    if (s.q) sp.set("q", s.q);
    if (s.ordem !== ordPadrao) sp.set("ordem", ORD[s.ordem]);
    if (s.marca) sp.set("marca", s.marca);
    if (s.cupom) sp.set("cupom", s.cupom);
    if (s.soCupom) sp.set("com-cupom", "1");
    if (s.soSalvos) sp.set("salvos", "1");
    if (s.min != null) sp.set("preco-min", s.min);
    if (s.max != null) sp.set("preco-max", s.max);
    if (s.desc) sp.set("desconto-min", s.desc);
    if (s.fonte === "catalogo") { if (s.soAtiva) sp.set("em-oferta", "1"); if (s.soVarias) sp.set("varias-lojas", "1"); }
    else if (s.hoje) sp.set("hoje", "1");
    if (s.pagina > 1) sp.set("pagina", s.pagina);
  }
  const t = sp.toString(); return p + (t ? "?" + t : "");
}
// endereço -> estado (o endereço é quem manda)
function lerUrl() {
  const sp = new URLSearchParams(location.search);
  const seg = location.pathname.split("/").filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch (_) { return x; } });
  const [a, b, c] = seg;
  if (a === "oferta" && b) { idAtual = seg.slice(1).join("/"); return { r: "oferta", f: fonte }; }
  q = sp.get("q") || ""; $("busca").value = q; $("busca").parentNode.classList.toggle("tem", !!q);
  if (a === "cupons") { lojaCup = lojaPorSlug(sp.get("loja")); paginaC = Math.max(1, parseInt(sp.get("pagina")) || 1); return { r: "cupons", f: "ofertas" }; }
  let f = "ofertas"; novid = false; ordem = "recentes"; catAtiva = subAtiva = lojaAtiva = "";
  if (a === "catalogo" || a === "categoria") { f = a === "catalogo" ? "catalogo" : "ofertas"; catAtiva = catPorSlug(b || ""); subAtiva = catAtiva ? subPorSlug(catAtiva, c || "") : ""; }
  else if (a === "loja") lojaAtiva = lojaPorSlug(b);
  else if (a === "maiores-descontos") ordem = "desconto";
  else if (a === "novidades") novid = true;
  if (sp.get("loja")) lojaAtiva = lojaPorSlug(sp.get("loja"));
  if (ORD_R[sp.get("ordem")]) ordem = ORD_R[sp.get("ordem")];
  marcaAtiva = sp.get("marca") || ""; cupomFiltro = sp.get("cupom") || "";
  soCupom = sp.has("com-cupom"); soSalvos = sp.has("salvos"); soHoje = sp.has("hoje"); soAtiva = sp.has("em-oferta"); soVarias = sp.has("varias-lojas");
  precoMin = numUrl(sp.get("preco-min")); precoMax = numUrl(sp.get("preco-max")); descMin = Math.max(0, parseInt(sp.get("desconto-min")) || 0);
  pagina = Math.max(1, parseInt(sp.get("pagina")) || 1);
  return { r: "ofertas", f };
}
// links antigos com # (#ofertas, #cupons, #catalogo/Hardware/..., #oferta/<id>): troca pelo endereço novo
function hashAntigo() {
  const h = location.hash; if (!h || h === "#") return false;
  let u = null;
  if (h.startsWith("#ofertas")) u = "/";
  else if (h.startsWith("#cupons")) u = "/cupons";
  else if (h.startsWith("#oferta/")) u = "/oferta/" + h.slice(8);
  else if (h.startsWith("#catalogo")) { const [, c, sb] = h.split("/").map(x => { try { return decodeURIComponent(x || ""); } catch (_) { return x || ""; } }); u = "/catalogo" + (c ? "/" + slugCat(c) + (sb ? "/" + slugCat(sb) : "") : ""); }
  if (u == null) return false;
  if (FIXA) { location.replace(u); return true; }
  history.replaceState(history.state, "", u); return false;
}
function tituloAtual() {
  if (rotaAtual === "cupons") return "Cupons de desconto · PingPromoBR";
  const nome = subAtiva || catAtiva;
  if (fonte === "catalogo") return (nome ? nome + " · " : "") + "Catálogo de produtos · PingPromoBR";
  if (nome) return nome + ": ofertas de hoje · PingPromoBR";
  if (lojaAtiva) return "Ofertas " + lojaAtiva + " · PingPromoBR";
  if (ordem === "desconto") return "Maiores descontos de hoje · PingPromoBR";
  if (novid) return "Ofertas novas · PingPromoBR";
  return "PingPromoBR · Ofertas e cupons do dia";
}
const guardaY = () => { try { history.replaceState(Object.assign({}, history.state, { y: scrollY }), ""); } catch (_) {} };
// estado -> endereço (depois de cada render das listas)
// endereço que cada atalho abre (o mesmo que o clique faz): categoria, loja, maiores descontos/novidades
const hrefCat = (c, sb) => urlDe({ rota: "ofertas", cat: c, sub: sb || "", pagina: 1 });
const hrefLoja = (l, alterna) => urlDe({ rota: "ofertas", loja: alterna && lojaAtiva === l ? "" : l, pagina: 1 });
const hrefTop = t => urlDe({ rota: "ofertas", ordem: t, novid: t === "recentes", cat: "", sub: "", pagina: 1 });
function atualizaHrefs() {
  $$("a[data-cat]").forEach(a => { a.href = hrefCat(a.dataset.cat, a.dataset.sub); });
  $$("a[data-loja]").forEach(a => { a.href = hrefLoja(a.dataset.loja, a.classList.contains("marca")); });
  $$("a[data-top]").forEach(a => { a.href = hrefTop(a.dataset.top); });
}
function sincUrl() {
  atualizaHrefs();
  if (FIXA || (rotaAtual !== "ofertas" && rotaAtual !== "cupons")) return;
  document.title = tituloAtual();
  const u = urlDe(), atual = location.pathname + location.search;
  const can = document.querySelector('link[rel="canonical"]'); if (can) can.href = location.origin + u.split("?")[0];
  if (u === atual) return;
  // só a busca mudou (digitando): troca o endereço sem criar um passo novo no voltar
  const semQ = x => { const [p, t = ""] = x.split("?"), sp = new URLSearchParams(t), v = sp.get("q") || ""; sp.delete("q"); sp.delete("pagina"); return [p + "?" + sp, v]; };
  const [ua, qa] = semQ(atual), [un, qn] = semQ(u);
  if (urlModo === "replace" || (ua === un && qa && qn)) history.replaceState(history.state, "", u);
  else { guardaY(); history.pushState(null, "", u); }
}
function render() { if (rotaAtual === "cupons") renderCupons(); else if (rotaAtual === "ofertas") renderOfertas(); sincUrl(); }
function rota(pop) {
  const anterior = rotaAtual; let r, id = null;
  if (FIXA) { r = PRODUTO ? "oferta" : "fixa"; id = idProduto(); }
  else {
    const x = lerUrl(); r = x.r; id = idAtual; fonte = x.f;
    if (fonte === "catalogo" && !CATALOGO) carregarCatalogo().then(() => { if (fonte === "catalogo" && rotaAtual === "ofertas") { urlModo = "replace"; render(); urlModo = "push"; } });
  }
  if (anterior === "ofertas" && r !== "ofertas") yLista = scrollY;
  rotaAtual = r; fecharMenus(); gaveta(false); if (r !== "ofertas") document.body.classList.remove("buscando");
  $("v-ofertas").hidden = r !== "ofertas"; $("v-cupons").hidden = r !== "cupons"; $("v-oferta").hidden = r !== "oferta" && r !== "fixa";
  $$("[data-rota]").forEach(a => a.classList.toggle("ativo", a.dataset.rota === r));
  urlModo = "replace";
  if (r === "fixa") {} else if (r === "oferta") renderOferta(id); else render();
  urlModo = "push";
  observar();
  const y = pop && history.state && history.state.y;
  if (y != null && pop) requestAnimationFrame(() => scrollTo({ top: y }));
  else if (r === "ofertas" && anterior !== "ofertas") requestAnimationFrame(() => scrollTo({ top: yLista })); else if (r !== "ofertas") scrollTo({ top: 0 });
  medirTopo();
}
// vai para um endereço do site (nas páginas fixas, carrega a página de verdade)
function ir(url) {
  if (FIXA) { location.href = url; return; }
  if (url !== location.pathname + location.search) { guardaY(); history.pushState(null, "", url); }
  rota();
}
addEventListener("popstate", () => { hashAntigo(); rota(true); });
addEventListener("hashchange", () => { if (!hashAntigo()) rota(); });
// links internos (<a href="/cupons">, "/catalogo/hardware", "/oferta/..."): troca de tela sem recarregar.
// Ctrl/Cmd/Shift/botão do meio continuam abrindo em outra aba com o endereço certo.
const ROTAS_APP = /^\/(cupons|maiores-descontos|novidades|catalogo|categoria|loja|oferta)?(\/|$)/;
document.addEventListener("click", e => {
  if (FIXA || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest("a[href]"); if (!a || a.matches("[data-home],[data-top],[data-cat],[data-loja]") || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
  const u = new URL(a.href, location.href); if (u.origin !== location.origin || !ROTAS_APP.test(u.pathname) || /\.\w+$/.test(u.pathname)) return;
  e.preventDefault(); const doMega = !!a.closest("#mega"); fecharMenus(); gaveta(false);
  ir(u.pathname.replace(/(.)\/+$/, "$1") + u.search);
  if (doMega) irLista();
});
function irLista() { setTimeout(() => $("lista").scrollIntoView({ behavior: reduz ? "auto" : "smooth" }), 40); }
function paraOfertas(rolar) { if (rotaAtual !== "ofertas") { yLista = 0; ir(urlDe({ rota: "ofertas" })); } else render(); if (rolar) irLista(); }
function home() {
  q = ""; $("busca").value = ""; $("busca").parentNode.classList.remove("tem");
  catAtiva = subAtiva = lojaAtiva = cupomFiltro = ""; soCupom = soSalvos = soHoje = false; precoMin = precoMax = null; descMin = 0; ordem = "recentes"; novid = false; pagina = 1; yLista = 0;
  ir("/");
  scrollTo({ top: 0, behavior: reduz ? "auto" : "smooth" });
}

/* ---------- sugestões da busca ---------- */
let sugIdx = -1;
function fecharSug() { $("sug").hidden = true; sugIdx = -1; }
function montarSug() {
  const nq = semAcento(q.trim()); if (nq.length < 2) return fecharSug();
  const termos = nq.split(/\s+/).filter(Boolean), bate = t => { const ps = t.split(/[^a-z0-9]+/); return termos.every(w => ps.some(x => x.startsWith(w))); };
  const prods = ofertas.filter(o => o._rep && bate(semAcento(o.nome + " " + o.loja))).sort((a, b) => (b.desconto || 0) - (a.desconto || 0)).slice(0, 6);
  const cats = [...new Set(ofertas.filter(o => bate(semAcento(o._cat + " " + o._sub))).map(o => o._sub ? o._cat + "|" + o._sub : o._cat + "|"))].slice(0, 3);
  const lojas = lojasLista().filter(([l]) => bate(semAcento(l))).slice(0, 3);
  if (!prods.length && !cats.length && !lojas.length) { $("sug").innerHTML = `<h4>Nada com "${esc(q.trim())}" agora</h4><button type="button" data-abrir-alertas>Criar alerta para quando aparecer</button>`; $("sug").hidden = false; return; }
  $("sug").innerHTML = (lojas.length ? `<h4>Lojas</h4>` + lojas.map(([l, n]) => `<button type="button" class="it" data-loja="${esc(l)}">${bol(l)}<span class="n">${esc(l)}</span><small>${n}</small></button>`).join("") : "")
    + (cats.length ? `<h4>Departamentos</h4>` + cats.map(c => { const [a, b] = c.split("|"); return `<button type="button" class="it" data-cat="${esc(a)}" data-sub="${esc(b)}"><span class="n">${esc(b || a)}${b ? ` <small style="color:var(--suave)">em ${esc(a)}</small>` : ""}</span></button>`; }).join("") : "")
    + (prods.length ? `<h4>Produtos</h4>` + prods.map(o => `<a class="it" href="${hrefOferta(o)}">${seguro(o.imagem) ? `<img src="${esc(seguro(o.imagem))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">` : bol(o.loja)}<span class="n">${esc(o.nome)}</span><b>${o.preco != null ? reais(o.preco) : ""}</b></a>`).join("") : "")
    + `<button type="button" class="todos" data-ver-tudo>Ver todos os resultados de "${esc(q.trim())}"</button>`;
  $("sug").hidden = false;
}
$("busca").addEventListener("input", () => { if (document.activeElement === $("busca")) montarSug(); });
$("busca").addEventListener("focus", () => { if (q.trim().length >= 2) montarSug(); });
$("busca").addEventListener("keydown", e => {
  const its = $$("#sug .it, #sug .todos"); if ($("sug").hidden || !its.length) { if (e.key === "Enter") fecharSug(); return; }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sugIdx = (sugIdx + (e.key === "ArrowDown" ? 1 : -1) + its.length) % its.length; its.forEach((x, i) => x.classList.toggle("on", i === sugIdx)); its[sugIdx].scrollIntoView({ block: "nearest" }); }
  else if (e.key === "Enter") { if (sugIdx >= 0) { e.preventDefault(); its[sugIdx].click(); } fecharSug(); }
  else if (e.key === "Escape") fecharSug();
});
document.addEventListener("click", e => { if (!e.target.closest(".busca")) fecharSug(); else if (e.target.closest("#sug a, #sug button")) setTimeout(fecharSug, 0); if (e.target.closest("[data-ver-tudo]")) { pagina = 1; paraOfertas(true); } }, true);

/* ---------- configuração do site (painel) e modos de época ---------- */
async function lerConfig() {
  try { const r = await fetch(REST + "/site_config?select=dados&id=eq.1", { headers: { apikey: CHAVE_PUBLICA }, cache: "no-store" }); if (r.ok) { const l = await r.json(); CFG = (l[0] && l[0].dados) || {}; } } catch (_) { CFG = {}; }
  aplicarConfig();
}
const ICO_MODO = {
  natal: '<path d="M12 2l3 5h-2l3 5h-2l4 6H6l4-6H8l3-5H9z"/><path d="M12 18v4"/>',
  "ano-novo": '<path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.5 2.5M16.5 16.5L19 19M5 19l2.5-2.5M16.5 7.5L19 5"/><circle cx="12" cy="12" r="2.5"/>',
  carnaval: '<path d="M3 8c3-2 6-2 9 0 3-2 6-2 9 0-1 6-4 9-9 9S4 14 3 8z"/><circle cx="8" cy="10" r="1"/><circle cx="16" cy="10" r="1"/>',
  pascoa: '<path d="M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11z"/><path d="M6 13l3-2 3 2 3-2 3 2"/>',
  maes: '<path d="M12 21s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/>',
  namorados: '<path d="M12 21s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/>',
  pais: '<path d="M8 3l4 3 4-3 3 4-3 2v12H8V9L5 7z"/>',
  criancas: '<circle cx="12" cy="9" r="5"/><path d="M12 14v8M9 18h6"/>',
  "11-11": '<path d="M6 6h15l-1.5 9h-12zM6 6L5 2H2"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
  "black-friday": '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  consumidor: '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  "volta-aulas": '<path d="M4 19V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM8 7h6"/>'
};
let fxRaf = 0;
function efeitoHero(m) {
  cancelAnimationFrame(fxRaf); let cv = $("hero-fx");
  if (!m || CFG.efeitos === false || reduz) { if (cv) cv.remove(); return; }
  if (!cv) { cv = document.createElement("canvas"); cv.id = "hero-fx"; $("hero").appendChild(cv); }
  const ctx = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
  const tam = () => { cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; };
  tam(); addEventListener("resize", tam);
  const tipo = { natal: "neve", "ano-novo": "brilho", carnaval: "confete", maes: "coracao", namorados: "coracao", "black-friday": "brilho" }[m.id] || "brilho";
  const cores = [m.cor, m.cor2, "#ffffff"], N = tipo === "neve" ? 70 : tipo === "confete" ? 45 : 28;
  const ps = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), r: Math.random(), v: .2 + Math.random() * .8, f: Math.random() * 6.28, c: cores[Math.floor(Math.random() * cores.length)] }));
  const coracao = (x, y, s) => { ctx.beginPath(); ctx.moveTo(x, y + s * .3); ctx.bezierCurveTo(x, y, x - s * .5, y, x - s * .5, y + s * .3); ctx.bezierCurveTo(x - s * .5, y + s * .6, x, y + s * .8, x, y + s); ctx.bezierCurveTo(x, y + s * .8, x + s * .5, y + s * .6, x + s * .5, y + s * .3); ctx.bezierCurveTo(x + s * .5, y, x, y, x, y + s * .3); ctx.fill(); };
  let t0 = performance.now();
  (function quadro(t) {
    const dt = Math.min(50, t - t0) / 16; t0 = t; const W = cv.width, H = cv.height; ctx.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.f += .03 * dt;
      if (tipo === "neve") { p.y += .0016 * p.v * dt; p.x += Math.sin(p.f) * .0004 * dt; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); }
        ctx.globalAlpha = .25 + p.r * .55; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(p.x * W, p.y * H, (1 + p.r * 2.4) * dpr, 0, 6.28); ctx.fill(); }
      else if (tipo === "confete") { p.y += .002 * p.v * dt; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); }
        ctx.save(); ctx.globalAlpha = .7; ctx.fillStyle = p.c; ctx.translate(p.x * W, p.y * H); ctx.rotate(p.f); ctx.fillRect(-3 * dpr, -1.5 * dpr, 6 * dpr * (.5 + Math.abs(Math.sin(p.f))), 3 * dpr); ctx.restore(); }
      else if (tipo === "coracao") { p.y -= .0012 * p.v * dt; p.x += Math.sin(p.f) * .0003 * dt; if (p.y < -.05) { p.y = 1.05; p.x = Math.random(); }
        ctx.globalAlpha = .18 + p.r * .35; ctx.fillStyle = p.c; coracao(p.x * W, p.y * H, (8 + p.r * 10) * dpr); }
      else { const a = Math.max(0, Math.sin(p.f * (.6 + p.r))); if (a < .02 && Math.random() < .02) { p.x = Math.random(); p.y = Math.random(); }
        const r = (1.5 + p.r * 3) * dpr * a, x = p.x * W, y = p.y * H; ctx.globalAlpha = .85 * a; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.moveTo(x, y - r * 2.2); ctx.quadraticCurveTo(x, y, x + r * 2.2, y); ctx.quadraticCurveTo(x, y, x, y + r * 2.2); ctx.quadraticCurveTo(x, y, x - r * 2.2, y); ctx.quadraticCurveTo(x, y, x, y - r * 2.2); ctx.fill(); }
    }
    ctx.globalAlpha = 1; fxRaf = requestAnimationFrame(quadro);
  })(t0);
}
function aplicarConfig() {
  const L = CFG.links || {};
  for (const k of ["wa", "tg", "dc", "ig", "th"]) if (seguro(L[k])) LINKS[k] = L[k];
  ["b-wa","r-wa","c-wa"].forEach(i => $(i).href = LINKS.wa); ["r-tg","c-tg"].forEach(i => $(i).href = LINKS.tg); ["r-dc","c-dc"].forEach(i => $(i).href = LINKS.dc); ["r-ig","c-ig"].forEach(i => { if ($(i)) $(i).href = LINKS.ig; }); ["r-th","c-th"].forEach(i => { if ($(i)) $(i).href = LINKS.th; });
  [["c-tt", L.tt]].forEach(([i, u]) => { $(i).hidden = !seguro(u); if (seguro(u)) $(i).href = u; });
  MODO = window.PPModos ? PPModos.escolher(CFG) : null;
  const html = document.documentElement;
  if (MODO) { html.dataset.modo = MODO.id; html.style.setProperty("--modo", MODO.cor); html.style.setProperty("--modo2", MODO.cor2); if (MODO.escuro) html.dataset.escuro = "1"; else delete html.dataset.escuro; if (MODO.arco) html.dataset.arco = "1"; else delete html.dataset.arco; }
  else { delete html.dataset.modo; delete html.dataset.escuro; delete html.dataset.arco; }
  const faixa = ((CFG.faixa || "").trim() || (MODO ? MODO.faixa : "")).replace(/^[^\p{L}\p{N}]+/u, "");
  const ico = MODO && ICO_MODO[MODO.id] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO_MODO[MODO.id]}</svg>` : "";
  const [t1, ...t2] = faixa.split(":");
  $("faixa-modo").innerHTML = faixa ? `${ico}<span>${t2.length ? `<b>${esc(t1)}</b>:${esc(t2.join(":"))}` : esc(faixa)}</span>` : "";
  $("faixa-modo").hidden = !faixa || CFG.faixaOff === true;
  efeitoHero(MODO);
  medirTopo();
}

/* ---------- eventos ---------- */
let td;
$("busca").addEventListener("input", e => { q = e.target.value; $("busca").parentNode.classList.toggle("tem", !!q); clearTimeout(td); td = setTimeout(() => { pagina = 1; paginaC = 1; if (FIXA) return; if (rotaAtual === "oferta") ir(urlDe({ rota: "ofertas" })); else render(); }, 140); });
$("busca").addEventListener("keydown", e => { if (e.key !== "Enter") return; if (FIXA) { if (!$$("#sug .on").length) location.href = urlDe({ rota: "ofertas", fonte: "ofertas", q: $("busca").value.trim(), pagina: 1 }); } else if (rotaAtual === "ofertas") irLista(); });
$("limpar").onclick = () => { $("busca").value = ""; q = ""; $("busca").parentNode.classList.remove("tem"); pagina = paginaC = 1; render(); $("busca").focus(); };
addEventListener("keydown", e => { if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); $("busca").focus(); } if (e.key === "Escape") { fecharMenus(); gaveta(false); abrirAlertas(false); } });
$("menu-btn").onclick = () => gaveta(true);
$("gaveta-fundo").onclick = () => gaveta(false);
$("btn-dep").onclick = e => { e.stopPropagation(); abrirMega(!$("mega").classList.contains("aberto")); };
$("fundo-mega").onclick = () => abrirMega(false);
$("mega-l").addEventListener("pointerover", e => { const b = e.target.closest("[data-mc]"); if (b && b.dataset.mc !== megaCat) { megaCat = b.dataset.mc; montarMega(); } });
$("btn-salvos").onclick = () => { soSalvos = true; pagina = 1; paraOfertas(true); };
$$(".drop > button").forEach(b => b.addEventListener("click", e => { e.stopPropagation(); const d = b.parentNode, ab = d.classList.contains("aberto"); fecharMenus(); if (!ab) { d.classList.add("aberto"); b.setAttribute("aria-expanded", "true"); } }));
document.addEventListener("click", e => {
  const t = e.target; let el;
  if ((e.ctrlKey || e.metaKey || e.shiftKey) && t.closest("a[href]")) return; // abrir em outra aba: deixa o navegador
  if (!t.closest(".drop") && !t.closest("#mega") && !t.closest("#btn-dep")) fecharMenus();
  if ((el = t.closest("[data-home]"))) { e.preventDefault(); gaveta(false); home(); return; }
  if (t.closest("[data-fecha]")) gaveta(false);
  if (t.closest("[data-fecha-al]")) abrirAlertas(false);
  if (t.closest("[data-abrir-salvos]")) { gaveta(false); $("btn-salvos").click(); return; }
  if (t.closest("[data-abrir-alertas]")) { gaveta(false); abrirAlertas(true); return; }
  if ((el = t.closest("[data-limpar]"))) { q = ""; $("busca").value = ""; $("busca").parentNode.classList.remove("tem"); catAtiva = subAtiva = lojaAtiva = cupomFiltro = marcaAtiva = ""; soCupom = soSalvos = soHoje = soAtiva = soVarias = false; precoMin = precoMax = null; descMin = 0; pagina = 1; render(); return; }
  if ((el = t.closest("[data-top],[data-cat],[data-loja]")) && el.tagName === "A") e.preventDefault(); // atalhos com endereço: o clique troca a tela aqui
  if ((el = t.closest("[data-top]"))) { ordem = el.dataset.top; novid = ordem === "recentes"; pagina = 1; catAtiva = subAtiva = ""; paraOfertas(true); return; }
  if ((el = t.closest("[data-slide]"))) { irSlide(+el.dataset.slide); return; }
  if ((el = t.closest("[data-cupom]"))) { copiarTexto(el.dataset.cupom, `Cupom ${el.dataset.cupom} copiado`, el); return; }
  if ((el = t.closest("[data-copiar-link]"))) { copiarTexto(el.dataset.copiarLink, "Link copiado"); return; }
  if ((el = t.closest("[data-alerta-de]"))) { const o = ofertas.find(x => chave(x) === el.dataset.alertaDe); if (o) abrirAlertas(true, { termo: termoDe(o), max: Math.ceil(o.preco) }); return; }
  if ((el = t.closest("[data-al-del]"))) { alertas = alertas.filter(a => a.id !== el.dataset.alDel); gravar_ls("pp_alertas", alertas); atualizaAlertas(false); return; }
  if ((el = t.closest("[data-ver-cupom]"))) { cupomFiltro = el.dataset.verCupom; lojaAtiva = catAtiva = subAtiva = ""; soCupom = soSalvos = false; pagina = 1; paraOfertas(true); return; }
  if ((el = t.closest("[data-salvar]"))) {
    const k = el.dataset.salvar; if (salvos.has(k)) salvos.delete(k); else salvos.add(k); gravar_ls("pp_salvos", [...salvos]);
    el.classList.toggle("on", salvos.has(k)); el.setAttribute("aria-pressed", salvos.has(k));
    if (el.closest(".det-acoes")) el.innerHTML = `${coracaoSvg}${salvos.has(k) ? "Salvo" : "Salvar"}`;
    atualizaSalvos(true); if (soSalvos && !salvos.has(k) && rotaAtual === "ofertas") setTimeout(render, 350); return;
  }
  if ((el = t.closest("[data-loja]"))) { lojaAtiva = ((el.classList.contains("marca") || el.dataset.f) && lojaAtiva === el.dataset.loja) ? "" : el.dataset.loja; if (el.dataset.f) { pagina = 1; render(); return; } pagina = 1; fecharMenus(); gaveta(false); paraOfertas(true); return; }
  if ((el = t.closest("[data-cat]")) && el.dataset.f) { catAtiva = catAtiva === el.dataset.cat ? "" : el.dataset.cat; subAtiva = ""; pagina = 1; render(); return; }
  if ((el = t.closest("[data-cat]"))) { catAtiva = el.dataset.cat; subAtiva = el.dataset.sub || ""; pagina = 1; fecharMenus(); gaveta(false); paraOfertas($("lista").getBoundingClientRect().top < 0 || rotaAtual !== "ofertas" || !!el.closest("#mega,.miolo")); return; }
  if ((el = t.closest("[data-ordem]"))) { ordem = el.dataset.ordem; novid = false; pagina = 1; render(); return; }
  if ((el = t.closest("[data-vista]"))) { vista = el.dataset.vista; render(); return; }
  if ((el = t.closest("[data-lc]"))) { lojaCup = el.dataset.lc; paginaC = 1; render(); return; }
  if ((el = t.closest("[data-tira]"))) { const w = el.dataset.tira; if (w === "loja") lojaAtiva = ""; if (w === "cupom") cupomFiltro = ""; if (w === "cat") { catAtiva = ""; subAtiva = ""; } if (w === "sub") subAtiva = ""; if (w === "preco") precoMin = precoMax = null; if (w === "desc") descMin = 0; if (w === "hoje") soHoje = false; if (w === "marca") marcaAtiva = ""; if (w === "ativa") soAtiva = false; if (w === "varias") soVarias = false; if (w === "busca") { q = ""; $("busca").value = ""; $("busca").parentNode.classList.remove("tem"); } pagina = 1; render(); return; }
  if ((el = t.closest("[data-p]")) && !el.disabled) {
    const p = +el.dataset.p;
    if (el.closest("#pag-c")) { paginaC = p; render(); $("v-cupons").scrollIntoView({ behavior: reduz ? "auto" : "smooth" }); }
    else { pagina = p; render(); $("tool").scrollIntoView({ behavior: reduz ? "auto" : "smooth" }); }
    return;
  }
  if ((el = t.closest("[data-fp]"))) { const [a, b] = el.dataset.fp.split("|"); const na = a === "" ? null : +a, nb = b === "" ? null : +b; if (precoMin === na && precoMax === nb) precoMin = precoMax = null; else { precoMin = na; precoMax = nb; } pagina = 1; render(); return; }
  if ((el = t.closest("[data-fd]"))) { descMin = +el.dataset.fd; pagina = 1; render(); return; }
  if ((el = t.closest("[data-fx]"))) { const f = el.dataset.fx; if (f === "cupom") soCupom = !soCupom; else if (f === "ativa") soAtiva = !soAtiva; else if (f === "varias") soVarias = !soVarias; else soHoje = !soHoje; pagina = 1; render(); return; }
  if ((el = t.closest("[data-fsub]"))) { subAtiva = subAtiva === el.dataset.fsub ? "" : el.dataset.fsub; pagina = 1; render(); return; }
  if ((el = t.closest("[data-fmarca]"))) { marcaAtiva = marcaAtiva === el.dataset.fmarca ? "" : el.dataset.fmarca; pagina = 1; render(); return; }
  if (t.closest("#btn-filtros")) { $("filtros").classList.add("aberto"); return; }
  if (t.closest("[data-fecha-filtros]")) { $("filtros").classList.remove("aberto"); return; }
  if (t.closest("#so-cupom")) { soCupom = !soCupom; pagina = 1; render(); return; }
  if (t.closest("#so-salvos")) { soSalvos = !soSalvos; pagina = 1; render(); return; }
});
document.addEventListener("change", e => { if (e.target.id === "f-min" || e.target.id === "f-max") { const v = x => x.value === "" ? null : Math.max(0, Number(x.value)); precoMin = v($("f-min")); precoMax = v($("f-max")); pagina = 1; render(); } });
function atualizaSalvos(pulo) {
  const n = $("n-salvos"); n.hidden = !salvos.size; n.textContent = salvos.size;
  if (pulo) { const b = $("btn-salvos"); b.classList.remove("pula"); void b.offsetWidth; b.classList.add("pula"); }
  $("so-salvos").textContent = `Salvos${salvos.size ? " (" + salvos.size + ")" : ""}`;
}

/* ---------- carregar ---------- */
async function carregar(primeira) {
  await lerConfig();
  if (primeira) $("grade").innerHTML = '<div class="esq"></div>'.repeat(8);
  try { ofertas = await ler(); } catch (_) { if (primeira) ofertas = []; }
  juntarProduto();
  const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  $("atualizado").textContent = `Atualizado às ${hora}`;
  montarTicker(); montarLojasMenu(); montarMega(); montarGaveta(); montarHero(); renderNumeros(); renderMarcas(); renderCuponsAlta(); atualizaSalvos(false); atualizaAlertas(!primeira);
  if (primeira) { rota(); medirTopo(); } else if (rotaAtual === "oferta") renderOferta(idProduto() || idAtual); else render();
}
if (!hashAntigo()) carregar(true);
setInterval(() => carregar(false), 5 * 60 * 1000);
