#!/usr/bin/env python3
"""Rehace las capturas de las propuestas que se ven en la portada (globalsys/landing/shots/). Opcional.

Antes: pip install playwright pillow && playwright install chromium
       python3 -m http.server 8000        (en la raíz del repo, en otra terminal)
Uso:   python3 propuestas/globalsys-fuente/capturas.py [p02-producto ...]      (sin nombres: las cuatro)
"""
import hashlib
import io
import json
import re
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

SRC = Path(__file__).resolve().parent
PUB = SRC.parent / "globalsys"
HOST = "http://127.0.0.1:8000"
SLUGS = sys.argv[1:] or ["p01-clasico", "p02-producto", "p03-perfil", "p04-historia"]

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for slug in SLUGS:
        screens = json.loads((SRC / slug / "landing-blurb.json").read_text(encoding="utf-8"))["screens"]
        demo = next(s["path"] for s in screens if s["label"] == "Demo")
        home = screens[0]["path"]
        for name, path, size, scale, width in (("home", home, (1440, 900), 1, 960), ("second", demo, (1440, 900), 1, 960),
                                               ("mobile", home, (390, 844), 2, 300)):
            ctx = browser.new_context(viewport={"width": size[0], "height": size[1]}, device_scale_factor=scale)
            ctx.add_init_script("try{sessionStorage.setItem('proposal-chrome-hidden','1')}catch(e){}")
            page = ctx.new_page()
            page.goto(HOST + path, wait_until="networkidle")
            page.wait_for_timeout(1800)
            im = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
            im.resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(
                PUB / f"landing/shots/{slug}-{name}.webp", quality=80, method=6)
            ctx.close()
        print("ok", slug)
    browser.close()

# Cambia el ?v= de cada captura para que el navegador no muestre la anterior
index = PUB / "index.html"
html = re.sub(r"(landing/shots/([\w-]+\.webp))\?v=\w+",
              lambda m: f"{m[1]}?v={hashlib.sha1((PUB / 'landing/shots' / m[2]).read_bytes()).hexdigest()[:8]}",
              index.read_text(encoding="utf-8"))
index.write_text(html, encoding="utf-8")
