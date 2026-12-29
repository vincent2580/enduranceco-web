// Abre todas las pantallas a 1440×900 y 390×844 con las 2 marcas. Falla si hay errores de consola, desbordes, peticiones a otros
// sitios o algo guardado en el navegador. Uso: node scripts/check-screens.mjs <dirección de la maqueta> [carpeta de capturas]
// Ejemplo: node scripts/check-screens.mjs https://preview.enduranceco.es/maquetas/hub/
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

const [url = 'http://127.0.0.1:8000/maquetas/hub/', out] = process.argv.slice(2)
if (out) mkdirSync(out, { recursive: true })
const ROUTES = ['hoy', 'tareas', 'direccion', 'dashboard', 'proyectos', 'facturacion', 'facturacion/facturas', 'facturacion/cobros', 'facturacion/gastos', 'facturacion/impuestos', 'equipo', 'equipo/horarios', 'equipo/vacaciones', 'calendario', 'calendario?vista=mes', 'slack', 'slack?vista=actividad', 'slack?vista=automatizaciones', 'leads', 'leads/l-10', 'trafico', 'trafico/anuncios', 'trafico/redes', 'trafico/email', 'trafico/contenido', 'trafico/contenido?vista=piezas', 'trafico/contenido?vista=piezas&pieza=p-pensar', 'trafico/contenido?vista=calendario', 'trafico/contenido?vista=formularios&formulario=taller', 'trafico/contenido?vista=flujo&formulario=charla', 'asistente', 'como-funciona', 'ajustes']
const issues = new Set()
let seen = 0
const browser = await chromium.launch()
try {
  for (const [size, viewport] of [['escritorio', { width: 1440, height: 900 }], ['movil', { width: 390, height: 844 }]]) {
    for (const skin of ['endurance', 'generico']) {
      const phone = size === 'movil'
      const ctx = await browser.newContext({ viewport, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce', locale: 'es-ES' })
      const page = await ctx.newPage()
      let where = ''
      const bad = (m) => issues.add(`${where}: ${m}`)
      page.on('console', (m) => ['error', 'warning'].includes(m.type()) && bad(m.text()))
      page.on('pageerror', (e) => bad(e.message))
      page.on('request', (r) => !r.url().startsWith(new URL(url).origin) && !/^(data|blob):/.test(r.url()) && bad(`petición externa ${r.url()}`))
      page.on('response', (r) => r.status() >= 400 && bad(`${r.status()} ${r.url()}`))
      const check = async (name) => {
        await page.waitForSelector('h1')
        await page.evaluate(() => document.fonts.ready)
        await page.waitForTimeout(150)
        const s = await page.evaluate(() => ({
          over: document.documentElement.scrollWidth - innerWidth, lang: document.documentElement.lang, stored: localStorage.length + sessionStorage.length + document.cookie.length,
          robots: document.querySelector('meta[name=robots]')?.content ?? '', skin: document.documentElement.dataset.skin,
          pill: document.body.innerText.includes('Datos de demostración'), text: document.body.innerText, font: [...document.fonts].some((f) => f.status === 'loaded'),
        }))
        if (s.over > 0) bad(`desborda ${s.over} px`)
        if (s.lang !== 'es' || !/noindex/.test(s.robots)) bad('falta lang="es" o noindex')
        if (s.stored) bad('guarda algo en el navegador')
        if (s.skin !== skin) bad(`marca ${s.skin}`)
        if (!s.font) bad('no carga las letras')
        if (!s.pill) bad('falta «Datos de demostración»')
        if (/undefined|NaN|\[object/.test(s.text)) bad('texto roto')
        if (out) await page.screenshot({ path: `${out}/${name.replace(/\W+/g, '-')}-${skin}-${size}.png`, fullPage: true })
        seen++
      }
      where = `${skin} ${size} entrada`
      await page.goto(`${url}?skin=${skin}`)
      for (const r of ROUTES) {
        where = `${skin} ${size} /${r}`
        await page.goto(`${url}?skin=${skin}#/${r}`)
        await check(r)
      }
      for (const [list, name] of [['proyectos', 'ficha-proyecto']]) {
        where = `${skin} ${size} ${name}`
        await page.goto(`${url}?skin=${skin}#/${list}`)
        await page.locator(`#contenido a[href^="#/${list}/"]`).first().click()
        await page.waitForFunction((l) => location.hash.startsWith(`#/${l}/`), list)
        await check(name)
      }
      await ctx.close()
    }
  }
} finally {
  await browser.close()
}
console.log(issues.size ? [...issues].join('\n') : `Pantallas correctas: ${seen}, sin errores de consola, desbordes ni peticiones externas`)
process.exit(issues.size ? 1 : 0)
