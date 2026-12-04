import Link from 'next/link'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { BotaoCTA } from '@/components/BotaoCTA'
import { CardEdital } from '@/components/CardEdital'

const passos = [
  {
    numero: '01',
    titulo: 'Cadastre sua ideia',
    descricao:
      'Preencha um formulário curto com os dados do seu projeto. É gratuito e leva poucos minutos.',
  },
  {
    numero: '02',
    titulo: 'Matching com editais',
    descricao:
      'Nossa IA compara sua ideia com editais abertos e identifica oportunidades de alta compatibilidade.',
  },
  {
    numero: '03',
    titulo: 'Receba o contato',
    descricao:
      'Quando houver afinidade relevante, nossa equipe entra em contato por e-mail para orientar os próximos passos.',
  },
]

export default async function Home() {
  // Prévia dos editais abertos mais recentes
  let editais: any[] = []
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'}/api/editais`,
      { cache: 'no-store' },
    )
    if (res.ok) {
      editais = await res.json()
    }
  } catch {
    editais = []
  }

  const editaisDestaque = editais.slice(0, 6)
  const totalEditais = editais.filter((e) => e.status !== 'ENCERRADO').length

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main id="main-content" className="flex-1 pt-20">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-line">
          <div className="hero-grid absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-20 text-center sm:px-6 md:pb-28 md:pt-28 lg:px-8">
            <span className="eyebrow eyebrow-dot">Editais de fomento · Brasil</span>

            <h1 className="mx-auto mt-7 max-w-4xl text-balance font-serif text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl md:text-[4.15rem]">
              Conecte sua ideia aos{' '}
              <span className="italic text-primary">editais certos</span>.
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-soft md:text-lg">
              A plataforma gratuita que cruza ideias de projetos com editais de
              fomento abertos. Cadastre sua ideia e receba um aviso quando houver
              compatibilidade.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <BotaoCTA href="/cadastrar-ideia">
                Cadastrar minha ideia
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </BotaoCTA>
              <Link href="/editais" className="btn-secondary">
                Explorar editais
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-soft">
              <span className="inline-flex items-center gap-2">
                <CheckIcon /> 100% gratuito
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckIcon /> Matching com IA
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckIcon /> Avisos por e-mail
              </span>
            </div>
          </div>
        </section>

        {/* Como funciona */}
        <section id="como-funciona" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-24 lg:px-8">
          <div className="max-w-2xl">
            <span className="eyebrow">Como funciona</span>
            <h2 className="mt-4 text-balance font-serif text-3xl font-semibold text-ink md:text-[2.6rem]">
              Da ideia ao edital, em três passos.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-soft">
              Sem planilhas, sem busca manual e sem intermediários. Você cadastra
              o projeto e nós fazemos a ponte com as oportunidades certas.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
            {passos.map((passo) => (
              <div key={passo.numero} className="bg-surface p-8">
                <span className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.16em] text-soft">
                  Passo {passo.numero}
                </span>
                <h3 className="mt-5 font-serif text-xl font-semibold text-ink">
                  {passo.titulo}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-soft">
                  {passo.descricao}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Prévia dos editais */}
        <section className="border-y border-line bg-surface2/40">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-24 lg:px-8">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <span className="eyebrow">Vitrine</span>
                <h2 className="mt-4 font-serif text-3xl font-semibold text-ink md:text-[2.6rem]">
                  Editais em destaque
                </h2>
                <p className="mt-3 text-base text-soft">
                  {totalEditais > 0
                    ? `${totalEditais} ${
                        totalEditais === 1 ? 'oportunidade disponível' : 'oportunidades disponíveis'
                      } para o seu projeto.`
                    : 'Oportunidades de fomento abertas para projetos da comunidade.'}
                </p>
              </div>
              <Link
                href="/editais"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all hover:gap-2.5"
              >
                Ver todos os editais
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

            {editaisDestaque.length === 0 ? (
              <div className="card-surface mt-10 p-10 text-center">
                <p className="m-0 text-soft">
                  Nenhum edital disponível no momento. Volte em breve.
                </p>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {editaisDestaque.map((e) => (
                  <CardEdital key={e.id} edital={e} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Chamada final */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-24 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl bg-primary px-8 py-14 md:px-16 md:py-16">
            <div
              className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-32 -right-4 h-96 w-96 rounded-full border border-white/10"
              aria-hidden="true"
            />
            <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <span className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.16em] text-white/60">
                  Comece agora
                </span>
                <h2 className="mt-4 text-balance font-serif text-3xl font-semibold text-white md:text-[2.5rem]">
                  Sua próxima oportunidade pode estar a um cadastro de distância.
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70">
                  Cadastre sua ideia gratuitamente e deixe a nossa IA encontrar
                  os editais com maior afinidade com o seu projeto.
                </p>
              </div>
              <Link
                href="/cadastrar-ideia"
                className="btn-cta flex-shrink-0 bg-white text-primary hover:bg-surface2 hover:text-primary"
              >
                Cadastrar minha ideia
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
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      className="text-primary"
      aria-hidden="true"
    >
      <path
        d="M3.5 8.5l3 3 6-7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
