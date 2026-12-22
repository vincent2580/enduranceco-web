import { IA } from '@/nombre-asistente'
import { ArrowLeft, ArrowRight, Bell, CalendarClock, FilePenLine, Mail, Mic, NotebookPen, Pencil, Phone, Hash, Sparkles } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Link, useParams } from 'react-router'
import { EmptyState, HealthBadge, PageHeader, PersonChip, ProjectLink, SourceChip } from '@/components/shared'
import { Badge, Button, Card, CardHeader, Progress } from '@/components/ui'
import type { Contract, Deal, Org, StageId } from '@/data/types'
import { STAGES } from '@/lib/constants'
import { daysFromToday, fmtAgo, fmtDate, fmtDay, fmtMoney, plural } from '@/lib/format'
import { orgContracts, orgDeals, orgOf } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { CorreoDialog, NegocioDialog, PerdidoDialog } from './clientes/Dialogos'
import { daysSince, followUp, isClosed, isDue, openDeals, ORG_KIND, proposalOrg, story, type StoryItem, total } from './clientes/extra-data'
import { Select } from './slack/campos'

const STORY_ICON: Record<StoryItem['kind'], typeof Mail> = { reunion: Mic, correo: Mail, slack: Hash, llamada: Phone, nota: NotebookPen, cambio: FilePenLine }
const STORY_LABEL: Record<StoryItem['kind'], string> = { reunion: 'Reunión', correo: 'Correo', slack: 'Slack', llamada: 'Llamada', nota: 'Nota', cambio: 'Cambio' }

function Aviso({ icon, children, action }: { icon: ReactNode; children: ReactNode; action: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">
      <p className="flex min-w-0 flex-1 basis-72 items-start gap-2.5 [&_svg]:mt-0.5 [&_svg]:shrink-0">{icon}<span>{children}</span></p>
      {action}
    </div>
  )
}

function Negocio({ deal: d }: { deal: Deal }) {
  const { actions } = useHub()
  const [edit, setEdit] = useState(false)
  const [lost, setLost] = useState(false)
  const closed = isClosed(d)
  return (
    <li className="px-5 py-3.5">
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2.5">
        <div className="min-w-0 flex-1 basis-60">
          <p className="font-medium">{d.title}</p>
          <p className="text-[13px] text-soft">{closed ? (d.stage === 'perdido' && d.lostReason ? d.lostReason : d.nextStep) : `Siguiente paso: ${d.nextStep}`}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
            <span>{closed ? `Cerrado el ${fmtDate(d.updatedAt)}` : `Cierre previsto: ${fmtDay(d.closeDate)}`}</span>
            <PersonChip id={d.ownerId} size={18} />
            <SourceChip source={d.source} />
          </p>
        </div>
        <div className="flex items-center gap-2 max-sm:w-full">
          <span className="tnum font-semibold whitespace-nowrap sm:min-w-20 sm:text-right">{fmtMoney(d.value)}</span>
          <span className="w-36 max-sm:ml-auto">
            <Select<StageId> aria-label={`Etapa de ${d.title}`} value={d.stage} onChange={(s) => (s === 'perdido' ? setLost(true) : actions.moveDeal(d.id, s))} options={STAGES.map((s) => ({ value: s.id, label: s.label }))} className="h-9" />
          </span>
          <Button variant="ghost" size="icon-sm" aria-label={`Editar ${d.title}`} onClick={() => setEdit(true)}><Pencil size={15} /></Button>
        </div>
      </div>
      {edit && <NegocioDialog deal={d} onClose={() => setEdit(false)} />}
      {lost && <PerdidoDialog deal={d} onClose={() => setLost(false)} />}
    </li>
  )
}

function Contrato({ contract: c }: { contract: Contract }) {
  const left = daysFromToday(c.end)
  const share = Math.round((c.invoiced / c.ceiling) * 100)
  return (
    <li className="px-5 py-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-medium">{c.title}</p>
        <p className="tnum text-sm"><span className="font-semibold">{fmtMoney(c.ceiling)}</span> <span className="text-muted-foreground">como máximo</span></p>
      </div>
      <div className="mt-2 flex items-center gap-3 text-[13px] text-muted-foreground">
        <Progress value={share} label={`Facturado de ${c.title}`} className="flex-1" />
        <span className="tnum whitespace-nowrap">Facturado {fmtMoney(c.invoiced)}, {share} %</span>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
        <span>Del {fmtDate(c.start)} al {fmtDate(c.end)}</span>
        <span className={left <= 60 ? 'font-medium text-warn' : undefined}>{left >= 0 ? `Quedan ${plural(left, 'día')}` : 'Terminado'}</span>
        <ProjectLink id={c.projectId} />
        <SourceChip source={c.source} />
      </p>
    </li>
  )
}

function Historia({ org }: { org: Org }) {
  const { ds } = useHub()
  const rows = story(ds, org)
  return (
    <Card>
      <CardHeader title="Historial" text="Reuniones, correos, llamadas y Slack, lo más nuevo primero" />
      <ol className="px-5 pb-4">
        {rows.map((t, i) => {
          const Icon = STORY_ICON[t.kind]
          return (
            <li key={t.id} className="relative flex gap-3.5 pb-5 last:pb-1">
              {i < rows.length - 1 && <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px bg-border" />}
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-soft"><Icon size={15} aria-hidden /></span>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="flex flex-wrap items-baseline justify-between gap-x-3"><span className="font-medium">{t.title}</span><time dateTime={t.at} className="text-[13px] text-muted-foreground">{fmtAgo(t.at)}</time></p>
                {t.text && <p className="line-clamp-3 max-w-[72ch] text-sm text-soft">{t.text}</p>}
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground"><span className="sr-only">{STORY_LABEL[t.kind]}</span><PersonChip id={t.personId} size={18} /><SourceChip source={t.source} /></p>
              </div>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}

export default function Cliente() {
  const { id } = useParams()
  const { ds } = useHub()
  const org = orgOf(ds, id)
  if (!org)
    return (
      <>
        <PageHeader title="Ficha no encontrada" />
        <EmptyState title="Esta organización no está aquí" text="Puede ser de otra empresa. Cada empresa ve solo a sus clientes." action={<Button asChild><Link to="/clientes?vista=organizaciones">Ver organizaciones</Link></Button>} />
      </>
    )
  return <Ficha key={org.id} org={org} />
}

function Ficha({ org }: { org: Org }) {
  const { ds, modules } = useHub()
  const [mail, setMail] = useState<{ contract?: Contract } | null>(null)
  const deals = orgDeals(ds, org.id).sort((a, b) => Number(isClosed(a)) - Number(isClosed(b)))
  const open = openDeals(ds, org.id)
  const contracts = orgContracts(ds, org.id)
  const ending = contracts.find((c) => daysFromToday(c.end) >= 0 && daysFromToday(c.end) <= 60)
  const contacts = ds.contacts.filter((c) => c.orgId === org.id)
  const projects = ds.projects.filter((p) => p.orgId === org.id)
  const proposals = ds.proposals.filter((p) => proposalOrg(ds, p) === org.id)
  const contactName = contacts.find((c) => c.main)?.name ?? org.name

  return (
    <>
      <PageHeader
        eyebrow={<Link to="/clientes?vista=organizaciones" className="inline-flex items-center gap-1.5 hover:text-foreground"><ArrowLeft size={14} aria-hidden />Clientes</Link>}
        title={org.name}
        text={org.about}
        actions={<Button variant="outline" onClick={() => setMail({})}><Mail size={16} aria-hidden />Preparar correo</Button>}
      />
      <p className="-mt-3 mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <Badge tone={ORG_KIND[org.kind].tone}>{ORG_KIND[org.kind].label}</Badge>
        <span>{org.sector}, {org.city}</span>
        <span className="inline-flex items-center gap-1.5">Responsable: <PersonChip id={org.ownerId} size={20} className="text-foreground" /></span>
        <span>Último contacto: {fmtAgo(org.lastContact)}</span>
      </p>

      {isDue(org) && (
        <Aviso icon={<Bell size={16} aria-hidden />} action={<Button size="sm" variant="outline" onClick={() => setMail({})}>Ver correo {IA.del}</Button>}>
          <strong className="font-semibold">Toca hablar con {contactName}.</strong> El último contacto fue hace {plural(daysSince(org), 'día')} y lo acordado es cada {org.contactEveryDays}.
        </Aviso>
      )}
      {ending && (
        <Aviso icon={<CalendarClock size={16} aria-hidden />} action={<Button size="sm" variant="outline" onClick={() => setMail({ contract: ending })}>Ver correo {IA.del}</Button>}>
          <strong className="font-semibold">El contrato acaba en {plural(daysFromToday(ending.end), 'día')}.</strong> {followUp(ds, ending).text}
        </Aviso>
      )}

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Card>
            <CardHeader title="Negocios" text={open.length ? `${fmtMoney(total(open))} en negociación` : 'Nada abierto ahora'} />
            {deals.length ? <ul className="divide-y border-t">{deals.map((d) => <Negocio key={d.id} deal={d} />)}</ul> : <div className="px-5 pb-5"><EmptyState title="Sin negocios todavía" /></div>}
          </Card>
          <Card>
            <CardHeader title="Contratos" />
            {contracts.length ? <ul className="divide-y border-t">{contracts.map((c) => <Contrato key={c.id} contract={c} />)}</ul> : <div className="px-5 pb-5"><EmptyState title="Sin contratos" text="Cuando se gana un negocio, aquí se ve el importe máximo y la fecha de fin." /></div>}
          </Card>
          <Historia org={org} />
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-5">
          {modules.asistente && proposals.length > 0 && (
            <Card className="border-primary/35 bg-primary-soft">
              <CardHeader icon={<Sparkles size={16} className="text-primary" aria-hidden />} title={`${IA.El} propone ${plural(proposals.length, 'cambio')}`} />
              <ul className="space-y-1 px-3 pb-3">
                {proposals.map((p) => (
                  <li key={p.id}>
                    <Link to={`/asistente?propuesta=${p.id}`} className="group flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-card">
                      <span className="min-w-0 flex-1">{p.title}</span>
                      <ArrowRight size={15} className="shrink-0 text-primary transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <Card>
            <CardHeader title="Contactos" />
            <ul className="divide-y border-t">
              {contacts.map((c) => (
                <li key={c.id} className="px-5 py-3">
                  <p className="flex flex-wrap items-center gap-2 font-medium">{c.name}{c.main && <Badge>Principal</Badge>}</p>
                  <p className="text-[13px] text-soft">{c.role}</p>
                  <p className="mb-1.5 text-[13px] break-all text-muted-foreground">{c.email}</p>
                  <SourceChip source={c.source} />
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Qué sabemos" text="Cada dato dice de dónde viene" />
            <dl className="divide-y border-t">
              {org.facts.map((f) => (
                <div key={f.label} className="px-5 py-3">
                  <dt className="text-[13px] text-muted-foreground">{f.label}</dt>
                  <dd className="mb-1.5 font-medium">{f.value}</dd>
                  <dd><SourceChip source={f.source} /></dd>
                </div>
              ))}
            </dl>
          </Card>
          {projects.length > 0 && (
            <Card>
              <CardHeader title="Proyectos" />
              <ul className="divide-y border-t">
                {projects.map((p) => (
                  <li key={p.id} className="px-5 py-3">
                    <p className="flex flex-wrap items-center justify-between gap-2"><ProjectLink id={p.id} className="font-medium" /><HealthBadge health={p.health} /></p>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">{p.nextMilestone.title}, {fmtDay(p.nextMilestone.date)}</p>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
      {mail && <CorreoDialog org={org} contract={mail.contract} onClose={() => setMail(null)} />}
    </>
  )
}
