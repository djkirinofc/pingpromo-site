// Aprende categorias sozinho (roda no GitHub Action depois do gerar.py, toda hora).
// 1) Classifica todo o catalogo com as REGRAS do site.js.
// 2) Olha as palavras dos produtos que as regras acertaram e guarda, pra cada palavra, a categoria em que ela
//    quase sempre aparece (ex.: "invicta" -> Relogios, "colgate" -> Higiene). Isso vai pro p/vocab.json.
// 3) O site usa esse vocabulario pros produtos que nenhuma regra pegou, em vez de jogar em "Outros".
// 4) O que nem assim achou categoria vai pro p/sem-categoria.json (lista pra criar regra nova depois).
const fs = require("fs");
const path = require("path");
const raiz = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(raiz, "site.js"), "utf8");
const ini = src.indexOf("const semAcento"), fimSA = src.indexOf("\n", ini);
const a = src.indexOf("/* ---------- categorias detalhadas"), b = src.indexOf("/* ---------- estado");
const { classificar, palavrasVocab, aplicarVocab } = new Function(
  src.slice(ini, fimSA) + "\nlet VOCAB = null;\n" + src.slice(a, b) +
  "\nreturn { classificar, palavrasVocab, aplicarVocab: (o, v) => { VOCAB = v; const r = usarVocab(o, null); VOCAB = null; return r; } };")();

const catalogo = JSON.parse(fs.readFileSync(path.join(raiz, "p", "busca.json"), "utf8"));
const itens = catalogo.map(p => { const o = { nome: p.n, categoria: p.c }; classificar(o); return o; });

// conta, pra cada palavra, em quais categorias/sub ela aparece (so produtos que uma REGRA classificou)
const conta = new Map();
for (const o of itens) {
  if (!o._regra) continue;
  const rot = o._cat + "|" + (o._sub || "");
  for (const p of new Set(palavrasVocab(o.nome))) {
    if (!conta.has(p)) conta.set(p, new Map());
    const m = conta.get(p); m.set(rot, (m.get(rot) || 0) + 1);
  }
}
const vocab = {};
for (const [p, m] of conta) {
  let total = 0, melhor = null, n = 0;
  for (const [rot, c] of m) { total += c; if (c > n) { n = c; melhor = rot; } }
  if (total >= 3 && n / total >= 0.8) {
    const [cat, sub] = melhor.split("|");
    vocab[p] = [cat, sub, Math.round((n / total) * 100) / 100, total];
  }
}
fs.writeFileSync(path.join(raiz, "p", "vocab.json"), JSON.stringify(vocab));

const sobra = [];
let aprendidos = 0;
for (const o of itens) {
  if (o._cat !== "Outros") continue;
  if (aplicarVocab(o, vocab)) aprendidos++;
  else sobra.push(o.nome);
}
fs.writeFileSync(path.join(raiz, "p", "sem-categoria.json"), JSON.stringify({ quando: new Date().toISOString(), total: sobra.length, produtos: sobra }, null, 1));
console.log(`vocab: ${Object.keys(vocab).length} palavras | aprendidos agora: ${aprendidos} | ainda sem categoria: ${sobra.length}`);
