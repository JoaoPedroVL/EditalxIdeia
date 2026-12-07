import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { BotaoCTA } from '@/components/BotaoCTA'

interface AdminPageProps {
  searchParams?: { tab?: string }
}

export default async function AdminPage({
  searchParams = {},
}: AdminPageProps) {
  const tab = searchParams.tab ?? 'ideias'

  // Fetch data from protected admin routes (cookies are sent automatically)
  let ideias: any[] = []
  let editais: any[] = []
  let matches: any[] = []
  let emails: any[] = []
  let loading = true
  let authError = false

  try {
    const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'
    const [ideiasRes, editaisRes, matchesRes, emailsRes] = await Promise.all([
      fetch(`${base}/api/admin/ideias`, { cache: 'no-store' }),
      fetch(`${base}/api/admin/editais`, { cache: 'no-store' }),
      fetch(`${base}/api/admin/matches`, { cache: 'no-store' }),
      fetch(`${base}/api/admin/emails`, { cache: 'no-store' }),
    ])

    if (ideiasRes.status === 401) {
      authError = true
    } else {
      ideias = await ideiasRes.json()
    }
    if (editaisRes.ok) editais = await editaisRes.json()
    if (matchesRes.ok) matches = await matchesRes.json()
    if (emailsRes.ok) emails = await emailsRes.json()
  } catch {
    authError = true
  } finally {
    loading = false
  }

  if (authError) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 pt-24 pb-12">
          <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
            <div className="card-surface p-10 text-center">
              <h1 className="font-serif text-2xl mb-6">Login necessário</h1>
              <p className="text-[var(--soft)] mb-6">
                Você precisa estar logado como admin para acessar esta área.
              </p>
              <BotaoCTA href="/admin/login" className="w-auto">
                Fazer login
              </BotaoCTA>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="card-surface p-12 text-center">
              <p className="text-[var(--soft)] animate-pulse">
                Carregando dados...
              </p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const tabs = [
    { key: 'ideias', label: 'Ideias' },
    { key: 'editais', label: 'Editais' },
    { key: 'matches', label: 'Matches' },
    { key: 'emails', label: 'E-mails enviados' },
  ]

  const statusMap: Record<string, string> = {
    novo: 'Novo',
    contatado: 'Contatado',
    negociando: 'Negociando',
    fechado: 'Fechado',
    perdido: 'Perdido',
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 pb-12 pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between gap-4">
            <div>
              <span className="eyebrow">Área restrita</span>
              <h1 className="mt-3 font-serif text-3xl font-semibold text-ink">
                Painel Admin
              </h1>
              <p className="mt-1 text-sm text-soft">
                Gestão de ideias, editais, matches e e-mails
              </p>
            </div>
            <BotaoCTA href="/admin/logout" variant="secondary" className="w-auto">
              Sair
            </BotaoCTA>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-8 border-b border-line pb-4">
            {tabs.map((t) => (
              <a
                key={t.key}
                href={`/admin?tab=${t.key}`}
                className={`text-sm font-medium px-4 py-2 border-b-2 ${
                  tab === t.key
                    ? 'border-[var(--cta)] text-[var(--cta)]'
                    : 'border-transparent text-[var(--soft)] hover:text-[var(--text)]'
                }`}
              >
                {t.label}
              </a>
            ))}
          </div>

          {/* Content based on tab */}
          {tab === 'ideias' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-line">
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">ID</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Título</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Tipo</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Área</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Cidade/UF</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Status comercial</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {ideias.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[var(--soft)]">
                        Nenhuma ideia cadastrada
                      </td>
                    </tr>
                  ) : (
                    ideias.map((i) => (
                      <tr key={i.id} className="border-b border-line/70">
                        <td className="py-3 text-[var(--text)] text-sm">{i.id}</td>
                        <td className="py-3 text-[var(--text)] text-sm">{i.titulo}</td>
                        <td className="py-3 text-[var(--soft)] text-sm">{i.tipoProponente}</td>
                        <td className="py-3 text-[var(--soft)] text-sm">{i.area}</td>
                        <td className="py-3 text-[var(--soft)] text-sm">{i.cidadeUf}</td>
                        <td className="py-3 text-[var(--text)] text-sm">
                          {statusMap[i.statusComercial] || i.statusComercial}
                        </td>
                        <td className="py-3 text-[var(--soft)] text-sm text-xs">
                          {new Date(i.criadaEm).toLocaleDateString('pt-BR')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'editais' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-line">
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">ID</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Título</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Órgão</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Status</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Valor</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Prazo</th>
                  </tr>
                </thead>
                <tbody>
                  {editais.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[var(--soft)]">
                        Nenhum edital cadastrado
                      </td>
                    </tr>
                  ) : (
                    editais.map((e) => (
                      <tr key={e.id} className="border-b border-line/70">
                        <td className="py-3 text-[var(--text)] text-sm">{e.id}</td>
                        <td className="py-3 text-[var(--text)] text-sm">{e.titulo}</td>
                        <td className="py-3 text-[var(--soft)] text-sm">{e.orgao}</td>
                        <td className="py-3 text-[var(--text)] text-sm">
                          {e.status === 'ABERTO' ? 'Aberto' : e.status === 'ENCERRADO' ? 'Encerrado' : 'Sem prazo'}
                        </td>
                        <td className="py-3 text-[var(--soft)] text-sm">{e.valorTexto || '-'}</td>
                        <td className="py-3 text-[var(--soft)] text-sm">{e.prazoTexto || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'matches' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-line">
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Ideia ID</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Edital ID</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Nota</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Classificação</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Justificativa</th>
                  </tr>
                </thead>
                <tbody>
                  {matches.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[var(--soft)]">
                        Nenhum match encontrado
                      </td>
                    </tr>
                  ) : (
                    matches.map((m) => (
                      <tr key={`${m.ideiaId}-${m.editalId}`} className="border-b border-line/70">
                        <td className="py-3 text-[var(--text)] text-sm">{m.ideiaId}</td>
                        <td className="py-3 text-[var(--text)] text-sm">{m.editalId}</td>
                        <td className="py-3 text-[var(--text)] text-sm">{m.nota}</td>
                        <td className="py-3 text-[var(--text)] text-sm">{m.classificacao}</td>
                        <td className="py-3 text-[var(--soft)] text-sm text-xs line-clamp-2">
                          {m.justificativa}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'emails' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-line">
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Match ID</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Assunto</th>
                    <th className="py-3 text-[var(--soft)] text-xs uppercase">Enviado em</th>
                  </tr>
                </thead>
                <tbody>
                  {emails.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-[var(--soft)]">
                        Nenhum e-mail enviado
                      </td>
                    </tr>
                  ) : (
                    emails.map((e) => (
                      <tr key={e.id} className="border-b border-line/70">
                        <td className="py-3 text-[var(--text)] text-sm">{e.matchId}</td>
                        <td className="py-3 text-[var(--soft)] text-sm text-xs line-clamp-1">
                          {e.assunto}
                        </td>
                        <td className="py-3 text-[var(--soft)] text-sm text-xs">
                          {new Date(e.enviadoEm).toLocaleDateString('pt-BR')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
