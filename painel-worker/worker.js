// Central do PingPromoBR (central.pingpromobr.com.br). Worker "pingpromo-painel" no Cloudflare.
// painel.pingpromobr.com.br continua no ar: /img e os arquivos seguem servidos ali (o robô usa),
// e as telas são redirecionadas para o mesmo endereço em central.pingpromobr.com.br.
// Fonte: painel-worker/ no repositório pingpromo-site. Para publicar: python montar.py e subir worker.final.js no Worker.
const HTML = __HTML__;
const BASE = "https://pingpromobr.com.br/painel-app";
const CENTRAL = "central.pingpromobr.com.br";
export default {
  async fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === "/img") {
      // fotos dos produtos para o Mídia kit: só https, só dos servidores de imagem das lojas, só imagem
      let t; try { t = new URL(u.searchParams.get("u") || ""); } catch { return new Response("url", { status: 400, headers: { "access-control-allow-origin": "*" } }); }
      if (t.protocol !== "https:" || !/(^|\.)(shopee\.com\.br|shopee\.com|susercontent\.com|aliexpress-media\.com|alicdn\.com|kabum\.com\.br|mlstatic\.com|media-amazon\.com|ssl-images-amazon\.com|terabyteshop\.com\.br)$/.test(t.hostname)) return new Response("host", { status: 403, headers: { "access-control-allow-origin": "*" } });
      const r = await fetch(t.href, { headers: { accept: "image/*" }, cf: { cacheTtl: 86400, cacheEverything: true } });
      const tipo = r.headers.get("content-type") || "";
      if (!r.ok || !/^image\//.test(tipo) || Number(r.headers.get("content-length") || 0) > 8e6) return new Response("img", { status: 502, headers: { "access-control-allow-origin": "*" } });
      // liberado para outras origens: a Central e o robô desenham a foto no canvas
      return new Response(r.body, { headers: { "content-type": tipo, "cache-control": "public, max-age=86400", "access-control-allow-origin": "*" } });
    }
    if (/^\/(favicon\.png|manifest\.webmanifest|sw\.js)$/.test(u.pathname)) {
      const r = await fetch(BASE + u.pathname, { cf: { cacheTtl: 300 } });
      return new Response(r.body, { status: r.status, headers: { "content-type": r.headers.get("content-type") || "application/octet-stream", "cache-control": "no-cache" } });
    }
    if (u.hostname.startsWith("painel.")) return Response.redirect("https://" + CENTRAL + u.pathname + u.search, 301);
    // qualquer tela (/postar, /achados, /ofertas, /robo/grupos...) abre a Central; o app lê o endereço
    if (u.pathname === "/" || u.pathname === "/index.html" || !/\.[a-z0-9]{2,5}$/i.test(u.pathname)) return new Response(HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache", "x-robots-tag": "noindex, nofollow" } });
    return new Response("not found", { status: 404 });
  }
};
