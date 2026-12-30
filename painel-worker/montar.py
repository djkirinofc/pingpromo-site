# Gera worker.final.js juntando worker.js + index.html (para publicar no Cloudflare)
import json, pathlib
d = pathlib.Path(__file__).parent
js = (d / "worker.js").read_text(encoding="utf-8").replace("__HTML__", json.dumps((d / "index.html").read_text(encoding="utf-8"), ensure_ascii=False))
(d / "worker.final.js").write_text(js, encoding="utf-8")
