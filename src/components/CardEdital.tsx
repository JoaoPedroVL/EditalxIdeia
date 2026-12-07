'use client'

import Link from 'next/link'

interface CardEditalProps {
  edital: {
    id: number
    orgao: string
    titulo: string
    link: string
    prazoTexto: string
    prazoFim: string | null
    status: string
    valorTexto: string
    resumo: string | null
    tipoEdital: string
  }
}

const statusMap: Record<string, { label: string; className: string; dot: string }> = {
  ABERTO: {
    label: 'Aberto',
    className: 'bg-[#E9F2EC] text-[#0D5A39] border-[#C8E0D1]',
    dot: 'bg-[#178A56]',
  },
  ENCERRADO: {
    label: 'Encerrado',
    className: 'bg-surface2 text-soft border-line',
    dot: 'bg-[#9AA39D]',
  },
  SEM_PRAZO: {
    label: 'Sem prazo',
    className: 'bg-[#FBF0E3] text-[#8A4A15] border-[#EFDAC1]',
    dot: 'bg-[#C07A2C]',
  },
}

export function CardEdital({ edital }: CardEditalProps) {
  const statusInfo = statusMap[edital.status] || {
    label: edital.status,
    className: 'bg-surface2 text-soft border-line',
    dot: 'bg-[#9AA39D]',
  }

  return (
    <article className="card-surface card-hover group flex h-full flex-col">
      <div className="flex items-center justify-between gap-3">
        <span className="line-clamp-1 font-mono text-[0.65rem] uppercase tracking-[0.13em] text-soft">
          {edital.orgao}
        </span>
        <span
          className={`inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-medium ${statusInfo.className}`}
          aria-label={`Status do edital: ${statusInfo.label}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} aria-hidden="true" />
          {statusInfo.label}
        </span>
      </div>

      <h3 className="mt-4 font-serif text-[1.3rem] font-semibold leading-snug text-ink">
        <Link
          href={`/editais/${edital.id}`}
          className="transition-colors hover:text-primary"
        >
          {edital.titulo}
        </Link>
      </h3>

      {edital.resumo && (
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-soft">
          {edital.resumo}
        </p>
      )}

      <div className="mt-auto pt-6">
        <dl className="grid grid-cols-2 gap-4 border-t border-line pt-4">
          <div>
            <dt className="font-mono text-[0.62rem] uppercase tracking-[0.13em] text-soft">
              Valor
            </dt>
            <dd className="mt-1 line-clamp-2 text-sm font-medium text-ink">
              {edital.valorTexto || 'Não informado'}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[0.62rem] uppercase tracking-[0.13em] text-soft">
              Prazo
            </dt>
            <dd className="mt-1 line-clamp-2 text-sm font-medium text-ink">
              {edital.prazoTexto || 'Não informado'}
            </dd>
          </div>
        </dl>

        <Link
          href={`/editais/${edital.id}`}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all hover:gap-2.5"
          aria-label={`Ver detalhes do edital: ${edital.titulo}`}
        >
          Ver edital
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3 8h10M9 4l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>
    </article>
  )
}
