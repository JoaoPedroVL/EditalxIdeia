import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { SeloStatus } from '@/components/SeloStatus'
import { BotaoCTA } from '@/components/BotaoCTA'
import Link from 'next/link'

interface EditalDetailProps {
  params: Promise<{ id: string }>
}

export default async function EditalDetail({
  params,
}: EditalDetailProps) {
  const { id } = await params
  const editalId = Number(id)

  let edital: any = null
  let loading = true
  let error: string | null = null

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'}/api/editais/${editalId}`,
      { cache: 'no-store' },
    )
    if (res.ok) {
      edital = await res.json()
    } else if (res.status === 404) {
      error = 'Edital não encontrado'
    } else {
      error = 'Erro ao carregar edital'
    }
  } catch {
    error = 'Erro ao conectar com o servidor'
  } finally {
    loading = false
  }

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="card-surface p-12 text-center">
              <p className="text-[var(--soft)] animate-pulse">
                Carregando edital...
              </p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (error || !edital) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="card-surface p-12 text-center">
              <h3 className="font-serif text-xl mb-2">
                {error || 'Edital não encontrado'}
              </h3>
              <Link
                href="/editais"
                className="btn-cta hover:bg-[#b5541a] mt-4"
              >
                Voltar aos editais
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const requisitos = Array.isArray(edital.requisitos)
    ? edital.requisitos
    : typeof edital.requisitos === 'string'
      ? JSON.parse(edital.requisitos)
      : []

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/editais"
            className="inline-block mb-6 text-[var(--primary)] hover:underline text-sm font-medium"
          >
            ← Voltar aos editais
          </Link>

          <article className="card-surface p-8 md:p-12">
            <div className="flex items-start justify-between mb-6">
              <div>
                <span className="text-xs font-sans text-[var(--soft)] uppercase tracking-wider mb-2 block">
                  {edital.orgao}
                </span>
                <h1 className="font-serif text-3xl md:text-4xl font-bold leading-tight mb-2">
                  {edital.titulo}
                </h1>
                <SeloStatus status={edital.status} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div>
                <p className="text-xs font-medium text-[var(--soft)] uppercase mb-1">
                  Valor
                </p>
                <p className="text-[var(--text)]">
                  {edital.valorTexto || 'Não informado'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[var(--soft)] uppercase mb-1">
                  Prazo
                </p>
                <p className="text-[var(--text)]">
                  {edital.prazoTexto || 'Não informado'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[var(--soft)] uppercase mb-1">
                  Tipo
                </p>
                <p className="text-[var(--text)]">
                  {edital.tipoEdital || 'Não informado'}
                </p>
              </div>
            </div>

            {edital.objeto && (
              <section className="mb-8">
                <h2 className="font-serif text-2xl mb-4">Objeto</h2>
                <p className="text-[var(--soft)] leading-relaxed">
                  {edital.objeto}
                </p>
              </section>
            )}

            {edital.publicoAlvo && (
              <section className="mb-8">
                <h2 className="font-serif text-2xl mb-4">Público-alvo</h2>
                <p className="text-[var(--soft)] leading-relaxed">
                  {edital.publicoAlvo}
                </p>
              </section>
            )}

            {requisitos.length > 0 && (
              <section className="mb-8">
                <h2 className="font-serif text-2xl mb-4">Principais requisitos</h2>
                <ul className="list-disc list-inside text-[var(--soft)] leading-relaxed space-y-2">
                  {requisitos.map((r: string, i: number) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </section>
            )}

            {edital.resumo && (
              <section className="mb-8">
                <h2 className="font-serif text-2xl mb-4">Resumo</h2>
                <p className="text-[var(--soft)] leading-relaxed">
                  {edital.resumo}
                </p>
              </section>
            )}

            <div className="pt-8 border-t border-surface">
              {edital.link && (
                <a
                  href={edital.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 btn-cta hover:bg-[#b5541a] w-auto"
                >
                  Acessar link oficial do edital ↗
                </a>
              )}
              <BotaoCTA
                href="/cadastrar-ideia"
                className="mt-4 w-auto"
              >
                Tenho uma ideia para este edital
              </BotaoCTA>
            </div>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  )
}
