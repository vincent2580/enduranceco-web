import { useState } from 'react'
import { Button, Dialog, Input, Textarea } from '@/components/ui'
import { extra } from '@/data/ficha'
import type { Contact, Org } from '@/data/types'
import { useHub } from '@/state/hub'
import { Campo } from '../slack/campos'

/** Apuntar una llamada: cuenta como contacto y queda en la actividad. */
export function LlamadaDialog({ org, person, onClose }: { org: Org; person: Contact; onClose: () => void }) {
  const { me, actions } = useHub()
  const [text, setText] = useState('')
  const save = () => {
    const at = new Date().toISOString()
    actions.updateRecord('org', org.id, { lastContact: at, fichaCalls: [...(extra(org).fichaCalls ?? []), { id: `llamada-${at}`, at, byId: me.id, title: `Llamada con ${person.name}`, text: text.trim() }] }, 'Llamada apuntada')
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Llamada con ${person.name}`} text="La maqueta no llama de verdad. Apunta en qué habéis quedado.">
      <Textarea aria-label="Resumen de la llamada" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Quiere empezar en enero. Le mando las fechas mañana." className="max-lg:text-base" />
      <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!text.trim()} onClick={save}>Guardar llamada</Button></div>
    </Dialog>
  )
}

/** Otra persona de la misma organización, con su propio chat. */
export function PersonaDialog({ org, onAdded, onClose }: { org: Org; onAdded: (id: string) => void; onClose: () => void }) {
  const { actions } = useHub()
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [email, setEmail] = useState('')
  const save = () => {
    const id = `${org.id}-${Date.now().toString(36)}`
    const c: Contact = { id, orgId: org.id, name: name.trim(), role: role.trim(), email: email.trim() || 'sin correo', source: { kind: 'manual', label: 'añadida en la ficha' } }
    actions.updateRecord('org', org.id, { fichaPeople: [...(extra(org).fichaPeople ?? []), c] }, 'Persona añadida')
    onAdded(id)
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Persona nueva en ${org.name}`} text="Tendrá su propio chat. Es una demo: no uses datos reales.">
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo label="Nombre"><Input value={name} onChange={(e) => setName(e.target.value)} /></Campo>
        <Campo label="Cargo"><Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Compras" /></Campo>
        <Campo label="Correo (opcional)" className="sm:col-span-2"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Campo>
      </div>
      <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button disabled={!name.trim() || !role.trim()} onClick={save}>Añadir</Button></div>
    </Dialog>
  )
}
