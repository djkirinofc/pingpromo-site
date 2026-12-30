"""Catálogo do PingPromoBR (estilo Zoom/Buscapé).

Roda no GitHub Actions (de hora em hora) e:
- lê TODAS as ofertas já publicadas (view pública catalogo_ofertas) e o histórico de preço;
- junta o mesmo produto de lojas diferentes;
- gera uma página fixa por produto em /p/<slug>/ (o Google consegue ler), páginas por categoria,
  /p/busca.json (busca do site), /p/ids.json (oferta -> página) e o sitemap.xml.

Só usa a chave pública do site (a mesma do index.html): não escreve nada no banco.
Uso: python catalogo/gerar.py            (baixa do Supabase)
     python catalogo/gerar.py ofertas.json hist.json   (teste com arquivos locais)
"""
import html
import json
import math
import os
import re
import shutil
import sys
import unicodedata
import urllib.request
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "p"
SITE = "https://pingpromobr.com.br"
REST = "https://mjsncncovhlydlzbyqby.supabase.co/rest/v1"
CHAVE = "sb_publishable_x5YAeluiJloJYx_lDR9DJQ_-Kqx15EV"  # chave pública (a mesma do site)
AGORA = datetime.now(timezone.utc)
ATIVA_DIAS = 3  # oferta atualizada nesses dias e sem "esgotada" = ativa agora

LOJA_ARQ = {"shopee": "shopee", "aliexpress": "aliexpress", "amazon": "amazon", "mercado livre": "mercadolivre",
            "kabum": "kabum", "terabyte": "terabyte"}
LOJA_COR = {"shopee": "#ee4d2d", "aliexpress": "#ff4747", "amazon": "#ff9900", "mercadolivre": "#ffe600",
            "kabum": "#3b82f6", "terabyte": "#f97316"}


# ---------------- dados ----------------
def baixar(caminho):
    tudo, ini = [], 0
    while True:
        req = urllib.request.Request(f"{REST}/{caminho}", headers={
            "apikey": CHAVE, "Authorization": f"Bearer {CHAVE}", "Range-Unit": "items", "Range": f"{ini}-{ini + 999}"})
        with urllib.request.urlopen(req, timeout=60) as r:
            parte = json.loads(r.read().decode("utf-8"))
        tudo += parte
        if len(parte) < 1000:
            return tudo
        ini += 1000


def data(txt):
    if not txt:
        return None
    try:
        return datetime.fromisoformat(str(txt).replace("Z", "+00:00"))
    except ValueError:
        return None


def num(v):
    try:
        v = float(v)
        return v if v > 0 and math.isfinite(v) else None
    except (TypeError, ValueError):
        return None


# ---------------- mesmo produto (a mesma regra do site, em Python) ----------------
RUIDO = set(("novo nova novos original originais oficial promocao promo oferta lacrado lacrada envio imediato pronta "
             "entrega frete gratis gratuito com sem de da do das dos para pra e em a o as os kit unidade unidades un "
             "brasil br").split())
UNID = re.compile(r"^\d+(gb|tb|mb|mhz|ghz|hz|w|mah|mm|cm|m|v|a|pol|k|p|fps|ms|l|ml|kg|g)$")
GEN = re.compile(r"^(g?ddr\d|usb\d+|pc\d|wifi\d+e?|bt\d|\dg|lpddr\d+x?|gen\d|x\d|\d+bits?|\d+a\d+a|[abhxz]\d{3}[me]?|"
                 r"rtx\d+\w*|gtx\d+\w*|rx\d+\w*|i\d|\d+x\d+\w*|\d+p\d*|pcie\d|uv\d+|lga\d+|am\d|ipx\d|ip\d\d|bt\d+|wi?fi\d+\w*)$")
# marca diferente = produto diferente (ex.: RX 9060 XT da ASRock x da PowerColor)
MARCAS = set(("asus msi gigabyte asrock powercolor sapphire xfx palit zotac galax pny inno3d colorful pcyes afox maxsun "
              "lg samsung aoc philips acer dell lenovo hp positivo xiaomi redmi motorola apple sony jbl logitech redragon "
              "havit ajazz aula machenike kingston corsair xpg adata crucial netac mougol soyo machinist huananzhi kllisre "
              "qiyida jginyue intel amd nvidia razer hyperx steelseries fortrek husky gamemax pichau mancer tcl semp philco "
              "electrolux brastemp consul midea britania mondial arno oster cadence wap makita bosch dewalt black tramontina "
              "ugreen baseus anker edifier tecnosonic multilaser intelbras tplink mercusys tenda gstorm aigo tgt "
              "rise mode nautica natura boticario").split())


def sem_acento(s):
    return unicodedata.normalize("NFD", str(s or "")).encode("ascii", "ignore").decode().lower()


def tokens(nome):
    s = re.sub(r"(\d)[,.](\d)", r"\1\2", sem_acento(nome))
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return [w for w in s.split() if w and w not in RUIDO and not re.fullmatch(r"\d{1,3}", w) and len(w) > 1]


def preparar(o):
    t = tokens(o["nome"])
    o["_tok"] = set(t)
    o["_spec"] = {w for w in t if re.search(r"[a-z]", w) and re.search(r"\d", w)}
    o["_mod"] = [w for w in o["_spec"] if len(w) >= 5 and re.search(r"\d.*[a-z]|[a-z].*\d.*\d", w)
                 and not UNID.match(w) and not GEN.match(w)]
    o["_caps"] = ",".join(sorted(w for w in o["_spec"] if re.fullmatch(r"\d+(gb|tb)", w)))
    cru = re.sub(r"[^a-z0-9]+", " ", re.sub(r"(\d)[,.](\d)", r"\1\2", sem_acento(o["nome"]))).split()
    o["_nums"] = {w for w in cru if w.isdigit()}  # iPhone 15 x 16, kit 8 x 16: numero diferente = produto diferente
    o["_var"] = {w for w in cru if w in VARIANTES}
    o["_marca"] = {w for w in cru if w in MARCAS} - {"amd", "intel", "nvidia"}  # chip nao e marca do produto


VARIANTES = {"max", "pro", "plus", "ultra", "mini", "lite", "oled", "slim", "sensitive", "se", "fe", "neo", "air",
             "prime", "turbo", "kids", "infantil", "feminino", "masculino", "ti", "super", "xl", "duo", "deluxe"}
FREQ_MOD = Counter()  # codigo que aparece em muitos produtos diferentes (ex.: sensor paw3311) nao e modelo


def mesmo(a, b):
    if a["_marca"] and b["_marca"] and not (a["_marca"] & b["_marca"]):
        return False
    ma = [x for x in a["_mod"] if FREQ_MOD[x] <= 6]
    mb = [y for y in b["_mod"] if FREQ_MOD[y] <= 6]
    if ma and mb and a["_caps"] == b["_caps"] and any(
            x == y or (len(x) >= 8 and y.startswith(x)) or (len(y) >= 8 and x.startswith(y))
            for x in ma for y in mb) and a["_var"] == b["_var"]:
        c = len(a["_tok"] & b["_tok"])
        if c / max(1, min(len(a["_tok"]), len(b["_tok"]))) >= 0.3:
            return True
    if a["_spec"] != b["_spec"] or a["_nums"] != b["_nums"] or a["_var"] != b["_var"]:
        return False
    comum = len(a["_tok"] & b["_tok"])
    jac = comum / ((len(a["_tok"]) + len(b["_tok"]) - comum) or 1)
    return jac >= 0.75 if a["_spec"] else jac >= 0.85


def agrupar(lista):
    pai = list(range(len(lista)))
    FREQ_MOD.clear()
    FREQ_MOD.update(m for o in lista for m in set(o["_mod"]))

    def acha(i):
        while pai[i] != i:
            pai[i] = pai[pai[i]]
            i = pai[i]
        return i

    # so compara quem divide pelo menos um termo "raro" (senao seria todo mundo com todo mundo)
    freq = Counter(t for o in lista for t in o["_tok"])
    indice = defaultdict(list)
    for i, o in enumerate(lista):
        raros = sorted(o["_tok"], key=lambda t: freq[t])[:4]
        for t in raros:
            indice[t].append(i)
    vistos = set()
    for membros in indice.values():
        if len(membros) > 400:
            continue
        for x in range(len(membros)):
            for y in range(x + 1, len(membros)):
                i, j = membros[x], membros[y]
                if (i, j) in vistos:
                    continue
                vistos.add((i, j))
                if acha(i) != acha(j) and mesmo(lista[i], lista[j]):
                    pai[acha(j)] = acha(i)
    grupos = defaultdict(list)
    for i, o in enumerate(lista):
        grupos[acha(i)].append(o)
    return list(grupos.values())


# ---------------- textos ----------------
def slugificar(nome):
    s = re.sub(r"[^a-z0-9]+", "-", sem_acento(nome)).strip("-")
    partes, total = [], 0
    for p in s.split("-"):
        if total + len(p) > 60:
            break
        partes.append(p)
        total += len(p) + 1
    return "-".join(partes) or "produto"


def reais(v):
    return "R$ " + f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".") if v else "—"


def esc(s):
    return html.escape(str(s or ""), quote=True)


def quando(d):
    if not d:
        return ""
    dias = (AGORA - d).days
    if dias <= 0:
        return "hoje"
    if dias == 1:
        return "ontem"
    if dias < 30:
        return f"há {dias} dias"
    return d.astimezone(timezone(timedelta(hours=-3))).strftime("%d/%m/%Y")


def arq_loja(loja):
    return LOJA_ARQ.get(sem_acento(loja), re.sub(r"[^a-z0-9]", "", sem_acento(loja)))


def nome_limpo(nome):
    return re.sub(r"\s+", " ", html.unescape(str(nome or ""))).strip()


def ativa(o):
    d = data(o.get("atualizado_em")) or data(o.get("criado_em"))
    return o.get("status") == "ativa" and d and (AGORA - d) < timedelta(days=ATIVA_DIAS)


# ---------------- montar produtos ----------------
def montar(ofertas, historico):
    lixo = re.compile(r"\b(sucata|desmanche|leilao|teste)\b")
    boas = []
    for o in ofertas:
        o["nome"] = nome_limpo(o.get("nome"))
        if not o["nome"] or str(o.get("id", "")).startswith("teste") or lixo.search(sem_acento(o["nome"])):
            continue
        if (num(o.get("preco")) or 0) >= 50000:
            continue
        o["preco"] = num(o.get("preco"))
        o["_data"] = data(o.get("atualizado_em")) or data(o.get("criado_em")) or AGORA
        o["_criado"] = data(o.get("criado_em")) or o["_data"]
        preparar(o)
        boas.append(o)
    hist = defaultdict(list)
    for h in historico:
        p, d = num(h.get("preco")), data(h.get("registrado_em"))
        if p and d:
            hist[h["oferta_id"]].append((d, p))

    mapa_antigo = {}
    try:
        mapa_antigo = json.loads((SAIDA / "ids.json").read_text(encoding="utf-8"))
    except Exception:
        pass

    produtos, usados = [], set()
    grupos = agrupar(boas)
    # grupos maiores e mais antigos escolhem o endereco primeiro (endereco nao muda de uma hora pra outra)
    grupos.sort(key=lambda g: (min(o["_criado"] for o in g), -len(g)))
    for g in grupos:
        g.sort(key=lambda o: o["_data"], reverse=True)
        antigos = Counter(mapa_antigo[o["id"]] for o in g if o["id"] in mapa_antigo)
        slug = next((s for s, _ in antigos.most_common() if s not in usados), None)
        if not slug:
            # nome mais completo entre os anuncios (o mais recente, se empatar)
            base = slugificar(max(g, key=lambda o: (len(o["_tok"]), o["_data"]))["nome"])
            slug, n = base, 2
            while slug in usados:
                slug, n = f"{base}-{n}", n + 1
        usados.add(slug)
        por_loja = {}
        for o in g:  # o mais recente de cada loja
            por_loja.setdefault(o["loja"], o)
        lojas = []
        for loja, o in por_loja.items():
            lojas.append({"loja": loja, "preco": o["preco"], "ativa": bool(ativa(o)), "quando": o["_data"],
                          "link": f"{SITE}/o/{o['slug']}" if o.get("slug") else o.get("link"),
                          "cupom": o.get("cupom"), "parcelamento": o.get("parcelamento"), "id": o["id"], "oferta": o})
        lojas.sort(key=lambda x: (not x["ativa"], x["preco"] is None, x["preco"] or 0))
        pontos = defaultdict(list)  # por loja
        for o in g:
            serie = hist.get(o["id"]) or []
            if o["preco"]:
                serie = serie + [(o["_criado"], o["preco"])]
            pontos[o["loja"]] += serie
        for loja in pontos:
            pontos[loja] = sorted(set(pontos[loja]))
        rep = max(g, key=lambda o: (bool(o.get("imagem")), len(o["_tok"]), o["_data"]))
        precos_hist = [p for s in pontos.values() for _, p in s]
        produtos.append({
            "slug": slug, "nome": rep["nome"], "imagem": next((o["imagem"] for o in g if o.get("imagem")), None),
            "categoria": Counter(o.get("categoria") or "Outros" for o in g).most_common(1)[0][0],
            "lojas": lojas, "pontos": dict(pontos), "ids": [o["id"] for o in g],
            "atualizado": max(o["_data"] for o in g), "criado": min(o["_criado"] for o in g),
            "menor_hist": min(precos_hist) if precos_hist else None,
        })
    return produtos


# ---------------- HTML ----------------
# As paginas do catalogo usam o MESMO site (index.html, site.css e site.js): mesmo cabecalho, mesma tela de oferta.
# O conteudo ja vai escrito no HTML (o Google le) e o site.js monta a tela completa por cima.
MODELO = None


def modelo():
    global MODELO
    if MODELO is None:
        MODELO = (RAIZ / "index.html").read_text(encoding="utf-8")
    return MODELO


def trocar_meta(h, atributo, nome, valor):
    padrao = re.compile(r'(<meta\s+' + atributo + r'="' + re.escape(nome) + r'"\s+content=")[^"]*(")')
    return padrao.sub(lambda m: m.group(1) + esc(valor) + m.group(2), h, count=1)


def cabeca(h, titulo, desc, url, imagem=None, og_tipo="website", extra="", robots="index,follow"):
    if "<base " not in h:
        h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/">', 1)
    h = re.sub(r"<title>.*?</title>", lambda m: f"<title>{esc(titulo)}</title>", h, count=1, flags=re.S)
    h = trocar_meta(h, "name", "description", desc)
    h = re.sub(r'<link rel="canonical" href="[^"]*">', lambda m: f'<link rel="canonical" href="{esc(url)}">', h, count=1)
    for atr, nome, valor in (("property", "og:type", og_tipo), ("property", "og:title", titulo), ("property", "og:description", desc),
                             ("property", "og:url", url), ("property", "og:image", imagem or f"{SITE}/og-image.png?v=2"),
                             ("name", "twitter:title", titulo), ("name", "twitter:description", desc),
                             ("name", "twitter:image", imagem or f"{SITE}/og-image.png?v=2")):
        h = trocar_meta(h, atr, nome, valor)
    h = h.replace("</head>", f'<meta name="robots" content="{robots}">{extra}\n</head>', 1)
    return h


def pagina(titulo, desc, url, corpo, imagem=None, og_tipo="website", extra="", dados=None, robots="index,follow"):
    h = cabeca(modelo(), titulo, desc, url, imagem, og_tipo, extra, robots)
    h = h.replace('<section id="v-ofertas">', '<section id="v-ofertas" hidden>', 1)
    h = h.replace('<section id="v-oferta" hidden></section>', f'<section id="v-oferta">{corpo}</section>', 1)
    js = "window.PAGINA_FIXA=true;" if dados is None else "window.PRODUTO=" + json.dumps(dados, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";"
    h = h.replace('<script src="site.js', f"<script>{js}</script>\n<script src=\"site.js", 1)
    return h


def grafico(pontos):
    """Linha de preço por loja, em SVG (fica no HTML: aparece até sem JavaScript)."""
    series = {l: s for l, s in pontos.items() if s}
    todos = [x for s in series.values() for x in s]
    if len(todos) < 2:
        return ""
    t0 = min(d for d, _ in todos)
    t1 = max(max(d for d, _ in todos), AGORA)
    p0, p1 = min(p for _, p in todos), max(p for _, p in todos)
    if p1 - p0 < 0.01:
        p0, p1 = p0 * 0.9, p1 * 1.1
    L, A, ml, mb = 520, 210, 74, 26
    span = (t1 - t0).total_seconds() or 1

    def X(d):
        return ml + (d - t0).total_seconds() / span * (L - ml - 12)

    def Y(p):
        return 12 + (p1 - p) / (p1 - p0) * (A - 12 - mb)

    partes = [f'<svg viewBox="0 0 {L} {A}" role="img" aria-label="Histórico de preço">']
    for k in range(4):
        p = p0 + (p1 - p0) * k / 3
        p = round(p) if p1 - p0 > 30 else p
        y = Y(p)
        partes.append(f'<line x1="{ml}" x2="{L - 12}" y1="{y:.1f}" y2="{y:.1f}" class="gl"/>'
                      f'<text x="{ml - 8}" y="{y + 4:.1f}" class="gt" text-anchor="end">{esc(reais(p).replace(",00", ""))}</text>')
    for txt_d in (t0, t1):
        partes.append(f'<text x="{X(txt_d):.1f}" y="{A - 6}" class="gt" text-anchor="{"start" if txt_d == t0 else "end"}">'
                      f'{txt_d.astimezone(timezone(timedelta(hours=-3))).strftime("%d/%m")}</text>')
    legenda = []
    for loja, s in series.items():
        cor = LOJA_COR.get(arq_loja(loja), "#34d399")
        pts, ult = [], None
        for d, p in s:  # degrau: o preco vale ate mudar
            if ult is not None:
                pts.append(f"{X(d):.1f},{Y(ult):.1f}")
            pts.append(f"{X(d):.1f},{Y(p):.1f}")
            ult = p
        pts.append(f"{X(t1):.1f},{Y(ult):.1f}")
        partes.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{cor}" stroke-width="2.5" stroke-linejoin="round"/>')
        partes += [f'<circle cx="{X(d):.1f}" cy="{Y(p):.1f}" r="3.5" fill="{cor}"><title>{esc(loja)}: {esc(reais(p))}</title></circle>' for d, p in s]
        legenda.append(f'<span><i style="background:{cor}"></i>{esc(loja)}</span>')
    partes.append("</svg>")
    return f'<div class="graf">{"".join(partes)}</div><div class="leg">{"".join(legenda)}</div>'


def cupom_html(l):
    return f"<small>Cupom <code>{esc(l['cupom'])}</code></small>" if l.get("cupom") else ""


def html_produto(p, parecidos):
    url = f"{SITE}/p/{p['slug']}/"
    ativas = [l for l in p["lojas"] if l["ativa"] and l["preco"]]
    melhor = ativas[0] if ativas else next((l for l in p["lojas"] if l["preco"]), p["lojas"][0])
    linhas = "".join(
        f'<li class="lj{"" if l["ativa"] else " off"}"><img src="lojas/icone-{arq_loja(l["loja"])}.png" alt="" width="36" height="36" loading="lazy">'
        f'<div class="lj-n"><b>{esc(l["loja"])}</b><span>{"Oferta ativa" if l["ativa"] else "Último preço visto " + quando(l["quando"])}</span></div>'
        f'<div class="lj-p"><b>{reais(l["preco"]) if l["preco"] else "Ver preço"}</b>{cupom_html(l)}</div>'
        f'<a class="ir" href="{esc(l["link"])}" rel="nofollow sponsored noopener" target="_blank">Ir à loja</a></li>' for l in p["lojas"])
    cards = "".join(card(x) for x in parecidos)
    ld = {"@context": "https://schema.org", "@type": "Product", "name": p["nome"], "url": url, "category": p["categoria"]}
    if p["imagem"]:
        ld["image"] = p["imagem"]
    precos_ativos = [l["preco"] for l in ativas]
    if precos_ativos:
        ld["offers"] = {"@type": "AggregateOffer", "priceCurrency": "BRL", "lowPrice": f"{min(precos_ativos):.2f}",
                        "highPrice": f"{max(precos_ativos):.2f}", "offerCount": len(precos_ativos),
                        "availability": "https://schema.org/InStock"}
    migalha = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Catálogo", "item": f"{SITE}/catalogo"},
        {"@type": "ListItem", "position": 2, "name": p["categoria"], "item": f"{SITE}/p/c/{slugificar(p['categoria'])}/"},
        {"@type": "ListItem", "position": 3, "name": p["nome"], "item": url}]}
    extra = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False).replace("</", "<\\/")}</script>'
                    for x in (ld, migalha))
    n_lojas = len(p["lojas"])
    desc = (f"{p['nome']}: " + (f"a partir de {reais(melhor['preco'])} " if melhor and melhor["preco"] else "")
            + f"em {n_lojas} loja{'s' if n_lojas > 1 else ''}. Compare preços e veja o histórico de preço no PingPromoBR.")
    corpo = f'''<div class="fixa"><nav class="cam"><a href="/catalogo">Catálogo</a><span class="s">/</span><a href="p/c/{slugificar(p["categoria"])}/">{esc(p["categoria"])}</a></nav>
<h1 class="tt">{esc(p["nome"])}</h1>
<p class="intro">{"Menor preço agora" if ativas else "Último preço visto"}: <b>{reais(melhor["preco"]) if melhor["preco"] else "—"}</b> na {esc(melhor["loja"])}{f". Menor preço que já registramos: {reais(p['menor_hist'])}" if p["menor_hist"] else ""}.</p>
<ul class="lojas-fixa">{linhas}</ul>
{f'<h2 class="tt2">Mais em {esc(p["categoria"])}</h2><div class="grade-cd">{cards}</div>' if cards else ""}</div>'''
    dados = {"slug": p["slug"], "url": url, "nome": p["nome"],
             "principal": melhor["id"],
             "ofertas": [{"id": l["oferta"]["id"], "nome": l["oferta"]["nome"], "preco": l["oferta"]["preco"],
                          "preco_antigo": num(l["oferta"].get("preco_antigo")), "desconto": l["oferta"].get("desconto") or 0,
                          "imagem": l["oferta"].get("imagem") or p["imagem"], "loja": l["loja"], "link": l["oferta"].get("link"),
                          "slug": l["oferta"].get("slug"), "cupom": l.get("cupom"), "parcelamento": l.get("parcelamento"),
                          "categoria": l["oferta"].get("categoria"), "criado_em": l["quando"].isoformat(),
                          "nota": l["oferta"].get("nota"), "vendas": l["oferta"].get("vendas"), "ativa": l["ativa"]}
                         for l in p["lojas"]]}
    return pagina(f"{p['nome']} – menor preço e histórico | PingPromoBR", desc, url, corpo, p["imagem"],
                  og_tipo="product", extra=extra, dados=dados)


def card(p):
    ativas = [l for l in p["lojas"] if l["ativa"] and l["preco"]]
    l = ativas[0] if ativas else next((x for x in p["lojas"] if x["preco"]), None)
    foto = f'<img src="{esc(p["imagem"])}" alt="" loading="lazy" referrerpolicy="no-referrer">' if p["imagem"] else "<span>sem foto</span>"
    preco = f'<b>{reais(l["preco"])}</b>' if l else "<b>Ver preço</b>"
    selo = '<i class="on">Oferta ativa</i>' if ativas else ""
    return (f'<a class="cd" href="p/{p["slug"]}/"><div class="cd-f">{foto}{selo}</div><div class="cd-t">{esc(p["nome"])}</div>'
            f'<div class="cd-p">{preco}<small>{len(p["lojas"])} loja{"s" if len(p["lojas"]) > 1 else ""}</small></div></a>')


def html_lista(titulo, h1, intro, url, itens, cats, canonica=None):
    chips = "".join(f'<a href="p/c/{slugificar(c)}/">{esc(c)} <small>{n}</small></a>' for c, n in cats)
    corpo = (f'<div class="fixa"><nav class="cam"><a href="/">Início</a><span class="s">/</span><a href="/catalogo">Catálogo</a></nav>'
             f'<h1 class="tt">{esc(h1)}</h1><p class="intro">{intro}</p><nav class="cats-fixa">{chips}</nav>'
             f'<div class="grade-cd">{"".join(card(p) for p in itens)}</div></div>')
    return pagina(titulo, re.sub("<[^>]+>", "", intro), canonica or url, corpo)


def gravar(caminho, texto):
    caminho.parent.mkdir(parents=True, exist_ok=True)
    if not caminho.exists() or caminho.read_text(encoding="utf-8") != texto:
        caminho.write_text(texto, encoding="utf-8")


# ---------------- endereços do site (/cupons, /catalogo/hardware/placas-de-video, ...) ----------------
# O GitHub Pages so entrega arquivo que existe: cada endereco fixo ganha uma copia do index.html com titulo e
# descricao proprios (o site.js le o endereco e abre a tela certa). /cupons vem de cupons.html (sem barra no fim).
# Endereco que muda toda hora (ex.: /oferta/<id>) cai no 404.html, que tambem abre o site.
FONTE = (RAIZ / "site.js").read_text(encoding="utf-8")
TAXO = [(m.group(1), json.loads("[" + m.group(2) + "]"))
        for m in re.finditer(r'\{ cat: "([^"]+)", subs: \[([^\]]*)\] \}', FONTE)]
LOJAS_SITE = json.loads(re.search(r"const LOJAS = (\[[^\]]*\]);", FONTE).group(1))
DE_PARA = json.loads(re.search(r"const DE_PARA = (\{[^}]*\});", FONTE).group(1))


def slug(txt):  # igual ao slugCat do site.js
    return re.sub(r"[^a-z0-9]+", "-", sem_acento(txt)).strip("-")


def pagina_rota(titulo, desc, caminho, cupons=False, robots="index,follow"):
    h = cabeca(modelo(), titulo, desc, f"{SITE}{caminho}", robots=robots)
    if cupons:
        h = h.replace('<section id="v-ofertas">', '<section id="v-ofertas" hidden>', 1)
        h = h.replace('<section id="v-cupons" hidden>', '<section id="v-cupons">', 1)
    return h


def gerar_rotas():
    """Escreve as copias do index.html de cada endereco fixo e devolve [(caminho, frequencia, prioridade)]."""
    rotas = [("/cupons", "Cupons de desconto de hoje | PingPromoBR",
              "Cupons de desconto verificados da Shopee, AliExpress, Amazon, Mercado Livre e KaBuM, atualizados automaticamente.", True, "hourly", "0.9"),
             ("/maiores-descontos", "Maiores descontos de hoje | PingPromoBR",
              "As ofertas com os maiores descontos de hoje, verificadas automaticamente.", False, "hourly", "0.8"),
             ("/novidades", "Ofertas novas | PingPromoBR", "As ofertas que acabaram de entrar no PingPromoBR.", False, "hourly", "0.7"),
             ("/catalogo", "Catálogo de produtos: compare preços entre lojas | PingPromoBR",
              "Todos os produtos que já passaram pelo PingPromoBR, com o preço em cada loja e o histórico de preço.", False, "daily", "0.8")]
    for loja in LOJAS_SITE:
        rotas.append((f"/loja/{slug(loja)}", f"Ofertas {loja} hoje | PingPromoBR",
                      f"Ofertas e cupons da {loja} verificados automaticamente pelo PingPromoBR.", False, "hourly", "0.7"))
    for cat, subs in TAXO:
        for base, tit, txt, fr, pr in (("/catalogo", "preços no catálogo", "Produtos de {} com o preço em cada loja e o histórico de preço.", "daily", "0.6"),
                                       ("/categoria", "ofertas de hoje", "Ofertas de {} de hoje, verificadas automaticamente.", "hourly", "0.6")):
            rotas.append((f"{base}/{slug(cat)}", f"{cat}: {tit} | PingPromoBR", txt.format(cat), False, fr, pr))
            for sub in subs:
                rotas.append((f"{base}/{slug(cat)}/{slug(sub)}", f"{sub} ({cat}): {tit} | PingPromoBR", txt.format(sub), False, fr, "0.5"))
    caminhos = {r[0] for r in rotas}
    for caminho, titulo, desc, cup, _, _ in rotas:
        h = pagina_rota(titulo, desc, caminho, cup)
        gravar(RAIZ / (caminho.strip("/") + ".html"), h)
        # se tambem existe uma pasta com esse nome (ex.: /catalogo/hardware/...), garante /catalogo/hardware/ tambem
        if any(c.startswith(caminho + "/") for c in caminhos) or caminho == "/catalogo":
            gravar(RAIZ / caminho.strip("/") / "index.html", h)
    gravar(RAIZ / "404.html", pagina_rota("PingPromoBR — Ofertas, Promoções e Cupons Reais",
                                          "Ofertas verificadas, menor preço real e cupons de desconto.", "/", robots="noindex,follow"))
    return [(r[0], r[4], r[5]) for r in rotas]


def main():
    if len(sys.argv) >= 3:
        ofertas = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
        historico = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
    else:
        ofertas = baixar("catalogo_ofertas?select=*&order=criado_em.asc")
        historico = baixar("catalogo_historico?select=*&order=registrado_em.asc")
    produtos = montar(ofertas, historico)
    produtos.sort(key=lambda p: p["atualizado"], reverse=True)
    # nas listas, primeiro o que esta em oferta agora e tem foto e preco
    vitrine = lambda l: sorted(l, key=lambda p: (not any(x["ativa"] for x in p["lojas"]), not p["imagem"],
                                                  not any(x["preco"] for x in p["lojas"])))
    por_cat = defaultdict(list)
    for p in produtos:
        por_cat[p["categoria"]].append(p)
    cats = sorted(((c, len(l)) for c, l in por_cat.items()), key=lambda x: -x[1])

    vivos = set()
    for p in produtos:
        mesmos = [x for x in vitrine(por_cat[p["categoria"]][:40]) if x is not p][:8]
        gravar(SAIDA / p["slug"] / "index.html", html_produto(p, mesmos))
        vivos.add(p["slug"])
    # endereco antigo que sumiu (o produto foi juntado com outro): manda pro novo
    ids_novos = {i: p["slug"] for p in produtos for i in p["ids"]}
    try:
        antigos = json.loads((SAIDA / "ids.json").read_text(encoding="utf-8"))
    except Exception:
        antigos = {}
    for i, s in antigos.items():
        if s not in vivos and i in ids_novos and not (SAIDA / s / ".fixo").exists():
            novo = f"/p/{ids_novos[i]}/"
            gravar(SAIDA / s / "index.html", f'<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex">'
                   f'<link rel="canonical" href="{SITE}{novo}"><meta http-equiv="refresh" content="0;url={novo}"><a href="{novo}">Ver produto</a>')
    # produto que saiu do catalogo (ex.: loja removida, como a Terabyte): apaga a pagina velha, senao ela fica no ar com preco antigo
    for d in SAIDA.iterdir():
        f = d / "index.html"
        if d.is_dir() and d.name != "c" and d.name not in vivos and not (d / ".fixo").exists() and f.exists() \
                and "window.PRODUTO=" in f.read_text(encoding="utf-8"):
            shutil.rmtree(d)

    for c, lista in por_cat.items():
        cs = slugificar(c)
        gravar(SAIDA / "c" / cs / "index.html", html_lista(
            f"{c}: preços e ofertas | PingPromoBR", c,
            f"{len(lista)} produtos de {esc(c)} que já passaram pelo PingPromoBR, com o preço em cada loja e o histórico.",
            f"{SITE}/p/c/{cs}/", vitrine(lista)[:300], cats,
            canonica=f"{SITE}/catalogo/{slug(DE_PARA[c])}" if c in DE_PARA else None))
    gravar(SAIDA / "index.html", html_lista(
        "Catálogo de produtos: compare preços entre lojas | PingPromoBR", "Catálogo de produtos",
        f"{len(produtos)} produtos com o preço em cada loja (Shopee, AliExpress, Amazon, Mercado Livre e KaBuM) e o histórico de preço.",
        f"{SITE}/p/", vitrine(produtos)[:120], cats, canonica=f"{SITE}/catalogo"))

    def resumo(p):
        l = next((x for x in p["lojas"] if x["preco"]), p["lojas"][0])
        o = l["oferta"]
        pa = num(o.get("preco_antigo"))
        return {"s": p["slug"], "n": p["nome"], "i": p["imagem"], "c": p["categoria"], "p": l["preco"],
                "pa": pa if pa and l["preco"] and pa > l["preco"] else None, "d": round(o.get("desconto") or 0),
                "a": any(x["ativa"] for x in p["lojas"]), "l": [x["loja"] for x in p["lojas"]],
                "t": p["atualizado"].strftime("%Y-%m-%dT%H:%M:%SZ"), "cp": l.get("cupom")}
    busca = [resumo(p) for p in produtos]
    gravar(SAIDA / "busca.json", json.dumps(busca, ensure_ascii=False, separators=(",", ":")))
    gravar(SAIDA / "ids.json", json.dumps(ids_novos, ensure_ascii=False, separators=(",", ":"), sort_keys=True))

    urls = [(f"{SITE}/", AGORA, "hourly", "1.0")]
    urls += [(f"{SITE}{c}", AGORA, f, pr) for c, f, pr in gerar_rotas()]
    urls += [(f"{SITE}/p/{p['slug']}/", p["atualizado"], "daily", "0.7") for p in produtos]
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u, d, f, pr in urls:
        xml.append(f"  <url><loc>{esc(u)}</loc><lastmod>{d.strftime('%Y-%m-%d')}</lastmod>"
                   f"<changefreq>{f}</changefreq><priority>{pr}</priority></url>")
    xml.append("</urlset>")
    gravar(RAIZ / "sitemap.xml", "\n".join(xml) + "\n")
    juntos = sum(1 for p in produtos if len(p["lojas"]) > 1)
    print(f"{len(ofertas)} ofertas -> {len(produtos)} produtos ({juntos} em mais de uma loja), {len(cats)} categorias")


if __name__ == "__main__":
    main()
