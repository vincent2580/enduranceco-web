import { useSyncExternalStore } from 'react'

/** Diseño elegido en la barra de la vista previa (maquetas/opciones/): <html data-op-id="k">. Sin barra, el de serie. */
export const useOpcion = (id: string, serie: string): string =>
  useSyncExternalStore(
    (avisa) => {
      const o = new MutationObserver(avisa)
      o.observe(document.documentElement, { attributes: true })
      return () => o.disconnect()
    },
    () => document.documentElement.getAttribute(`data-op-${id}`) ?? serie,
  )
