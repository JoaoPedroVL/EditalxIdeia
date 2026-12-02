import Link from 'next/link'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { BotaoCTA } from '@/components/BotaoCTA'
import { CardEdital } from '@/components/CardEdital'

export default async function Home() {
  // Prévia dos editais abertos mais recentes
  let editais: any[] = []
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'}/api/editais`,
      { cache: 'no-store' },
    )
    if (res.ok) {
      editais = (await res.json()).slice(0, 6)
    }
  } catch {
    editais = []
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 pt-24 pb-12">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero */}
          <div className="text-center py-16 md:py-24">
            <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight mb-6 text-balance">
              Conecte sua ideia aos editais de fomento
            </h1>
            <p className="text-lg md:text-xl text-[var(--soft)] max-w-2xl mx-auto mb-10 leading-relaxed">
              Plataforma gratuita para a comunidade cruzar ideias de projetos com
              editais abertos. Cadastre sua ideia e receba notificações quando
              houver compatibilidade.
            </p>
            <BotaoCTA href="/cadastrar-ideia">
              Cadastrar minha ideia
            </BotaoCTA>
          </div>

          {/* Como funciona */}
          <section className="mt-16 mb-16">
            <h2 className="font-serif text-3xl mb-10 text-center">Como funciona</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="card-surface p-6 text-center">
                <div className="w-12 h-12 bg-[var(--primary)] rounded-lg flex items-center justify-center mx-auto mb-4 text-[var(--bg)] font-bold">
                  1
                </div>
                <h3 className="font-serif text-xl mb-3">Cadastre sua ideia</h3>
                <p className="text-[var(--soft)] text-sm leading-relaxed">
                  Preencha o formulário com os dados do seu projeto. É rápido e
                  gratuito.
                </p>
              </div>
              <div className="card-surface p-6 text-center">
                <div className="w-12 h-12 bg-[var(--primary)] rounded-lg flex items-center justify-center mx-auto mb-4 text-[var(--bg)] font-bold">
                  2
                </div>
                <h3 className="font-serif text-xl mb-3">Matching com editais</h3>
                <p className="text-[var(--soft)] text-sm leading-relaxed">
                  Nossa IA cruza sua ideia com editais abertos e avisa quando
                  houver compatibilidade.
                </p>
              </div>
              <div className="card-surface p-6 text-center">
                <div className="w-12 h-12 bg-[var(--primary)] rounded-lg flex items-center justify-center mx-auto mb-4 text-[var(--bg)] font-bold">
                  3
                </div>
                <h3 className="font-serif text-xl mb-3">Receba o contato</h3>
                <p className="text-[var(--soft)] text-sm leading-relaxed">
                  Se houver match de alta ou média afinidade, nossa equipe entra
                  em contato por e-mail.
                </p>
              </div>
            </div>
          </section>

          {/* Prévia dos editais */}
          <section className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-3xl">Editais em destaque</h2>
              <Link
                href="/editais"
                className="text-[var(--primary)] hover:underline text-sm font-medium"
              >
                Ver todos os editais →
              </Link>
            </div>

            {editais.length === 0 ? (
              <div className="card-surface p-8 text-center">
                <p className="text-[var(--soft)]">
                  Nenhum edital disponível no momento.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {editais.map((e) => (
                  <CardEdital key={e.id} edital={e} />
                ))}
              </div>
            )}
          </section>
        </section>
      </main>

      <Footer />
    </div>
  )
}
