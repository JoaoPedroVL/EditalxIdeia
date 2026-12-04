interface SeloStatusProps {
  status: string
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

export function SeloStatus({ status }: SeloStatusProps) {
  const info = statusMap[status] || {
    label: status,
    className: 'bg-surface2 text-soft border-line',
    dot: 'bg-[#9AA39D]',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${info.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${info.dot}`} aria-hidden="true" />
      {info.label}
    </span>
  )
}
