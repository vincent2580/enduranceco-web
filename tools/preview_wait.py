#!/usr/bin/env python3
"""Espera a que https://preview.enduranceco.es muestre TU commit de la rama `preview` (solo Python estándar).

    python3 tools/preview_wait.py                    # espera la punta actual de origin/preview
    python3 tools/preview_wait.py --dispatch         # además lanza el workflow de la vista previa (si hay `gh`)
    python3 tools/preview_wait.py --sha 1c46428 --timeout 900

Por qué existe: el workflow que publica la vista previa termina en ~30 s, pero GitHub Pages + la caché tardan
otros 5-8 min en servir la versión nueva (cache-control max-age=600). Decir «ya está, recarga» antes de tiempo hace que
la persona vea la página vieja. Regla: no digas «listo» hasta que esta herramienta imprima «OK».

Cómo comprueba: lee https://preview.enduranceco.es/preview-sha.txt?t=<ahora> (el workflow escribe ahí el commit
publicado) cada 20 s hasta que coincide con el tuyo (o con un commit de `preview` que contiene el tuyo).
Salida: 0 = OK · 1 = no llegó a tiempo (imprime el diagnóstico) · 2 = desde aquí no se puede abrir la vista previa.
Funciona sin `gh` (en un entorno sin `gh` te dice el paso manual).
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

WEB_REPO = "vincent2580/enduranceco-web"
PREVIEW_REPO = "vincent2580/enduranceco-preview"
WORKFLOW = "preview.yml"
BRANCH = "preview"
PREVIEW_URL = "https://preview.enduranceco.es"
UA = "enduranceco-tools/1.0"
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DISPATCH_CMD = ["gh", "workflow", "run", WORKFLOW, "-R", PREVIEW_REPO, "-f", "force=true"]
MANUAL_STEP = (f"GitHub → {PREVIEW_REPO} → Actions → «preview» → «Run workflow» (marca «force») → «Run workflow»\n"
               f"   https://github.com/{PREVIEW_REPO}/actions/workflows/{WORKFLOW}")


def say(msg=""):
    print(msg, flush=True)


def git(*args):
    if not shutil.which("git"):
        return None
    try:
        r = subprocess.run(["git", "-C", HERE, *args], capture_output=True, text=True, timeout=60)
    except (OSError, subprocess.TimeoutExpired):
        return None
    if r.returncode != 0:
        return None
    return r.stdout.strip()


def http_get(url, timeout=15):
    """(status, text) or (None, error message)."""
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Cache-Control": "no-cache", "Pragma": "no-cache"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception as e:  # DNS, proxy, TLS, timeout
        return None, f"{type(e).__name__}: {e}"


def gh_api(path):
    """GitHub REST GET: `gh api` if available (authenticated), else anonymous (public repos only)."""
    if shutil.which("gh"):
        try:
            r = subprocess.run(["gh", "api", path], capture_output=True, text=True, timeout=30)
            if r.returncode == 0:
                return json.loads(r.stdout)
        except (OSError, subprocess.TimeoutExpired, ValueError):
            pass
    code, text = http_get("https://api.github.com/" + path.lstrip("/"))
    if code == 200:
        try:
            return json.loads(text)
        except ValueError:
            return None
    return None


def now_hm(ts=None):
    t = ts or datetime.now(timezone.utc)
    try:
        from zoneinfo import ZoneInfo
        return t.astimezone(ZoneInfo("Europe/Madrid")).strftime("%H:%M") + " (Madrid)"
    except Exception:
        return t.astimezone(timezone.utc).strftime("%H:%M") + " UTC"


def parse_ts(s):
    try:
        return datetime.fromisoformat(s.replace("Z", "+00:00"))
    except Exception:
        return None


def remote_tip():
    out = git("ls-remote", f"https://github.com/{WEB_REPO}.git", f"refs/heads/{BRANCH}")
    if out:
        return out.split()[0]
    b = gh_api(f"repos/{WEB_REPO}/branches/{BRANCH}")
    return (b or {}).get("commit", {}).get("sha")


def resolve_target(sha):
    if not sha:
        git("fetch", "-q", "origin", BRANCH)
        full = git("rev-parse", f"origin/{BRANCH}")
        return full or remote_tip()
    full = git("rev-parse", "--verify", "-q", sha + "^{commit}")
    if not full:
        git("fetch", "-q", "origin", BRANCH)
        full = git("rev-parse", "--verify", "-q", sha + "^{commit}")
    return full or sha.strip().lower()


def contains(served, target):
    """True if the served commit is the target or a later commit of preview that contains it."""
    if not served:
        return False
    if served == target or (len(target) < 40 and served.startswith(target)):
        return True
    if git("cat-file", "-e", served + "^{commit}") is None:
        git("fetch", "-q", "origin", BRANCH)
    return git("merge-base", "--is-ancestor", target, served) is not None


def served_sha():
    code, text = http_get(f"{PREVIEW_URL}/preview-sha.txt?t={int(time.time())}")
    if code == 200:
        return text.strip().lower(), None
    return None, (f"HTTP {code}" if code else text)


def last_run():
    d = gh_api(f"repos/{PREVIEW_REPO}/actions/workflows/{WORKFLOW}/runs?per_page=1")
    runs = (d or {}).get("workflow_runs") or []
    return runs[0] if runs else None


def describe_run(run):
    if not run:
        return "no he podido leer las ejecuciones del workflow (ábrelas a mano: Actions → preview)"
    t = parse_ts(run.get("created_at", ""))
    state = run.get("conclusion") or run.get("status")
    return (f"última ejecución de «preview»: {now_hm(t) if t else '?'} · {run.get('event')} · {state} · "
            f"{run.get('html_url')}")


def dispatch():
    say("Lanzo la vista previa: " + " ".join(DISPATCH_CMD))
    if not shutil.which("gh"):
        say("   No hay `gh` en este entorno. Lánzala tú con tu herramienta de GitHub (workflow_dispatch de "
            f"{WORKFLOW} en {PREVIEW_REPO}, force=true) o pide a la persona que lo haga:\n   " + MANUAL_STEP)
        return False
    r = subprocess.run(DISPATCH_CMD, capture_output=True, text=True)
    out = (r.stdout + r.stderr).strip()
    if r.returncode == 0:
        say("   Lanzado. " + (out or ""))
        return True
    say(f"   No se pudo lanzar (código {r.returncode}): {out}\n   Paso manual:\n   " + MANUAL_STEP)
    return False


def diagnose(target, tip, served, started):
    say("\nNO LLEGÓ A TIEMPO: la vista previa sigue mostrando " + (served[:7] if served else "<nada>") +
        f" y tu commit es {target[:7]}. No digas a la persona que está publicado. Revisa en este orden:")
    run = last_run()
    say("  1. ¿Tu commit está en la rama `preview`? (la vista previa publica SOLO la punta de `preview`)")
    if tip and contains(tip, target):
        say(f"     Sí: origin/preview = {tip[:7]} lo contiene.")
    else:
        say(f"     NO: origin/preview = {(tip or '?')[:7]} no contiene {target[:7]}. ¿Subiste a otra rama? Haz el paso 3 de la "
            "skill enduranceco-publicar (merge de tu rama en `preview` y `git push origin preview`).")
    say("  2. ¿Se lanzó el workflow DESPUÉS de tu push? (el horario automático de GitHub no es fiable: lánzalo siempre)")
    say("     " + describe_run(run))
    rt = parse_ts((run or {}).get("created_at", ""))
    pushed = parse_ts(git("log", "-1", "--format=%cI", tip) or "") if tip else None
    if rt and pushed and rt < pushed:
        say(f"     Es ANTERIOR al último commit de `preview` ({now_hm(pushed)}): nadie lo ha lanzado desde tu cambio. "
            "Lánzalo con --dispatch o a mano:\n     " + MANUAL_STEP)
    elif rt and rt < started:
        say("     Si esa ejecución no es la tuya, lánzalo otra vez (--dispatch o a mano).")
    say("  3. ¿La ejecución terminó en verde?")
    concl = (run or {}).get("conclusion")
    if run and run.get("status") != "completed":
        say("     Aún está en marcha / en cola: espera a que acabe y vuelve a ejecutar esta herramienta.")
    elif concl and concl != "success":
        say(f"     Terminó en «{concl}»: abre la ejecución, mira el paso en rojo y vuelve a lanzarla. Si se repite, avisa a Smith.")
    elif run:
        say("     Sí. Si en el paso «Already live?» pone «nothing to do», relánzala con force=true.")
    say("  4. ¿GitHub Pages aún está propagando? Lo normal son 5-8 min tras el verde (caché de 10 min).")
    ut = parse_ts((run or {}).get("updated_at", ""))
    if ut:
        mins = (datetime.now(timezone.utc) - ut).total_seconds() / 60
        if mins < 12:
            say(f"     La ejecución terminó hace {mins:.0f} min: probablemente sí. Espera y repite: "
                f"python3 tools/preview_wait.py --sha {target[:7]}")
        else:
            say(f"     Terminó hace {mins:.0f} min: ya debería verse. Relanza con force (--dispatch); si sigue igual, avisa a Smith.")
    say("  5. ¿Miras la dirección correcta? Vista previa: https://preview.enduranceco.es (la web publicada es otra: enduranceco.es).")


def main():
    ap = argparse.ArgumentParser(description="Espera a que la vista previa muestre tu commit.")
    ap.add_argument("--sha", help="commit (o rama) que debe verse; por defecto la punta de origin/preview")
    ap.add_argument("--dispatch", action="store_true", help="lanzar el workflow de la vista previa (gh) antes de esperar")
    ap.add_argument("--timeout", type=int, default=900, help="segundos (900 = 15 min)")
    ap.add_argument("--interval", type=int, default=20, help="segundos entre comprobaciones")
    a = ap.parse_args()

    started = datetime.now(timezone.utc)
    t0 = time.time()
    target = resolve_target(a.sha)
    if not target:
        say("No sé qué commit esperar: no hay git ni acceso a GitHub. Pasa --sha <commit>.")
        return 1
    tip = remote_tip()
    say(f"Espero en {PREVIEW_URL} el commit {target[:7]} (origin/preview = {(tip or '?')[:7]}). Empiezo {now_hm()}.")
    if tip and not contains(tip, target):
        say(f"AVISO: {target[:7]} no está en la rama `preview` de GitHub: la vista previa nunca lo mostrará así. "
            "Haz merge de tu rama en `preview` y `git push origin preview` (paso 3 de la skill enduranceco-publicar).")

    served, err = served_sha()
    if contains(served, target):
        say(f"OK: la vista previa ya muestra {target[:7]} (tardó 0 min). Recarga con Ctrl+Shift+R.")
        return 0
    if a.dispatch:
        dispatch()
    else:
        say("Recuerda: el horario automático del workflow no es fiable. Si no lo has lanzado tras tu push, usa --dispatch.")

    fails = 0
    while True:
        if err:
            fails += 1
            say(f"  [{now_hm()}] no puedo leer {PREVIEW_URL}/preview-sha.txt ({err})")
            if fails >= 3 and served is None:
                say("\nNO PUEDO COMPROBARLO desde este entorno (¿red limitada?). " + describe_run(last_run()))
                say("NO digas «listo». Pide a la persona que abra https://preview.enduranceco.es/preview-sha.txt y "
                    f"confirme que pone {target[:7]} (lo normal: 5-8 min después de que el workflow termine en verde).")
                return 2
        else:
            fails = 0
            mins = (time.time() - t0) / 60
            say(f"  [{now_hm()}] la vista previa sirve {served[:7] if served else '<nada>'} · espero {target[:7]} · "
                f"{mins:.1f} min")
        if time.time() - t0 + a.interval > a.timeout:
            diagnose(target, remote_tip() or tip, served, started)
            return 1
        time.sleep(a.interval)
        served2, err = served_sha()
        served = served2 or served
        if contains(served2, target):
            mins = round((time.time() - t0) / 60)
            say(f"OK: la vista previa ya muestra {target[:7]} (tardó {mins} min). Recarga con Ctrl+Shift+R.")
            return 0


if __name__ == "__main__":
    sys.exit(main())
