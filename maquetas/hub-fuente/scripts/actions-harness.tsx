// Monta solo el estado (sin pantallas) y lo deja en window.hub para check-actions.mjs. No entra en la aplicación.
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import * as sel from '../src/lib/selectors'
import { useAcciones } from '../src/state/acciones'
import { HubProvider, useHub } from '../src/state/hub'

function Expose() {
  Object.assign(window, { hub: useHub(), acc: useAcciones(), sel })
  return null
}
flushSync(() => createRoot(document.getElementById('root')!).render(<HubProvider><Expose /></HubProvider>))
