/** Construye maquetas/hub/ desde src/ sin instalar paquetes, para entornos sin acceso a npm. Usa esbuild y tailwindcss ya instalados
 *  y las piezas guardadas en piezas.mjs. Uso, desde cualquier sitio:  node maquetas/hub-fuente/scripts/sin-npm/construir.mjs
 *  Con npm, lo normal sigue siendo build.sh. Un icono nuevo de lucide se añade solo si react-icons lo tiene. */
import crypto from 'node:crypto'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..'), SRC = path.join(ROOT, 'src'), OUT = path.resolve(process.env.SALIDA ?? path.join(ROOT, '../hub'))
const TOOLS = process.env.HERRAMIENTAS ?? '/opt/npm-tools/node_modules/x.js'
const need = createRequire(TOOLS), esbuild = need('esbuild')
const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(path.join(d, f.name)) : [path.join(d, f.name)]))
const code = files(SRC).filter((f) => /\.tsx?$/.test(f))
const text = code.map((f) => fs.readFileSync(f, 'utf8')).join('\n')

// ---- iconos: los que pide el código
const iconFile = path.join(HERE, 'iconos.json'), icons = JSON.parse(fs.readFileSync(iconFile, 'utf8'))
const used = [...new Set([...text.matchAll(/import \{([^}]*)\} from 'lucide-react'/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(' as ')[0])).filter((x) => x && !x.startsWith('type ')))]
const kebab = (x) => x.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([a-z])(\d)/g, '$1-$2').toLowerCase()
/** Nombres antiguos de lucide que el código usa y sus nombres de ahora. */
const alias = { 'circle-help': 'circle-question-mark', palmtree: 'tree-palm', 'table-2': 'table-2', 'link-2': 'link-2', 'file-pen-line': 'file-pen-line' }
for (const n of used) {
  const k = kebab(n)
  if (icons[k] ?? icons[alias[k]]) continue
  const f = need('react-icons/lu')[`Lu${n}`]
  if (!f) { console.error(`Falta el icono ${n} (${k})`); process.exitCode = 1; continue }
  let tree
  Function('GenIcon', `return ${f.toString().replace(/GenIcon\w*|\(0, *[\w$.]+\)/g, 'GenIcon')}`)((t) => { tree = t; return () => null })({})
  icons[k] = tree.child.map((c, i) => [c.tag, { ...c.attr, key: `k${i}` }])
  fs.writeFileSync(iconFile, JSON.stringify(icons))
}
const from = (o, names) => `${names.map((n) => `export const ${n} = P.${o}.${n}`).join('\n')}`
const REACT = ['Children', 'Fragment', 'StrictMode', 'cloneElement', 'createContext', 'createElement', 'forwardRef', 'isValidElement', 'memo', 'useCallback', 'useContext', 'useEffect', 'useId', 'useLayoutEffect', 'useMemo', 'useReducer', 'useRef', 'useState', 'useSyncExternalStore']
const head = `import { P } from 'piezas'\n`
const SHIM = {
  react: `${head}${from('F', REACT)}\nexport default P.F`,
  'react/jsx-runtime': `${head}${from('J', ['jsx', 'jsxs', 'Fragment'])}`,
  'react-dom/client': `${head}export const createRoot = P.createRoot`,
  'react-router': head + from('router', ['HashRouter', 'Routes', 'Route', 'Navigate', 'Outlet', 'Link', 'NavLink', 'useParams', 'useLocation', 'useNavigate', 'useSearchParams']),
  '@radix-ui/react-dialog': head + from('dialog', ['Root', 'Portal', 'Overlay', 'Content', 'Title', 'Description', 'Close']),
  '@radix-ui/react-dropdown-menu': head + from('menu', ['Root', 'Trigger', 'Portal', 'Content', 'Label', 'Item', 'RadioGroup', 'RadioItem', 'ItemIndicator']),
  '@radix-ui/react-switch': head + from('interruptor', ['Root', 'Thumb']),
  '@radix-ui/react-tabs': head + from('pestanas', ['Root', 'List', 'Trigger', 'Content']),
  '@radix-ui/react-slot': `${head}export const Slot = P.slot('Slot')`,
  recharts: head + from('graficos', ['ResponsiveContainer', 'BarChart', 'XAxis', 'YAxis', 'Tooltip', 'Bar', 'Cell', 'LabelList', 'CartesianGrid']),
  'lucide-react': head + used.map((n) => { const k = kebab(n); return `export const ${n} = P.icon(${JSON.stringify({ name: k, size: 24, node: icons[k] ?? icons[alias[k]] })})` }).join('\n'),
}
const js = (await esbuild.build({
  entryPoints: [path.join(SRC, 'main.tsx')], bundle: true, format: 'esm', target: 'es2022', minify: true, write: false, jsx: 'automatic', charset: 'utf8', legalComments: 'none',
  plugins: [{
    name: 'hub',
    setup(b) {
      b.onResolve({ filter: /^@\// }, (a) => { const p = path.join(SRC, a.path.slice(2)); return { path: [p, `${p}.ts`, `${p}.tsx`, `${p}/index.ts`, `${p}/index.tsx`].find((x) => fs.existsSync(x) && fs.statSync(x).isFile()) } })
      b.onResolve({ filter: /\.css$/ }, (a) => ({ path: a.path, namespace: 'vacio' }))
      b.onLoad({ filter: /.*/, namespace: 'vacio' }, () => ({ contents: '' }))
      b.onResolve({ filter: /^piezas$/ }, () => ({ path: path.join(HERE, 'piezas.mjs') }))
      b.onResolve({ filter: /^[^./]/ }, (a) => (a.path in SHIM ? { path: a.path, namespace: 'pieza' } : /^(clsx|tailwind-merge|class-variance-authority)$/.test(a.path) ? { path: need.resolve(a.path).replace(/\.js$/, (x) => { const m = need.resolve(a.path).replace(/\.js$/, '.mjs'); return fs.existsSync(m) ? '.mjs' : x }) } : undefined))
      b.onLoad({ filter: /.*/, namespace: 'pieza' }, (a) => ({ contents: SHIM[a.path], resolveDir: HERE }))
    },
  }],
})).outputFiles[0].text

// ---- estilos: los de Tailwind que usa el código, más las letras que ya estaban
const tw = path.dirname(need.resolve('tailwindcss/package.json'))
const { compile } = await import(path.join(tw, 'dist/lib.mjs'))
const css = await compile(`@import 'tailwindcss';\n${fs.readFileSync(path.join(SRC, 'styles.css'), 'utf8')}`, { base: SRC, loadStylesheet: async (id) => { const p = id === 'tailwindcss' ? path.join(tw, 'index.css') : path.join(tw, id); return { path: p, base: path.dirname(p), content: fs.readFileSync(p, 'utf8') } } })
const words = [...new Set(text.split(/[\s"'`]+/).flatMap((w) => [w, w.replace(/^[{(,]+|[}),;:]+$/g, '')]))]
const letras = fs.readFileSync(path.join(HERE, 'letras.css'), 'utf8')
const style = (await esbuild.transform(letras + css.build(words), { loader: 'css', minify: true, target: ['chrome111', 'safari16.4', 'firefox128'], charset: 'utf8' })).code

const name = (t, ext) => `index-${crypto.createHash('sha256').update(t).digest('base64url').replace(/[-_]/g, '').slice(0, 8)}.${ext}`
const J = name(js, 'js'), C = name(style, 'css'), A = path.join(OUT, 'assets')
fs.mkdirSync(A, { recursive: true })
for (const f of fs.readdirSync(A)) if (/^index-.*\.(js|css)$/.test(f)) fs.rmSync(path.join(A, f))
fs.writeFileSync(path.join(A, J), js)
fs.writeFileSync(path.join(A, C), style)
const html = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8')
fs.writeFileSync(path.join(OUT, 'index.html'), html.replace(/index-[\w-]+\.js/, J).replace(/index-[\w-]+\.css/, C))
console.log(`${J} ${(js.length / 1024).toFixed(0)} kB, ${C} ${(style.length / 1024).toFixed(0)} kB`)
