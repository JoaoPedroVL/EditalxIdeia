'use client'

import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { Input } from '@/components/Input'
import { BotaoCTA } from '@/components/BotaoCTA'
import { useState } from 'react'

export default function AdminLogin() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'}/api/admin/login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, senha }),
        },
      )

      if (res.ok) {
        // Redirect to admin dashboard
        window.location.href = '/admin'
      } else {
        const data = await res.json()
        setError(data.error || 'Credenciais inválidas')
      }
    } catch {
      setError('Erro ao conectar com o servidor')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main id="main-content" className="flex-1 pb-20 pt-32">
        <div className="mx-auto max-w-md px-4 sm:px-6 lg:px-8">
          <div className="card-surface p-10">
            <span className="eyebrow eyebrow-dot">Área restrita</span>
            <h1 className="mt-3 mb-8 font-serif text-2xl font-semibold text-ink">
              Login administrativo
            </h1>

            {error && (
              <div
                role="alert"
                className="mb-6 rounded-lg border border-error/25 bg-[#FBEEEC] p-4 text-sm text-error"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                id="email"
                label="E-mail do admin"
                type="email"
                value={email}
                onChange={(v) => setEmail(v)}
                required
                placeholder="admin@exemplo.com"
              />
              <Input
                id="senha"
                label="Senha"
                type="password"
                value={senha}
                onChange={(v) => setSenha(v)}
                required
                placeholder="••••••••"
              />
              <BotaoCTA type="submit" disabled={loading} className="w-full">
                {loading ? 'Entrando...' : 'Entrar'}
              </BotaoCTA>
            </form>

            <p className="mt-8 text-center text-xs text-[var(--soft)]">
              Área restrita à equipe da plataforma.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
