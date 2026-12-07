import Link from 'next/link'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { SeloStatus } from '@/components/SeloStatus'
import { BotaoCTA } from '@/components/BotaoCTA'

interface EditalDetailProps {
  params: Promise<{ id: string }>
}

export default async function EditalDetail({ params }: EditalDetailProps) {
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
      error = 'Não foi possível carregar o edital'
    }
  } catch {
    error = 'Não foi possível conectar com o servidor'
  } finally {
    loading = false
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main id="main-content" className="flex-1 pb-20 pt-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="card-surface p-16 text-center">
              <p className="m-0 animate-pulse text-soft">Carregando edital...</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (error || !edital) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main id="main-content" className="flex-1 pb-20 pt-32">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="card-surface p-12 text-center">
              <h1 className="font-serif text-2xl text-ink">
                {error || 'Edital não encontrado'}
              </h1>
              <p className="mt-3 text-sm text-soft">
                O edital pode ter sido removido ou o endereço está incorreto.
              </p>
              <Link href="/editais" className="btn-cta mt-6">
                Voltar aos editais
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  let requisitos: string[] = []
  if (Array.isArray(edital.requisitos)) {
    requisitos = edital.requisitos
  } else if (typeof edital.requisitos === 'string') {
    try {
      const parsed = JSON.parse(edital.requisitos)
      requisitos = Array.isArray(parsed) ? parsed : []
    } catch {
      requisitos = []
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main id="main-content" className="flex-1 pb-20 pt-32">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/editais"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-soft transition-colors hover:text-primary"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M13 8H3M7 4L3 8l4 4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Voltar aos editais
          </Link>

          <article className="mt-6">
            <header className="border-b border-line pb-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-soft">
                  {edital.orgao}
                </span>
                <SeloStatus status={edital.status} />
              </div>
              <h1 className="mt-5 max-w-4xl text-balance font-serif text-3xl font-semibold leading-[1.1] text-ink md:text-[2.9rem]">
                {edital.titulo}
              </h1>
              {edital.resumo && (
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-soft">
                  {edital.resumo}
                </p>
              )}
            </header>

            <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-surface p-5">
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.13em] text-soft">
                  Valor
                </dt>
                <dd className="mt-2 text-sm font-medium leading-relaxed text-ink">
                  {edital.valorTexto || 'Não informado'}
                </dd>
              </div>
              <div className="rounded-xl border border-line bg-surface p-5">
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.13em] text-soft">
                  Prazo
                </dt>
                <dd className="mt-2 text-sm font-medium leading-relaxed text-ink">
                  {edital.prazoTexto || 'Não informado'}
                </dd>
              </div>
              <div className="rounded-xl border border-line bg-surface p-5">
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.13em] text-soft">
                  Tipo
                </dt>
                <dd className="mt-2 text-sm font-medium leading-relaxed text-ink">
                  {edital.tipoEdital || 'Não informado'}
                </dd>
              </div>
            </dl>

            <div className="mt-10 space-y-10">
              {edital.objeto && (
                <section>
                  <h2 className="font-serif text-2xl font-semibold text-ink">
                    Objeto
                  </h2>
                  <p className="mt-3 max-w-3xl leading-relaxed text-soft">
                    {edital.objeto}
                  </p>
                </section>
              )}

              {edital.publicoAlvo && (
                <section>
                  <h2 className="font-serif text-2xl font-semibold text-ink">
                    Público-alvo
                  </h2>
                  <p className="mt-3 max-w-3xl leading-relaxed text-soft">
                    {edital.publicoAlvo}
                  </p>
                </section>
              )}

              {requisitos.length > 0 && (
                <section>
                  <h2 className="font-serif text-2xl font-semibold text-ink">
                    Principais requisitos
                  </h2>
                  <ul className="mt-4 max-w-3xl space-y-3">
                    {requisitos.map((r: string, i: number) => (
                      <li key={i} className="flex gap-3 leading-relaxed text-soft">
                        <span
                          className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {edital.resumo && (
                <section>
                  <h2 className="font-serif text-2xl font-semibold text-ink">
                    Resumo
                  </h2>
                  <p className="mt-3 max-w-3xl leading-relaxed text-soft">
                    {edital.resumo}
                  </p>
                </section>
              )}
            </div>

            <div className="mt-12 flex flex-col gap-3 border-t border-line pt-8 sm:flex-row sm:items-center">
              {edital.link && (
                <a
                  href={edital.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-cta"
                >
                  Acessar link oficial do edital
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M6 3h7v7M13 3L5 11M3 6v7h7"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              )}
              <BotaoCTA href="/cadastrar-ideia" variant="secondary">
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
