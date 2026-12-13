---
name: enduranceco-publicar
description: THE standard step-by-step procedure to publish a change of enduranceco.es - branch, check, push, preview branch, launch the preview, WAIT AND VERIFY with tools/preview_wait.py, show the person, PR to main, verify live with tools/live_wait.py, log the entrega, undo. Use it every time a web change has to be seen or published - "publicar la web", "publica el cambio", "súbelo a la vista previa", "enséñamelo en la vista previa", "sube los cambios", "despliega", "no se ven los cambios", "no veo nada", "sigue saliendo lo de antes", "ya está publicado?", "deploy", "publish", "push to preview", "preview not updating", "changes not showing", "go live". Never say a change is published before the tool prints OK.
---

# Publicar un cambio de enduranceco.es — paso a paso

Para el Claude de Vincent, el de Alejandro y Smith. Reglas de fondo: `CLAUDE.md`; mapa y marca: skill `enduranceco-web`.
**Regla de oro: nunca digas que está publicado (ni «ya está, recarga») sin haberlo comprobado con la herramienta.**
Subir un commit no es publicar: hay un workflow, GitHub Pages y una caché de 10 min por medio.

## Dos sitios
| | Rama | Quién lo publica | Tarda (normal) |
|---|---|---|---|
| Vista previa https://preview.enduranceco.es | `preview` | workflow `preview.yml` de `vincent2580/enduranceco-preview` (lánzalo tú; su horario no es fiable) | workflow ~30 s + **5–8 min** de Pages y caché |
| Web publicada https://enduranceco.es | `main` | GitHub Pages, solo tras fusionar un PR | **1–5 min** de build (Pages puede ir lento) + hasta 10 min de caché |

## Los pasos (no te saltes ninguno; cada uno tiene su «hecho cuando»)

**0. Antes de tocar nada**
```
git fetch origin
gh pr list -R vincent2580/enduranceco-web        # o la pestaña «Pull requests» en GitHub
git branch -r
git switch -c claude/<tema> origin/main          # Smith: smith/<tema>
```
Hecho cuando: estás en tu rama nueva desde `origin/main` y ningún PR/rama abierta de otro toca tus archivos (si alguno los
toca: no los edites; dilo y espera o trabaja sobre esa rama, avisándolo en tu PR).

**1. Cambiar y comprobar**
Edita (mapa y marca en la skill `enduranceco-web`). Si tocas `assets/site.css` o `site.js`, sube el `?v=AAAAMMDD`.
```
python3 tools/web_check.py
```
Hecho cuando: imprime `web_check: OK` y has mirado la página en local (`python3 -m http.server 8000`) a ancho móvil y escritorio.

**2. Commit y push de TU rama**
```
git add -A && git commit -m "<qué cambia, en una línea>"
git push -u origin claude/<tema>
```
Hecho cuando: `git status` dice «up to date with origin/claude/<tema>».

**3. Llevarlo a `preview`** (nunca `--force`: ahí puede haber trabajo de otros)
```
git fetch origin && git switch preview && git merge origin/preview
git merge --no-ff claude/<tema> && git push origin preview
git switch claude/<tema>
```
Hecho cuando: `git log -1 origin/preview` es tu merge. Anota el sha: es el que verá la vista previa.
Si hay conflicto: para y avisa a la persona; no lo resuelvas pisando el trabajo de otro.

**4. Lanzar la vista previa**
```
python3 tools/preview_wait.py --dispatch
```
Con `gh` la lanza sola. Sin `gh`: usa tu herramienta de GitHub (workflow_dispatch de `preview.yml` en
`vincent2580/enduranceco-preview`, `force=true`) o pide a la persona: GitHub → enduranceco-preview → Actions → preview →
Run workflow. **No confíes en el horario automático**: el 13 dic no se disparó en todo el día.
Hecho cuando: hay una ejecución de «preview» lanzada después de tu push.

**5. Esperar y verificar** — la herramienta del paso 4 se queda esperando; si la cortaste: `python3 tools/preview_wait.py`
Hecho cuando: imprime `OK: la vista previa ya muestra <sha7>`. Lo normal son **5–8 min** tras el verde del workflow.
Mientras tanto, a la persona solo: «Lo estoy publicando en la vista previa; tarda unos 5–8 minutos, te aviso cuando esté.»
Si sale `NO LLEGÓ A TIEMPO`, sigue su diagnóstico (y la sección de abajo). Si sale `NO PUEDO COMPROBARLO` (red limitada),
pide a la persona que abra https://preview.enduranceco.es/preview-sha.txt y te diga si pone tu sha7.

**6. Avisar a la persona** (solo después del OK)
«Ya está en la vista previa: https://preview.enduranceco.es/<página> . Recarga con Ctrl+Shift+R (Mac: Cmd+Shift+R) o
ábrela en una ventana de incógnito; en el móvil, cierra la pestaña y ábrela de nuevo. Mira <qué y dónde>.»
Hecho cuando: le has dicho qué mirar y dónde (sección, pestaña, tarjeta).

**7. Aprobación → PR a `main`** (desde TU rama, nunca desde `preview`)
```
gh pr create -R vincent2580/enduranceco-web --base main --head claude/<tema> \
  --title "<qué cambia>" --body "Qué cambia: … · Dónde: … · Vista previa: https://preview.enduranceco.es/<página>"
```
Sin `gh`: abre el PR en GitHub con ese título y cuerpo. Espera el `web-check` en verde.
Fusionar = publicar: **solo con el OK explícito de la persona a ese PR** («publícalo», «fusiónalo»). Lo normal es que pulse
«Merge» ella; si te pide que lo hagas tú: `gh pr merge <n> --merge`.
Hecho cuando: el PR está «Merged».

**8. Verificar la web publicada**
```
git fetch origin
python3 tools/live_wait.py --expect "<un texto nuevo de tu cambio>"      # --path /talleres/ si no es la portada
```
Hecho cuando: imprime `OK: la web publicada ya muestra <sha7>`. Entonces sí: «Publicado en https://enduranceco.es/… ;
recarga con Ctrl+Shift+R». Después, si `preview` se quedó atrás: `git switch preview && git merge origin/main && git push origin preview`.

**9. Registrar la entrega**
Conector de la Bitácora: `registrar_entrega` (kind `enlace`, url de la página publicada, título corto, `grupo`
«Web · <tema> · <fecha>», camino `marca-y-web`). Sin conector: dile a la persona qué registrar. Smith: `tools/smith_log.py`.
Hecho cuando: la entrega aparece en la Bitácora («Entregas»).

**10. Deshacer** (si algo salió mal en la web publicada)
```
git fetch origin && git switch -c claude/deshacer-<tema> origin/main
git revert -m 1 <sha del merge>      # sin -m 1 si era un commit normal
git push -u origin claude/deshacer-<tema>   # → PR a main → OK de la persona → merge → paso 8
```
Nunca `reset` ni `push --force` en `main`.

## Si no se ven los cambios (revisa en este orden)
1. **¿Dirección correcta?** Vista previa = preview.enduranceco.es (rama `preview`); web = enduranceco.es (solo `main`).
2. **¿Tu commit está en `preview`?** `git fetch origin && git log --oneline -3 origin/preview`. Subir solo tu rama no basta (paso 3).
3. **¿Se lanzó el workflow después de tu push?** Actions de enduranceco-preview. Si no: paso 4.
4. **¿Terminó en verde?** Si pone «Already live: nothing to do», relánzalo con `force=true`.
5. **¿Propagación?** `preview-sha.txt` (o `live_wait.py`) aún muestra el anterior → espera: 5–8 min es normal.
6. **¿Caché del navegador?** Ctrl+Shift+R / incógnito / cerrar la pestaña en el móvil.
7. **¿CSS o JS?** Las páginas interiores cargan `site.css`/`site.js` sin `?v=`: sube el `?v=` (paso 1) o espera 10 min.
8. **¿Está donde miras?** Puede estar en otra página, en una pestaña o en el reverso de una tarjeta: di dónde exactamente.

**Ejemplo real (13 dic 2026).** Un cambio se subió a `preview`. El horario del workflow no se disparó en todo el día. Se
lanzó a mano a las 20:40 (Madrid) y quedó en verde a las 20:41, pero `preview-sha.txt` siguió mostrando el commit anterior
hasta las 20:47–20:48. A los 2 minutos se le dijo a la persona «ya está, recarga»: vio la página vieja dos veces.
Con esta skill: paso 4 (lanzarlo), paso 5 (esperar el OK, ~7 min) y solo entonces el paso 6.

## Herramientas (Python estándar, sin instalar nada)
- `tools/preview_wait.py [--sha <sha>] [--dispatch] [--timeout 900]` — espera la vista previa (salida 0 OK, 1 diagnóstico, 2 sin red).
- `tools/live_wait.py [--sha <sha>] [--expect "<texto>"] [--path /<página>/] [--timeout 900]` — espera la web publicada.
- `tools/web_check.py` — enlaces rotos, peticiones externas, secretos (no mira textos ni diseño: eso lo miras tú).
