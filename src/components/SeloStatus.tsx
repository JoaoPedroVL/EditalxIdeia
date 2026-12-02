interface SeloStatusProps {
  status: string
}

export function SeloStatus({ status }: SeloStatusProps) {
  const statusMap: Record<string, { label: string; color: string }> = {
    ABERTO: { label: 'Aberto', color: 'bg-[var(--cta)] text-[var(--bg)]' },
    ENCERRADO: { label: 'Encerrado', color: 'bg-surface border border-[var(--soft)] text-[var(--soft)]' },
    SEM_PRAZO: { label: 'Sem prazo', color: 'bg-[var(--primary)] text-[var(--bg)]' },
  }

  const info = statusMap[status] || { label: status, color: 'bg-surface text-[var(--soft)]' }

  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded ${info.color}`}>
      {info.label}
    </span>
  )
}
