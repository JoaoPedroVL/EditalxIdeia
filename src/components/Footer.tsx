import Link from 'next/link'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-surface bg-surface/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-surface flex items-center justify-center border border-primary">
              <span className="text-[0.8rem] font-bold text-text">I×E</span>
            </div>
            <span className="font-serif font-semibold text-xl tracking-tight">
              Ideias × Editais
            </span>
          </div>
          <div className="flex gap-6 text-sm text-soft">
            <Link href="/privacidade">Política de privacidade</Link>
            <span className="text-soft">·</span>
            <span>Plataforma gratuita para a comunidade</span>
          </div>
        </div>
        <p className="mt-8 text-center text-[0.85rem] text-soft">
          Ideias × Editais — Intermediária de editais de fomento. Acesso livre e
          gratuito para a comunidade.
        </p>
      </div>
    </footer>
  )
}
