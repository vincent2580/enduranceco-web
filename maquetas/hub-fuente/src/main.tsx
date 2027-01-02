import '@fontsource/outfit/latin-500.css'
import '@fontsource/outfit/latin-600.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/geist-mono/latin-400.css'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Solo en la vista previa: la barra para cambiar entre diseños, señalar cambios y copiarlos (maquetas/opciones/).
if (/^(preview\.|localhost$|127\.)/.test(location.hostname) && !navigator.webdriver) {
  for (const f of ['hub.js', 'barra.js']) {
    const s = document.createElement('script')
    s.src = `/maquetas/opciones/${f}?v=${Date.now()}`
    s.async = false
    document.body.append(s)
  }
}
