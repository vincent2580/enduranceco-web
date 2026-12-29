import { IA } from '@/nombre-asistente'
import { CalendarClock, ChevronDown, Mail, MessageCircleOff } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { OrgLink, PersonChip } from '@/components/shared'
import { Button, Card, Progress } from '@/components/ui'
import type { Contract, Org } from '@/data/types'
import { daysFromToday, fmtAgo, fmtDate, fmtMoney, plural } from '@/lib/format'
import { contractsEndingSoon, isClient, money, orgOf, orgsWithoutContact, realProjects } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { CorreoVentana } from '../cliente/Correo'
import { followUp } from './extra-data'

/** Aviso que se abre y enseña sus filas. */
function Aviso({ icon, title, text, count, open, onToggle, id }: { icon: ReactNode; title: string; text: string; count: number; open: boolean; onToggle: () => void; id: string }) {
  return (
    <button type="button" aria-expanded={open} aria-controls={id} disabled={!count} onClick={onToggle} className={cn('flex w-full items-start gap-3 px-5 py-4 text-left -outline-offset-2 transition-colors enabled:hover:bg-muted/60', open && 'bg-muted/60')}>
      <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', count ? 'bg-warn-soft text-warn' : 'bg-ok-soft text-ok')}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-[13px] text-muted-foreground">{text}</span>
      </span>
      {count > 0 && <ChevronDown size={16} className={cn('mt-1 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} aria-hidden />}
    </button>
  )
}
const Fila = ({ children, action }: { children: ReactNode; action: ReactNode }) => (
  <li className="flex flex-wrap items-center gap-x-4 gap-y-2.5 px-5 py-3">
    <div className="min-w-0 flex-1 basis-64 text-sm">{children}</div>
    {action}
  </li>
)

/** Dos cifras y dos avisos. Los avisos se abren aquí mismo y se resuelven con un correo del asistente. */
export function Resumen() {
  const { ds } = useHub()
  const [open, setOpen] = useState<'contratos' | 'contacto' | null>(null)
  const [mail, setMail] = useState<{ org: Org; contract?: Contract } | null>(null)
  const m = money(ds)
  const active = realProjects(ds).filter((p) => p.status !== 'terminado' && p.status !== 'en_pausa')
  const risk = active.filter((p) => p.health === 'rojo').length
  const ending = contractsEndingSoon(ds)
  const silent = orgsWithoutContact(ds).filter((o) => isClient(ds, o.id))
  const share = Math.round((m.invoiced / m.contracted) * 100)
  const toggle = (k: 'contratos' | 'contacto') => setOpen(open === k ? null : k)
  const showing = open === 'contratos' ? ending.length > 0 : open === 'contacto' && silent.length > 0
  const mailButton = (org: Org, contract?: Contract) => (
    <Button size="sm" variant="outline" onClick={() => setMail({ org, contract })}><Mail size={14} aria-hidden />Ver correo {IA.del}</Button>
  )

  return (
    <Card className="mb-5 overflow-hidden">
      <div className="grid grid-cols-2 [&>button]:max-xl:border-t [&>button]:max-sm:col-span-2 xl:grid-cols-[1fr_1.1fr_1.35fr_1.35fr] xl:divide-x">
        <div className="px-5 py-4">
          <p className="text-[13px] text-muted-foreground">En marcha</p>
          <p className="tnum font-heading text-xl font-semibold tracking-tight">{plural(active.length, 'proyecto')}</p>
          <p className="text-[13px] text-muted-foreground">{risk ? `${risk} en riesgo` : 'Ninguno en riesgo'}</p>
        </div>
        <div className="px-5 py-4">
          <p className="text-[13px] text-muted-foreground">Contratado</p>
          <p className="tnum font-heading text-xl font-semibold tracking-tight">{fmtMoney(m.contracted)}</p>
          <div className="flex items-center gap-2 text-[13px] text-muted-foreground"><Progress value={share} label="Parte facturada" className="w-16" />{share} % facturado</div>
        </div>
        <Aviso
          id="aviso-filas" icon={<CalendarClock size={16} aria-hidden />} count={ending.length} open={open === 'contratos'} onToggle={() => toggle('contratos')}
          title={ending.length ? `${plural(ending.length, 'contrato acaba', 'contratos acaban')} en 60 días` : 'Ningún contrato acaba en 60 días'}
          text={ending[0] ? `Primero: ${orgOf(ds, ending[0].orgId)?.name}, en ${plural(daysFromToday(ending[0].end), 'día')}` : 'Todo en orden'}
        />
        <Aviso
          id="aviso-filas" icon={<MessageCircleOff size={16} aria-hidden />} count={silent.length} open={open === 'contacto'} onToggle={() => toggle('contacto')}
          title={silent.length ? `${silent.length} sin contacto en 30 días` : 'Nadie lleva 30 días sin contacto'}
          text={silent[0] ? `Más tiempo: ${silent[0].name}, ${fmtAgo(silent[0].lastContact)}` : 'Todo en orden'}
        />
      </div>
      <div id="aviso-filas" hidden={!showing} className="border-t">
        <ul className="divide-y">
          {open === 'contratos' && ending.map((c) => {
            const org = orgOf(ds, c.orgId)!
            const next = followUp(ds, c)
            return (
              <Fila key={c.id} action={mailButton(org, c)}>
                <p><OrgLink id={org.id} className="font-medium" /> <span className="text-soft">{c.title}</span></p>
                <p className="text-[13px] text-muted-foreground">
                  Acaba el {fmtDate(c.end)}, en {plural(daysFromToday(c.end), 'día')}. <span className={next.missing ? 'font-medium text-warn' : undefined}>{next.text}</span>
                </p>
              </Fila>
            )
          })}
          {open === 'contacto' && silent.map((o) => (
            <Fila key={o.id} action={mailButton(o)}>
              <p><OrgLink id={o.id} className="font-medium" /> <span className="text-soft">{o.sector}, {o.city}</span></p>
              <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground">Último contacto {fmtAgo(o.lastContact)}. Responsable: <PersonChip id={o.ownerId} size={18} /></p>
            </Fila>
          ))}
        </ul>
      </div>
      {mail && <CorreoVentana asistente {...mail} onClose={() => setMail(null)} />}
    </Card>
  )
}
