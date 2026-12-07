import Link from 'next/link'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { CardEdital } from '@/components/CardEdital'
import { Filtros } from '@/components/Filtros'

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
      error = 'Não foi possível carregar os editais.'
    }
  } catch {
    error = 'Não foi possível conectar com o servidor.'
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
    <div className="flex min-h-screen flex-col">
      <Header />

      <main id="main-content" className="flex-1 pb-20 pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="eyebrow eyebrow-dot">Vitrine de oportunidades</span>
            <h1 className="mt-4 font-serif text-4xl font-semibold text-ink md:text-5xl">
              Editais de fomento
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-soft">
              Oportunidades abertas para projetos da comunidade. Editais
              encerrados ficam ocultos por padrão.
            </p>
          </div>

          <div className="mt-10">
            <Filtros orgaos={orgaos} />
          </div>

          {/* Conteúdo */}
          {loading ? (
            <div className="card-surface p-12 text-center">
              <p className="m-0 animate-pulse text-soft">Carregando editais...</p>
            </div>
          ) : error ? (
            <div className="card-surface p-12 text-center">
              <h2 className="font-serif text-xl text-ink">Algo deu errado</h2>
              <p className="mt-2 text-sm text-soft">{error}</p>
              <Link href="/editais" className="btn-cta mt-6">
                Tentar novamente
              </Link>
            </div>
          ) : editaisVisiveis.length === 0 ? (
            <div className="card-surface p-12 text-center">
              <h2 className="font-serif text-xl text-ink">
                Nenhum edital encontrado
              </h2>
              <p className="mt-2 text-sm text-soft">
                Tente ajustar os filtros ou volte mais tarde.
              </p>
              <Link href="/" className="btn-secondary mt-6">
                Voltar ao início
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
                <p className="m-0 text-sm text-soft">
                  <span className="font-semibold text-ink">
                    {editaisVisiveis.length}
                  </span>{' '}
                  {editaisVisiveis.length === 1
                    ? 'edital disponível'
                    : 'editais disponíveis'}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {editaisVisiveis.map((e) => (
                  <CardEdital key={e.id} edital={e} />
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
