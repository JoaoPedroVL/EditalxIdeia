'use client'

import { BotaoCTA } from './BotaoCTA'
import { useState } from 'react'

interface FiltrosProps {
  orgaos: string[]
  onFiltrosChange: (filtros: { orgao: string; q: string; status: string }) => void
}

export function Filtros({ orgaos, onFiltrosChange }: FiltrosProps) {
  const [filtros, setFiltros] = useState({ orgao: '', q: '', status: '' })

  return (
    <div className="card-surface mb-6">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onFiltrosChange(filtros)
        }}
        className="p-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--soft)] mb-1">
              Buscar por texto
            </label>
            <input
              type="text"
              placeholder="Título, objeto, órgão..."
              value={filtros.q}
              onChange={(e) => setFiltros({ ...filtros, q: e.target.value })}
              className="w-full px-3 py-2 bg-bg border border-[var(--soft)] rounded text-[var(--text)] focus:outline-none focus:border-[var(--cta)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--soft)] mb-1">
              Órgão
            </label>
            <select
              value={filtros.orgao}
              onChange={(e) => setFiltros({ ...filtros, orgao: e.target.value })}
              className="w-full px-3 py-2 bg-bg border border-[var(--soft)] rounded text-[var(--text)] focus:outline-none focus:border-[var(--cta)]"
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
            <label className="block text-xs font-medium text-[var(--soft)] mb-1">
              Status
            </label>
            <select
              value={filtros.status}
              onChange={(e) => setFiltros({ ...filtros, status: e.target.value })}
              className="w-full px-3 py-2 bg-bg border border-[var(--soft)] rounded text-[var(--text)] focus:outline-none focus:border-[var(--cta)]"
            >
              <option value="">Padrão (Aberto + Sem prazo)</option>
              <option value="ABERTO">Aberto</option>
              <option value="ENCERRADO">Encerrado</option>
              <option value="SEM_PRAZO">Sem prazo informado</option>
            </select>
          </div>

          <div className="flex items-end">
            <BotaoCTA type="submit" className="w-full">
              Filtrar
            </BotaoCTA>
          </div>
        </div>
      </form>
    </div>
  )
}
