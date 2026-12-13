#!/usr/bin/env python3
"""Después de fusionar en `main`: espera a que https://enduranceco.es sirva ESA versión (solo Python estándar).

    python3 tools/live_wait.py --expect "Rumbo a la meta."          # texto nuevo que debe verse en la portada
    python3 tools/live_wait.py --sha 1a2b3c4 --path /talleres/ --expect "Mala racha"
    python3 tools/live_wait.py                                       # solo comprueba que Pages construyó origin/main

Por qué existe: tras el merge, GitHub Pages construye `main` en ~1-5 min (13 dic: 4,7 min) y la caché guarda cada página hasta 10 min.
No digas «publicado» hasta que esta herramienta imprima «OK».

Comprueba (cada 20 s, hasta --timeout):
  1. la página (--path, por defecto /) responde 200, pedida sin caché (?t=<ahora>);
  2. si das --expect, que el texto aparece en esa página;
  3. que GitHub Pages construyó tu commit: con `gh`, `gh api repos/vincent2580/enduranceco-web/pages/builds/latest`
     = built para ese sha; sin `gh`, la API pública de deployments (environment github-pages).
     Si la API no responde y no das --expect: compara la página servida con el archivo de ese commit en GitHub.
Salida: 0 = OK · 1 = no llegó a tiempo (imprime el diagnóstico) · 2 = desde aquí no se puede abrir la web.
"""
import argparse
import html
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

WEB_REPO = "vincent2580/enduranceco-web"
SITE = "https://enduranceco.es"
UA = "enduranceco-tools/1.0"
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def say(msg=""):
    print(msg, flush=True)


def git(*args):
    if not shutil.which("git"):
        return None
    try:
        r = subprocess.run(["git", "-C", HERE, *args], capture_output=True, text=True, timeout=60)
    except (OSError, subprocess.TimeoutExpired):
        return None
    return r.stdout.strip() if r.returncode == 0 else None


def http_get(url, timeout=15):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Cache-Control": "no-cache", "Pragma": "no-cache"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, b""
    except Exception as e:
        return None, f"{type(e).__name__}: {e}".encode()


def gh_api(path):
    if shutil.which("gh"):
        try:
            r = subprocess.run(["gh", "api", path], capture_output=True, text=True, timeout=30)
            if r.returncode == 0:
                return json.loads(r.stdout), "gh"
        except (OSError, subprocess.TimeoutExpired, ValueError):
            pass
    return None, None


def anon_api(path):
    code, body = http_get("https://api.github.com/" + path.lstrip("/"))
    if code == 200:
        try:
            return json.loads(body)
        except ValueError:
            return None
    return None


def now_hm():
    t = datetime.now(timezone.utc)
    try:
        from zoneinfo import ZoneInfo
        return t.astimezone(ZoneInfo("Europe/Madrid")).strftime("%H:%M") + " (Madrid)"
    except Exception:
        return t.strftime("%H:%M") + " UTC"


def resolve_target(sha):
    git("fetch", "-q", "origin", "main")
    if not sha:
        return git("rev-parse", "origin/main") or ((anon_api(f"repos/{WEB_REPO}/branches/main") or {})
                                                     .get("commit", {}).get("sha"))
    return git("rev-parse", "--verify", "-q", sha + "^{commit}") or sha.strip().lower()


def same_or_contains(built, target):
    if not built:
        return False
    if built == target or (len(target) < 40 and built.startswith(target)):
        return True
    return git("merge-base", "--is-ancestor", target, built) is not None


def visible_text(raw):
    t = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", raw)
    t = re.sub(r"(?s)<[^>]+>", " ", t)
    return re.sub(r"\s+", " ", html.unescape(t))


class BuildCheck:
    """Which commit has GitHub Pages built? Uses gh (authenticated) or the public deployments API (60 calls/h)."""

    def __init__(self):
        self.last = 0.0
        self.state = None  # (sha, status, how)

    def poll(self, force=False):
        if not force and self.state and self.state[2] != "gh api pages/builds/latest" and time.time() - self.last < 60:
            return self.state
        self.last = time.time()
        d, how = gh_api(f"repos/{WEB_REPO}/pages/builds/latest")
        if d:
            self.state = (d.get("commit"), d.get("status"), "gh api pages/builds/latest")
            return self.state
        deps = anon_api(f"repos/{WEB_REPO}/deployments?environment=github-pages&per_page=1")
        if deps:
            dep = deps[0]
            st = anon_api(f"repos/{WEB_REPO}/deployments/{dep['id']}/statuses?per_page=1") or [{}]
            status = (st[0] if st else {}).get("state") or "pending"
            self.state = (dep.get("sha"), "built" if status == "success" else status, "API pública de deployments")
            return self.state
        self.state = (None, None, None)
        return self.state


def page_matches_commit(path, sha, served):
    rel = path.lstrip("/")
    rel = rel + "index.html" if (not rel or rel.endswith("/")) else rel
    code, body = http_get(f"https://raw.githubusercontent.com/{WEB_REPO}/{sha}/{rel}")
    return code == 200 and body == served


def main():
    ap = argparse.ArgumentParser(description="Espera a que enduranceco.es sirva tu versión de main.")
    ap.add_argument("--sha", help="commit de main que debe estar publicado (por defecto origin/main)")
    ap.add_argument("--expect", help="texto que debe aparecer en la página (lo nuevo de tu cambio)")
    ap.add_argument("--path", default="/", help="página a comprobar, p. ej. /talleres/ (por defecto /)")
    ap.add_argument("--timeout", type=int, default=900, help="segundos (900 = 15 min)")
    ap.add_argument("--interval", type=int, default=20, help="segundos entre comprobaciones")
    a = ap.parse_args()

    t0 = time.time()
    target = resolve_target(a.sha)
    if not target:
        say("No sé qué commit esperar (sin git ni acceso a GitHub). Pasa --sha <commit>.")
        return 1
    path = a.path if a.path.startswith("/") else "/" + a.path
    url = SITE + path
    say(f"Espero en {url} el commit {target[:7]}" + (f" con el texto «{a.expect}»" if a.expect else "") +
        f". Empiezo {now_hm()}.")
    if not a.expect:
        say("Consejo: pasa --expect \"<texto nuevo de tu cambio>\" para comprobar lo que verá la persona.")
    bc = BuildCheck()
    fails = 0
    while True:
        code, body = http_get(f"{url}{'&' if '?' in url else '?'}t={int(time.time())}")
        built, status, how = bc.poll()
        page_ok = code == 200
        text_ok = True
        if a.expect and page_ok:
            raw = body.decode("utf-8", "replace")
            text_ok = a.expect in raw or a.expect in visible_text(raw)
        if how:
            build_ok = status == "built" and same_or_contains(built, target)
            build_msg = f"Pages: {status or '?'} {(built or '?')[:7]}"
        elif page_ok and not a.expect:
            build_ok = page_matches_commit(path, target, body)
            build_msg = "página = archivo del commit" if build_ok else "página ≠ archivo del commit (aún)"
        else:
            build_ok = True if a.expect else False
            build_msg = "sin datos de Pages"
        mins = (time.time() - t0) / 60
        if code is None:
            fails += 1
            say(f"  [{now_hm()}] no puedo abrir {url} ({body.decode()})")
            if fails >= 3:
                say(f"\nNO PUEDO COMPROBARLO desde este entorno (¿red limitada?). {build_msg}. NO digas «publicado»: pide a "
                    f"la persona que abra {url} con Ctrl+Shift+R y confirme que ve el cambio.")
                return 2
        else:
            fails = 0
            say(f"  [{now_hm()}] HTTP {code} · " + (f"texto {'sí' if text_ok else 'aún no'} · " if a.expect else "") +
                f"{build_msg} · {mins:.1f} min")
        if page_ok and text_ok and build_ok:
            say(f"OK: la web publicada ya muestra {target[:7]} (tardó {round(mins)} min). Recarga con Ctrl+Shift+R.")
            return 0
        if time.time() - t0 + a.interval > a.timeout:
            break
        time.sleep(a.interval)

    built, status, how = bc.poll(force=True)
    say(f"\nNO LLEGÓ A TIEMPO ({now_hm()}). No digas a la persona que está publicado. Revisa en este orden:")
    say("  1. ¿Está tu cambio en `main`? (solo `main` se publica; un PR sin fusionar no publica nada)")
    tip = git("rev-parse", "origin/main")
    if tip and git("merge-base", "--is-ancestor", target, tip) is None:
        say(f"     NO: origin/main = {tip[:7]} no contiene {target[:7]}. ¿Se fusionó el PR?")
    else:
        say(f"     origin/main = {(tip or '?')[:7]}.")
    say(f"  2. ¿Construyó GitHub Pages? {how or 'sin datos'}: {status or '?'} para {(built or '?')[:7]}.")
    if status and status not in ("built", "success"):
        say(f"     Estado «{status}»: mira https://github.com/{WEB_REPO}/actions (pages build and deployment). "
            "Si es «errored», avisa a Smith.")
    say(f"  3. ¿Responde la página? {url} → HTTP {code}. Si es 404, ¿la ruta es la correcta (--path)?")
    n = 4
    if a.expect:
        say(f"  4. ¿Está el texto tal cual? Busca «{a.expect}» en el archivo de tu commit (tildes, «» y espacios cuentan).")
        n = 5
    say(f"  {n}. Caché: hasta 10 min después del build. Espera unos minutos y repite esta herramienta.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
