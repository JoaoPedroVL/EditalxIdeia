import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { CardEdital } from '@/components/CardEdital'
import { SeloStatus } from '@/components/SeloStatus'
import { Filtros } from '@/components/Filtros'
import { BotaoCTA } from '@/components/BotaoCTA'

interface EditaisPageProps {
  searchParams: { orgao?: string; q?: string; status?: string }
}

export default async function EditaisPage({
  searchParams,
}: EditaisPageProps) {
  const orgao = searchParams.orgao ?? ''
  const q = searchParams.q ?? ''
  const status = searchParams.status ?? ''

  // Buscar editais
  let editais: any[] = []
  let orgaos: string[] = []
  let loading = true
  let error: string | null = null

  try {
    const params = new URLSearchParams()
    if (orgao) params.set('orgao', orgao)
    if (q) params.set('q', q)
    if (status) params.set('status', status)

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'}/api/editais?${params}`,
      { cache: 'no-store' },
    )
    if (res.ok) {
      editais = await res.json()
    } else {
      error = 'Erro ao carregar editais'
    }
  } catch {
    error = 'Erro ao conectar com o servidor'
  } finally {
    loading = false
  }

  // Extrair órgãos únicos para o filtro
  orgaos = [...new Set(editais.map((e) => e.orgao))].sort()

  // Filtrar ocultando encerrados por padrão (já feito pela API, mas garantimos aqui)
  const editaisVisiveis = editais.filter(
    (e) => e.status !== 'ENCERRADO' || status === 'ENCERRADO',
  )

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="font-serif text-3xl mb-2">Editais</h1>
            <p className="text-[var(--soft)]">
              Vitrine de editais de fomento abertos. Encerrados ficam ocultos por
              padrão.
            </p>
          </div>

          {/* Filtros */}
          <Filtros
            orgaos={orgaos}
            onFiltrosChange={(filtros) => {
              const params = new URLSearchParams()
              if (filtros.orgao) params.set('orgao', filtros.orgao)
              if (filtros.q) params.set('q', filtros.q)
              if (filtros.status) params.set('status', filtros.status)
              window.location.href = `/editais?${params.toString()}`
            }}
          />

          {/* Conteúdo */}
          {loading ? (
            <div className="card-surface p-12 text-center">
              <p className="text-[var(--soft)] animate-pulse">
                Carregando editais...
              </p>
            </div>
          ) : error ? (
            <div className="card-surface p-12 text-center">
              <p className="text-[var(--cta)]">{error}</p>
              <BotaoCTA
                onClick={() => window.location.reload()}
                className="mt-4"
              >
                Tentar novamente
              </BotaoCTA>
            </div>
          ) : editaisVisiveis.length === 0 ? (
            <div className="card-surface p-12 text-center">
              <h3 className="font-serif text-xl mb-2">
                Nenhum edital encontrado
              </h3>
              <p className="text-[var(--soft)] text-sm mb-4">
                Tente ajustar os filtros ou volte mais tarde.
              </p>
              <BotaoCTA href="/" className="w-auto">
                Voltar ao início
              </BotaoCTA>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {editaisVisiveis.map((e) => (
                <CardEdital key={e.id} edital={e} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
