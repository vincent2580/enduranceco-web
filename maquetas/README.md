# Maquetas

## Hub: `/maquetas/hub/`

Maqueta para hacer clic: cómo sería un sitio común para el equipo, sus proyectos y sus clientes. **Todo es ficticio**: clientes,
importes, correos y mensajes son inventados. Solo Vincent y Alejandro salen con su nombre. No hay servidor ni conexión con Slack,
Jira o el correo. Las acciones se simulan y no se guardan: al recargar, la demo empieza de cero. La página lleva `noindex,nofollow`.

| Carpeta | Qué es |
|---|---|
| `maquetas/hub/` | La web construida. **No se edita a mano**: la crea `build.sh` |
| `maquetas/hub-fuente/` | El código que se edita (React, TypeScript, Vite y Tailwind) |

**El repo es público.** Nunca pongas aquí clientes reales, importes reales, correos ni notas internas.

## Qué se cambia y dónde (rutas dentro de `maquetas/hub-fuente/`)

| Quiero cambiar | Archivo |
|---|---|
| **Nombre del asistente de IA** | `src/nombre-asistente.ts`, una sola línea (`NOMBRE_ASISTENTE`) |
| Personas y proyectos de Endurance | `src/data/endurance/team.ts` |
| Clientes, contactos, oportunidades y contratos | `src/data/endurance/crm.ts` |
| Tareas, agenda, decisiones, ayudas y horas | `src/data/endurance/work.ts` |
| Tareas y acciones de partida (reuniones, llamadas, visitas y sus subtareas) | `src/state/tareas.ts`; lo que se puede hacer con ellas, en `src/state/acciones.ts`; la ventana y la tarjeta, en `src/components/acciones/` |
| Canales y mensajes de Slack | `src/data/endurance/slack.ts` |
| Propuestas y borradores del asistente | `src/data/endurance/asistente.ts` |
| Ficha de cliente: CIF, más personas, chats y notas de partida (las dos marcas) | `src/data/ficha.ts` |
| Tráfico: ideas, piezas, contactos y cifras (las dos marcas) | `src/data/trafico.ts` |
| Calendario: qué se ve, colores, festivos y botones rápidos | `src/pages/calendario/util.ts` |
| Slack: directos, emojis, estados y automatizaciones de ejemplo (las dos marcas) | `src/data/slack-extra.ts` |
| Leads de infoproductos: productos, etapas y conversaciones (las dos marcas) | `src/data/leads.ts` |
| Flujo de correos del ebook: pasos, condiciones y asuntos (las dos marcas) | `src/data/flujo.ts` |
| Los mismos datos de la marca genérica («Norte Consultores») | `src/data/generico/` |
| **Colores, letras y esquinas** | `src/styles.css`, bloques `[data-skin='endurance']` y `[data-skin='generico']` |
| Nombre de empresa, logo, colores de los gráficos y miniaturas | `src/skins/index.ts` (los logos están en `public/brand/`) |
| Textos de los módulos | `src/skins/index.ts`, lista `MODULES` |
| Menú | `src/components/layout/nav.ts` |
| Textos de una pantalla | `src/pages/<Pantalla>.tsx` y su carpeta |
| Visita guiada | `src/tour/steps.ts` |

Si cambias un color en `styles.css`, cámbialo también en `src/skins/index.ts`: los gráficos lo leen de ahí.
Las fechas de los datos son relativas a hoy (`0` = hoy, `-1` = ayer), así que la demo siempre parece reciente.

## Tareas y acciones

Todo es una tarea. Si tiene tipo (reunión, llamada, videollamada, visita o evento) es una «acción»: lleva hora y sale en el calendario.
Cualquiera puede tener subtareas, que heredan cliente y oportunidad y se mueven de día con ella. Se crean con «Crear», arriba, desde
cualquier pantalla, y también desde un mensaje de Slack, el chat de la ficha o un hueco del calendario. Las tareas de los proyectos y la
agenda del equipo salen en la misma lista.

## Pantallas y módulos

- **Siempre están:** Hoy, Tareas, Proyectos, Equipo (con Horarios y Vacaciones) y Ajustes.
- **Se encienden y apagan en Ajustes:** Dirección, Calendario, Slack, Leads, Tráfico, Facturación y El asistente propone. «Cómo funciona» no sale en el menú: se abre desde Ajustes o el buscador.
- **Gráficas:** líneas, embudo y barras en `src/components/graficas.tsx`; comparador en `src/pages/Comparar.tsx`.
- **Botones:** los secundarios van rellenos (`--boton` en `styles.css`), sin línea; los de añadir usan `components/nuevo.tsx` (guiones largos).
- **Ofertas:** servicios e infoproductos en `src/data/ofertas.ts` (duración, quién lo da, página y correo); las fechas libres se calculan en `src/lib/huecos.ts`.
- **Tráfico:** cifras y campañas en `src/data/captacion.ts`; formularios en `src/data/formularios.ts`; los correos de cada formulario en `src/data/flujo.ts`.
  Para que uno empiece apagado: `modules` en `src/state/hub.tsx`.
- **Enlaces directos:** `/maquetas/hub/?skin=generico` abre la marca genérica; `/maquetas/hub/?ver=alejandro` abre como Alejandro.

## Construir, comprobar y publicar

Hace falta Node 22 o posterior. Desde la raíz del repo:

```
bash maquetas/hub-fuente/build.sh      # instala, construye y cambia maquetas/hub/
python3 tools/web_check.py .           # tiene que decir: web_check: OK
```

Sin acceso a npm (por ejemplo, desde el chat de Claude): `node maquetas/hub-fuente/scripts/sin-npm/construir.mjs`. Usa las librerías ya
extraídas en `piezas.mjs`; si cambia `package.json`, construye con `build.sh`.

Sube juntos los cambios de `hub-fuente/` y de `hub/`. Para verla en local: `python3 -m http.server 8000` y abre
http://localhost:8000/maquetas/hub/ . Para publicar, sigue `.claude/skills/enduranceco-publicar/SKILL.md`, como en el resto de la web.

Comprobaciones de la maqueta, desde `maquetas/hub-fuente/`:

- `npm run check:data`: los datos cuadran (fechas, totales, referencias). Pásala siempre que cambies datos.
- `npm run check:actions` y `npm run check:screens`: prueban las acciones y abren todas las pantallas. Necesitan un navegador
  (`npx playwright install chromium`, una vez); la segunda, además, la web abierta en local.

`check:data` también exige cantidades mínimas (por ejemplo, 8 propuestas y 6 decisiones). Si quieres menos, cambia el número en
`scripts/check-data.mjs`.

## Quitarla

Borra `maquetas/hub/` y `maquetas/hub-fuente/` en una rama nueva y publica. Ninguna otra página de la web la usa. Si no quedan más
maquetas, borra también este archivo, las líneas de `maquetas/` en `.gitignore` y la línea de `CLAUDE.md`.
