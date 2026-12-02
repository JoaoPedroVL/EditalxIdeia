'use client'

import Link from 'next/link'
import { useState } from 'react'

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-bg/80 backdrop-blur-md border-b border-surface">
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:static focus-visible:w-auto focus-visible:h-auto focus-visible:px-4 focus-visible:py-2 focus-visible:bg-cta focus-visible:text-bg focus-visible:top-4 focus-visible:left-4 focus-visible:z-[100]"
      >
        Pular para o conteúdo principal
      </a>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Navegação principal">
        <div className="flex items-center justify-between h-20">
          <Link
            href="/"
            className="flex items-center gap-2"
            aria-label="Ideias × Editais - Página inicial"
          >
            <div className="w-8 h-8 rounded bg-surface flex items-center justify-center border border-primary">
              <span className="text-[0.8rem] font-bold text-text">I×E</span>
            </div>
            <span className="font-serif font-semibold text-xl tracking-tight">
              Ideias × Editais
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/editais"
              className="text-soft hover:text-text transition-colors focus-visible:outline-2 focus-visible:outline-cta focus-visible:rounded"
            >
              Editais
            </Link>
            <Link
              href="/como-funciona"
              className="text-soft hover:text-text transition-colors focus-visible:outline-2 focus-visible:outline-cta focus-visible:rounded"
            >
              Como funciona
            </Link>
            <Link
              href="/cadastrar-ideia"
              className="btn-cta hover:bg-[#b5541a]"
            >
              Cadastrar minha ideia
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-soft hover:text-text focus-visible:outline-2 focus-visible:outline-cta focus-visible:rounded"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? '✕' : '☰'}
            <span className="sr-only">{menuOpen ? 'Fechar menu' : 'Abrir menu'}</span>
          </button>
        </div>

        {menuOpen && (
          <div
            id="mobile-menu"
            className="md:hidden pt-4 pb-6 border-t border-surface"
            role="navigation"
            aria-label="Menu mobile"
          >
            <Link
              href="/editais"
              onClick={() => setMenuOpen(false)}
              className="block px-4 py-3 text-soft hover:text-text transition-colors focus-visible:bg-surface focus-visible:text-text"
            >
              Editais
            </Link>
            <Link
              href="/como-funciona"
              onClick={() => setMenuOpen(false)}
              className="block px-4 py-3 text-soft hover:text-text transition-colors focus-visible:bg-surface focus-visible:text-text"
            >
              Como funciona
            </Link>
            <Link
              href="/cadastrar-ideia"
              onClick={() => setMenuOpen(false)}
              className="block px-4 py-3 btn-cta hover:bg-[#b5541a] text-center"
            >
              Cadastrar minha ideia
            </Link>
            <Link
              href="/privacidade"
              onClick={() => setMenuOpen(false)}
              className="block px-4 py-3 text-soft hover:text-text transition-colors text-sm focus-visible:bg-surface focus-visible:text-text"
            >
              Política de privacidade
            </Link>
          </div>
        )}
      </nav>
    </header>
  )
}
