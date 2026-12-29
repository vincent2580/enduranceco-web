import { X } from 'lucide-react'
import * as DialogP from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'

/** Ventana grande con lo de detrás oscurecido y difuminado. La usan el correo y los documentos. En el móvil sube desde abajo. */
export function Ventana({ icon, title, sub, actions, children, onClose, encima }: { icon: ReactNode; title: string; sub?: ReactNode; actions?: ReactNode; children: ReactNode; onClose: () => void; /** Se abre desde otra ventana. */ encima?: boolean }) {
  return (
    <DialogP.Root open onOpenChange={(o) => !o && onClose()}>
      <DialogP.Portal>
        <DialogP.Overlay data-fondo className={`fixed inset-0 ${encima ? 'z-[64]' : 'z-[60]'} bg-[rgb(14_26_51/0.52)] backdrop-blur-[3px]`} />
        <DialogP.Content aria-describedby={undefined} data-ventana className={`animate-rise fixed inset-x-0 bottom-0 ${encima ? 'z-[65]' : 'z-[61]'} flex h-[calc(100dvh-10px)] flex-col overflow-hidden rounded-t-2xl border-t-4 border-t-primary bg-card shadow-2xl outline-none sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:h-auto sm:max-h-[90dvh] sm:w-[min(880px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl`}>
          <header className="flex shrink-0 items-start gap-3 border-b px-5 py-3.5">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">{icon}</span>
            <div className="min-w-0 flex-1"><DialogP.Title className="text-lg leading-snug break-words">{title}</DialogP.Title>{sub && <div className="text-[13px] text-muted-foreground">{sub}</div>}</div>
            {actions}
            <DialogP.Close aria-label="Cerrar" className="-mr-1.5 grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"><X size={18} /></DialogP.Close>
          </header>
          {children}
        </DialogP.Content>
      </DialogP.Portal>
    </DialogP.Root>
  )
}
