/** Se usa UNA vez: saca de la web ya construida las piezas de npm (React, rutas, ventanas, gráficos, iconos) y las deja en piezas.mjs.
 *  Los nombres cortos son los del archivo index-Bnoh0BlV.js. Si se construye con npm (build.sh), esto no hace falta. */
import fs from 'node:fs'
import { createRequire } from 'node:module'
const esbuild = createRequire(process.env.HERRAMIENTAS ?? '/opt/npm-tools/node_modules/x.js')('esbuild')
const s = fs.readFileSync(process.argv[2], 'utf8')
const cut = s.indexOf('var __H=[') // desde aquí todo es la web, no las piezas
if (cut < 0) throw new Error('No es el archivo esperado')
const icons = {}
for (const m of s.matchAll(/\{name:(?:`([a-z0-9-]+)`|"([a-z0-9-]+)"),size:24,node:(\[\[(?:(?!\]\])[^])*\]\])/g)) icons[m[1] ?? m[2]] ??= (0, eval)(m[3])
const P = `{ F, J, createRoot: wu.createRoot, icon: R, slot: d4,
 router: { HashRouter: _i, Routes: ri, Route: ti, Navigate: Er, Outlet: ei, Link: vi, NavLink: xi, useParams: xn, useLocation: gn, useNavigate: vn, useSearchParams: wi },
 dialog: { Root: f7, Portal: g7, Overlay: v7, Content: S7, Title: E7, Description: e9, Close: n9 },
 menu: { Root: iA, Trigger: oA, Portal: sA, Content: lA, Label: uA, Item: dA, RadioGroup: fA, RadioItem: pA, ItemIndicator: mA },
 interruptor: { Root: TA, Thumb: ej }, pestanas: { Root: mj, List: gj, Trigger: vj, Content: bj },
 graficos: { ResponsiveContainer: Ve, BarChart: DG, XAxis: MV, YAxis: KV, Tooltip: NT, Bar: zB, Cell: PT, LabelList: Dj, CartesianGrid: JL } }`
const r = await esbuild.build({ stdin: { contents: `${s.slice(0, cut)};const __piezas = ${P}; export { __piezas as P }`, loader: 'js' }, bundle: true, format: 'esm', minify: true, treeShaking: true, pure: ['F.forwardRef', 'F.createContext', 'F.memo', 'F.lazy', 'R', 'gA', 'o7', 'c7', 'J.jsx', 'J.jsxs', 'Symbol', 'Symbol.for', 'Object.freeze', 'Object.fromEntries', 'Object.keys'], write: false, legalComments: 'none' })
fs.writeFileSync(new URL('piezas.mjs', import.meta.url), r.outputFiles[0].text)
fs.writeFileSync(new URL('iconos.json', import.meta.url), JSON.stringify(icons))
console.log('piezas', r.outputFiles[0].text.length, 'iconos', Object.keys(icons).length)
