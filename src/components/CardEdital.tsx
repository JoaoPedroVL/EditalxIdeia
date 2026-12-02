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

const statusMap: Record<string, { label: string; color: string }> = {
  ABERTO: { label: 'Aberto', color: 'bg-[var(--cta)] text-[var(--bg)]' },
  ENCERRADO: { label: 'Encerrado', color: 'bg-surface border border-[var(--soft)] text-[var(--soft)]' },
  SEM_PRAZO: { label: 'Sem prazo', color: 'bg-[var(--primary)] text-[var(--bg)]' },
}

export function CardEdital({ edital }: CardEditalProps) {
  const statusInfo = statusMap[edital.status] || {
    label: edital.status,
    color: 'bg-surface text-[var(--soft)]',
  }

  return (
    <article className="card-surface hover:border-primary transition-colors group">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-sans text-[var(--soft)] uppercase tracking-wider">
            {edital.orgao}
          </span>
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded ${statusInfo.color}`}
            aria-label={`Status do edital: ${statusInfo.label}`}
          >
            {statusInfo.label}
          </span>
        </div>

        <h3 className="font-serif text-lg font-semibold leading-tight group-hover:text-[var(--soft)] transition-colors">
          <Link href={`/editais/${edital.id}`}>{edital.titulo}</Link>
        </h3>

        {edital.resumo && (
          <p className="text-sm text-[var(--soft)] leading-relaxed line-clamp-2">
            {edital.resumo}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-3 text-sm text-[var(--soft)]">
          <span className="flex items-center gap-1">
            💰 {edital.valorTexto || 'Valor não informado'}
          </span>
          <span className="flex items-center gap-1">
            📅 {edital.prazoTexto || 'Prazo não informado'}
          </span>
        </div>

        <div className="mt-4">
          <Link
            href={`/editais/${edital.id}`}
            className="btn-cta hover:bg-[#b5541a] w-full"
            aria-label={`Ver detalhes do edital: ${edital.titulo}`}
          >
            Ver edital
          </Link>
        </div>
      </div>
    </article>
  )
}
