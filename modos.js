/* PingPromo · modos de época (Natal, Ano Novo, Black Friday...). Usado pelo site e pelo painel.
   Cada modo tem uma janela de datas; no "automático", se dois caírem no mesmo dia, vale o de janela mais curta
   (ex.: o 12.12 aparece por 3 dias no meio do Natal e depois o Natal volta). Fora de todas as janelas o site fica normal. */
(function () {
  "use strict";
  const pascoa = a => { // domingo de Páscoa (algoritmo de Meeus)
    const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((c + 8) / 25), h = Math.floor((c - g + 1) / 3),
      i = (19 * b + c - e - h + 15) % 30, k = Math.floor(d / 4), l = d % 4, m = (32 + 2 * f + 2 * k - i - l) % 7, n = Math.floor((b + 11 * i + 22 * m) / 451),
      mes = Math.floor((i + m - 7 * n + 114) / 31), dia = ((i + m - 7 * n + 114) % 31) + 1;
    return new Date(a, mes - 1, dia);
  };
  const somaDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const nDomingo = (a, mes, n) => { const d = new Date(a, mes - 1, 1); d.setDate(1 + ((7 - d.getDay()) % 7) + 7 * (n - 1)); return d; };
  const blackFriday = a => { const d = new Date(a, 10, 1); d.setDate(1 + ((5 - d.getDay() + 7) % 7) + 21); return d; }; // 4ª sexta de novembro
  const D = (a, m, d) => new Date(a, m - 1, d);
  // janela(a) devolve [início, fim] (fim incluso) no ano a
  const LISTA = [
    { id: "carnaval", nome: "Especial Carnaval", faixa: "🎭 Ofertas de Carnaval: folia sem estourar o orçamento", cor: "#ff2fa8", cor2: "#ffd23f", deco: ["🎭", "🎉", "✨"], efeito: "sobe",
      janela: a => { const c = somaDias(pascoa(a), -47); return [somaDias(c, -10), somaDias(c, 1)]; } },
    { id: "pascoa", nome: "Especial Páscoa", faixa: "🐰 Páscoa com desconto: chocolate e presente pela metade do preço", cor: "#c084fc", cor2: "#fbbf24", deco: ["🐰", "🥚", "🍫"], efeito: "cai",
      janela: a => { const p = pascoa(a); return [somaDias(p, -12), p]; } },
    { id: "maes", nome: "Dia das Mães", faixa: "💐 Dia das Mães: presente bom, preço melhor ainda", cor: "#f472b6", cor2: "#fda4af", deco: ["💐", "💖", "🌷"], efeito: "cai",
      janela: a => { const d = nDomingo(a, 5, 2); return [somaDias(d, -14), d]; } },
    { id: "pais", nome: "Dia dos Pais", faixa: "👔 Dia dos Pais: ofertas pra acertar no presente", cor: "#38bdf8", cor2: "#b6f23d", deco: ["👔", "🎁", "🔧"], efeito: "cai",
      janela: a => { const d = nDomingo(a, 8, 2); return [somaDias(d, -14), d]; } },
    { id: "black-friday", nome: "Black Friday", faixa: "🖤 Black Friday PingPromo: só desconto de verdade, com histórico de preço", cor: "#b6f23d", cor2: "#111111", deco: ["🖤", "💸"], efeito: "sobe", escuro: true,
      janela: a => { const b = blackFriday(a); return [D(a, 11, 12), somaDias(b, 3)]; } }, // vai até a Cyber Monday
    { id: "natal", nome: "Especial Natal", faixa: "Natal PingPromo: presentes com os menores preços", cor: "#ef4444", cor2: "#22c55e", deco: ["❄", "❅", "❆"], efeito: "neve",
      janela: a => [D(a, 12, 1), D(a, 12, 25)] },
    { id: "ano-novo", nome: "Especial Ano Novo", faixa: "🎆 Ano novo, preço novo: comece o ano economizando", cor: "#ffd23f", cor2: "#ffffff", deco: ["✨", "🎆", "🥂"], efeito: "sobe",
      janela: a => [D(a, 12, 26), D(a + 1, 1, 6)] },
    { id: "volta-aulas", nome: "Volta às Aulas", faixa: "📚 Volta às aulas: material, mochila e notebook com desconto", cor: "#38bdf8", cor2: "#ffd23f", deco: ["📚", "✏️", "🎒"], efeito: "cai",
      janela: a => [D(a, 1, 7), D(a, 2, 20)] },
    { id: "consumidor", nome: "Semana do Consumidor", faixa: "🛍️ Semana do Consumidor: as lojas brigando pelo menor preço", cor: "#22d3ee", cor2: "#b6f23d", deco: ["🛍️", "🏷️"], efeito: "sobe",
      janela: a => [D(a, 3, 9), D(a, 3, 16)] },
    { id: "namorados", nome: "Dia dos Namorados", faixa: "💘 Dia dos Namorados: presente que cabe no bolso", cor: "#fb7185", cor2: "#f9a8d4", deco: ["💘", "💕", "🌹"], efeito: "sobe",
      janela: a => [D(a, 5, 28), D(a, 6, 12)] },
    { id: "criancas", nome: "Dia das Crianças", faixa: "🧸 Dia das Crianças: brinquedo e game com desconto", cor: "#fbbf24", cor2: "#38bdf8", deco: ["🧸", "🎈", "🎮"], efeito: "sobe",
      janela: a => [D(a, 9, 28), D(a, 10, 12)] }
  ];
  // datas duplas (1.1, 2.2 ... 12.12): 3 dias terminando no dia, na cor da campanha do mês
  const DUPLAS = [
    [1, "#e5e7eb", "#93c5fd", "Janeiro Branco"], [2, "#a855f7", "#fb923c", "Fevereiro Roxo e Laranja"], [3, "#c084fc", "#e9d5ff", "Março Lilás"],
    [4, "#3b82f6", "#93c5fd", "Abril Azul"], [5, "#facc15", "#fef08a", "Maio Amarelo"], [6, "#ef4444", "#8b5cf6", "Orgulho LGBT+", true],
    [7, "#22c55e", "#86efac", "Julho Verde"], [8, "#f59e0b", "#fde68a", "Agosto Dourado"], [9, "#eab308", "#fde047", "Setembro Amarelo"],
    [10, "#ec4899", "#f9a8d4", "Outubro Rosa"], [11, "#2563eb", "#60a5fa", "Novembro Azul"], [12, "#dc2626", "#f87171", "Dezembro Vermelho"]];
  DUPLAS.forEach(([n, cor, cor2, campanha, arco]) => LISTA.push({ id: n + "-" + n, nome: `Promoção ${n}.${n}`, campanha, cor, cor2, arco: !!arco, deco: arco ? ["🏳️‍🌈", "🛒", "💥"] : ["🛒", "💥"], efeito: "sobe", dupla: true,
    faixa: n === 11 ? "🛒 11.11: o maior dia de ofertas da AliExpress e da Shopee" : `🛒 ${n}.${n}: dia de ofertas em dobro na Shopee, AliExpress e Mercado Livre`,
    janela: a => [D(a, n, Math.max(1, n - 2)), D(a, n, n)] }));
  const dias = m => { const a = new Date().getFullYear(), [i, f] = m.janela(a); return (f - i) / 864e5; };
  function noDia(m, hoje) {
    const h = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    for (const a of [h.getFullYear() - 1, h.getFullYear()]) { const [i, f] = m.janela(a); if (h >= i && h <= f) return true; }
    return false;
  }
  function automatico(hoje = new Date()) { const l = LISTA.filter(m => noDia(m, hoje)); return l.length ? l.sort((x, y) => dias(x) - dias(y))[0] : null; }
  // o ano inteiro em pedaços: [{modo (ou null = site normal), ini, fim}]
  function calendario(a = new Date().getFullYear()) {
    const out = []; let d = new Date(a, 0, 1);
    while (d.getFullYear() === a) { const m = automatico(d), ult = out[out.length - 1];
      if (ult && ult.modo === m) ult.fim = new Date(d); else out.push({ modo: m, ini: new Date(d), fim: new Date(d) });
      d = somaDias(d, 1); }
    return out;
  }
  const inicio = (m, a = new Date().getFullYear()) => m.janela(a)[0];
  function escolher(cfg, hoje = new Date()) { // cfg.modo: "auto" | "nenhum" | id
    const v = (cfg && cfg.modo) || "auto";
    if (v === "nenhum") return null;
    return v === "auto" ? automatico(hoje) : (LISTA.find(m => m.id === v) || null);
  }
  function quando(m, a = new Date().getFullYear()) { const f = d => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }); const [i, j] = m.janela(a); return `${f(i)} a ${f(j)}`; }
  const ordenados = (a = new Date().getFullYear()) => [...LISTA].sort((x, y) => inicio(x, a) - inicio(y, a));
  window.PPModos = { LISTA, automatico, escolher, quando, calendario, ordenados };
})();
