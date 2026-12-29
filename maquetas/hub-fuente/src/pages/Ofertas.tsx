import { Plus } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '@/components/shared'
import { Button } from '@/components/ui'
import { Ofertas as Panel } from './ofertas/Panel'

/** Los servicios y los infoproductos: qué son, cuándo se pueden dar y cómo se ven. */
export default function Ofertas() {
  const [nueva, setNueva] = useState(false)
  return (
    <>
      <PageHeader title="Ofertas" text="Lo que ofrecéis. Lo que cambies aquí cambia en leads, proyectos, formularios y correos." actions={<Button onClick={() => setNueva(true)}><Plus size={16} aria-hidden />Oferta nueva</Button>} />
      <Panel nueva={nueva} onNueva={setNueva} />
    </>
  )
}
