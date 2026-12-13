# enduranceco.es

Web de **Endurance & Co** (Vincent Guacaran y Alejandro Mendoza): formación comercial, consultoría y CRM a medida.

- Web estática en **GitHub Pages** (rama `main`, carpeta raíz). Dominio `enduranceco.es` (archivo `CNAME`), DNS en Route 53.
  **Un push a `main` se publica en ~1 minuto.**
- Sin cookies, sin analítica, sin fuentes ni peticiones externas.
- Correo: `info@enduranceco.es` (Zoho Mail, centro de datos UE).

## Cómo se cambia (Smith, el Claude de Vincent y el de Alejandro)
Nadie sube cambios directamente a `main`. Cada cambio va en su rama (`claude/…`, `smith/…`), se enseña en la rama `preview`
(**https://preview.enduranceco.es**, marcada «VISTA PREVIA», sin indexar) y se publica con un pull request a `main` que fusiona
una persona. Reglas para las IA: `CLAUDE.md` y `.claude/skills/enduranceco-web/SKILL.md`. Comprobación ligera: `python3 tools/web_check.py`.

## Estructura
| Ruta | Qué es |
|---|---|
| `index.html`, `assets/` | Inicio (hero con el eslogan, pendiente de decidir; ¿Quién eres?, Qué hacemos, Cómo funciona, El método, Quiénes somos) |
| `talleres/`, `crm-a-medida/`, `ia-y-automatizacion/`, `contacto/` | Páginas en profundidad |
| `aviso-legal/`, `privacidad/` | Páginas legales |
| `marca/` | Hoja de marca (protegida con código, `noindex`) |
| `shared/` | Imágenes, logos de marca, iconos, fuentes y datos compartidos |
| `404.html` | Además envía los enlaces antiguos (`/final/`, `/nueva/`, propuestas de diciembre) a la raíz |

Las propuestas de diseño de diciembre de 2026 ya no están en la web pública: su historia (imágenes) está en la Bitácora,
sección «Propuestas» y «Smith» (https://bitacora.enduranceco.es).

## Eslogan
El eslogan está **pendiente de decidir**. «Rumbo al cierre.» **ya no se usa** (en ningún texto, título ni logo): puede leerse
como «cierre del negocio». Los logos `shared/brand/proa-lockup-slogan-*.svg` lo llevan todavía y no se usan; en el pie va el
logo sin eslogan (`proa-lockup-horizontal-light.svg`).
