'use client'

import Link from 'next/link'
import { useState } from 'react'

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-xl">
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[100] focus-visible:rounded-md focus-visible:bg-primary focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:text-white"
      >
        Pular para o conteúdo principal
      </a>

      <nav
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        aria-label="Navegação principal"
      >
        <div className="flex h-20 items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-3"
            aria-label="Ideias × Editais — Página inicial"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-white shadow-sm">
              <span className="font-serif text-[0.92rem] font-semibold leading-none">
                I×E
              </span>
            </span>
            <span className="font-serif text-[1.3rem] font-semibold tracking-tight text-ink">
              Ideias <span className="font-normal text-soft">×</span> Editais
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <Link
              href="/editais"
              className="text-sm font-medium text-soft transition-colors hover:text-ink"
            >
              Editais
            </Link>
            <Link
              href="/#como-funciona"
              className="text-sm font-medium text-soft transition-colors hover:text-ink"
            >
              Como funciona
            </Link>
            <Link href="/cadastrar-ideia" className="btn-cta">
              Cadastrar ideia
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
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

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-md text-ink transition-colors hover:bg-surface2 md:hidden"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M5 5l10 10M15 5L5 15"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M3 6h14M3 10h14M3 14h14"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            )}
            <span className="sr-only">
              {menuOpen ? 'Fechar menu' : 'Abrir menu'}
            </span>
          </button>
        </div>

        {menuOpen && (
          <div
            id="mobile-menu"
            className="border-t border-line pb-5 pt-3 md:hidden"
            role="navigation"
            aria-label="Menu mobile"
          >
            <Link
              href="/editais"
              onClick={() => setMenuOpen(false)}
              className="block rounded-md px-3 py-3 text-sm font-medium text-soft transition-colors hover:bg-surface2 hover:text-ink"
            >
              Editais
            </Link>
            <Link
              href="/#como-funciona"
              onClick={() => setMenuOpen(false)}
              className="block rounded-md px-3 py-3 text-sm font-medium text-soft transition-colors hover:bg-surface2 hover:text-ink"
            >
              Como funciona
            </Link>
            <Link
              href="/privacidade"
              onClick={() => setMenuOpen(false)}
              className="block rounded-md px-3 py-3 text-sm font-medium text-soft transition-colors hover:bg-surface2 hover:text-ink"
            >
              Política de privacidade
            </Link>
            <Link
              href="/cadastrar-ideia"
              onClick={() => setMenuOpen(false)}
              className="btn-cta mt-3 w-full"
            >
              Cadastrar minha ideia
            </Link>
          </div>
        )}
      </nav>
    </header>
  )
}
