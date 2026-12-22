# Propuestas para clientes

Guía para quien edite esta carpeta (también con Claude). Se publica como el resto de la web:
rama propia → vista previa → PR a `main` (`.claude/skills/enduranceco-publicar/SKILL.md`).

## GlobalSys: cuatro propuestas de web y cuatro ideas de logo
Dirección: `/propuestas/globalsys/`. Ninguna página del sitio la enlaza y todas llevan `noindex,nofollow`: mantenlo así.

| Dirección | Propuesta | Logo que muestra | Hecha con |
|---|---|---|---|
| `p01-clasico/` | Corporativo claro | L1 · Globo esencial | Astro |
| `p02-producto/` | Producto primero | L4 · Monograma GS | React + Vite + Tailwind |
| `p03-perfil/` | Guía por perfil | L3 · Escudo-globo | Vue + Vite |
| `p04-historia/` | Del papel a los datos | L2 · Órbita | JavaScript + GSAP (Vite) |
| `logo/` | Las cuatro ideas de logo, explicadas | todas | HTML |

- **`globalsys/`** es lo que se publica. **`globalsys-fuente/`** es el código que se edita.
- Las carpetas `globalsys/p01-…` a `p04-…` se generan: **no las edites a mano**, el siguiente build las reemplaza.
- `globalsys/index.html` (portada), `globalsys/landing/`, `globalsys/logo/` y `globalsys/shared/` sí se editan directamente
  (menos `shared/data/content.json` y `content.js`, que se generan).

## Qué quiero cambiar → dónde
| Cambio | Archivo |
|---|---|
| Textos comunes (productos, módulos, perfiles, preguntas, contacto, demo) | `globalsys-fuente/_content/build_content.py` |
| Textos propios de una propuesta, su diseño y sus pantallas | `globalsys-fuente/p0N-…/src/` |
| Colores y radios | `globalsys/shared/brand/tokens.css` |
| Tipografías | `globalsys/shared/fonts/` (archivos locales) y las variables `--font-…` de `tokens.css` |
| Ilustraciones | `globalsys/shared/img/` (cada una en tres tamaños: sin sufijo, `-1024` y `-640`) |
| Portada con las cuatro propuestas | `globalsys/index.html`; estilos en `globalsys/landing/globalsys-review.css` |
| Títulos en la barra superior de cada propuesta | `globalsys/shared/data/proposals.json` |
| Logos | `globalsys/logo/l1-…` a `l4-…`: `-horizontal` (fondo claro), `-oscuro` (fondo oscuro), `-icono`, `-favicon`, `-mono` |
| Qué logo lleva cada propuesta | busca `/logo/l` en `globalsys-fuente/p0N-…/` |
| Capturas de la portada (opcional, tras un cambio visible) | `python3 propuestas/globalsys-fuente/capturas.py` |

## Reconstruir y comprobar
```
bash propuestas/globalsys-fuente/build.sh                # textos + las cuatro propuestas + web_check
bash propuestas/globalsys-fuente/build.sh p02-producto   # solo una
python3 tools/web_check.py .
python3 -m http.server 8000                              # y abre http://localhost:8000/propuestas/globalsys/
```
- Hace falta Node 22 o superior y Python 3. Sube juntos el cambio en `globalsys-fuente/` y el resultado en `globalsys/`.
- Cambios solo en `shared/`, `landing/`, `logo/` o la portada: no hace falta reconstruir.
- Todas las direcciones empiezan por `/propuestas/globalsys/`. Si la carpeta cambia de sitio, reemplaza ese texto en
  `globalsys/` y `globalsys-fuente/` y reconstruye.
- Este repositorio es público: aquí no van precios, notas internas ni datos personales.

## Reglas del contenido
- Se trata al visitante de «usted», con vocabulario de corredurías (póliza, recibo, ramo, siniestro).
- Lo que GlobalSys no ha confirmado (clientes, cifras, fechas) lleva la marca «Por confirmar»: atributo `data-confirm`, lista
  `CONFIRM` en `build_content.py`. No la quites hasta que lo confirmen.
- Las demos usan datos ficticios y los formularios no envían nada.
- Los logos son ideas en borrador: antes de adoptar uno hay que comprobar que la marca esté libre.

## Quitar
- **Todo:** `git rm -r propuestas/globalsys propuestas/globalsys-fuente` → PR a `main`.
- **Una propuesta:** borra su carpeta en `globalsys/` y en `globalsys-fuente/`, su línea en `shared/data/proposals.json`, su
  `<article class="card">`, su fila de la tabla y su captura en `globalsys/index.html`, y su nombre en `build.sh` y `capturas.py`.
  Cambia también «cuatro» en los textos de la portada.
