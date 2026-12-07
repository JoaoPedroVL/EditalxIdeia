'use client'

import Link from 'next/link'
import { BotaoCTA } from './BotaoCTA'
import { useSearchParams, useRouter } from 'next/navigation'

interface FiltrosProps {
  orgaos: string[]
}

const labelClass =
  'mb-1.5 block font-mono text-[0.65rem] font-medium uppercase tracking-[0.13em] text-soft'

export function Filtros({ orgaos }: FiltrosProps) {
  const searchParams = useSearchParams()
  const router = useRouter()

  const currentOrgao = searchParams.get('orgao') ?? ''
  const currentQ = searchParams.get('q') ?? ''
  const currentStatus = searchParams.get('status') ?? ''

  const temFiltroAtivo = Boolean(currentOrgao || currentQ || currentStatus)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const params = new URLSearchParams()

    const orgao = formData.get('orgao') as string
    const q = formData.get('q') as string
    const status = formData.get('status') as string

    if (orgao) params.set('orgao', orgao)
    if (q) params.set('q', q)
    if (status) params.set('status', status)

    router.push(`/editais?${params.toString()}`)
  }

  return (
    <div className="card-surface mb-10">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label htmlFor="filtro-q" className={labelClass}>
              Buscar por texto
            </label>
            <input
              id="filtro-q"
              type="text"
              name="q"
              placeholder="Título, objeto, órgão..."
              defaultValue={currentQ}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="filtro-orgao" className={labelClass}>
              Órgão
            </label>
            <select
              id="filtro-orgao"
              name="orgao"
              defaultValue={currentOrgao}
              className="field"
            >
              <option value="">Todos os órgãos</option>
              {orgaos.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtro-status" className={labelClass}>
              Status
            </label>
            <select
              id="filtro-status"
              name="status"
              defaultValue={currentStatus}
              className="field"
            >
              <option value="">Aberto + Sem prazo</option>
              <option value="ABERTO">Aberto</option>
              <option value="ENCERRADO">Encerrado</option>
              <option value="SEM_PRAZO">Sem prazo informado</option>
            </select>
          </div>

          <div className="flex items-end">
            <BotaoCTA type="submit" className="w-full">
              Aplicar filtros
            </BotaoCTA>
          </div>
        </div>

        {temFiltroAtivo && (
          <div className="mt-4 flex justify-end">
            <Link
              href="/editais"
              className="text-xs font-medium text-soft transition-colors hover:text-primary"
            >
              Limpar filtros
            </Link>
          </div>
        )}
      </form>
    </div>
  )
}
