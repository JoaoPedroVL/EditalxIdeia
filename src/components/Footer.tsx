import Link from 'next/link'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface2/50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-white">
                <span className="font-serif text-[0.92rem] font-semibold leading-none">
                  I×E
                </span>
              </span>
              <span className="font-serif text-[1.3rem] font-semibold tracking-tight text-ink">
                Ideias <span className="font-normal text-soft">×</span> Editais
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-soft">
              Uma ponte entre ideias de projetos e editais de fomento. Acesso
              livre, gratuito e sem cobrança de taxas para a comunidade.
            </p>
          </div>

          <div>
            <h2 className="font-mono text-[0.68rem] font-medium uppercase tracking-[0.16em] text-soft">
              Navegação
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link href="/editais" className="text-text transition-colors hover:text-primary">
                  Editais
                </Link>
              </li>
              <li>
                <Link href="/cadastrar-ideia" className="text-text transition-colors hover:text-primary">
                  Cadastrar ideia
                </Link>
              </li>
              <li>
                <Link href="/#como-funciona" className="text-text transition-colors hover:text-primary">
                  Como funciona
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-[0.68rem] font-medium uppercase tracking-[0.16em] text-soft">
              Informações
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link href="/privacidade" className="text-text transition-colors hover:text-primary">
                  Política de privacidade
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="text-text transition-colors hover:text-primary">
                  Área da equipe
                </Link>
              </li>
              <li className="text-soft">Conformidade com a LGPD</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-soft sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0">
            © {new Date().getFullYear()} Ideias × Editais. Plataforma gratuita
            para a comunidade.
          </p>
          <p className="m-0">
            Intermediária de editais de fomento · Brasil
          </p>
        </div>
      </div>
    </footer>
  )
}
