'use client'

import { useState } from 'react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { Input } from '@/components/Input'
import { CheckboxLGPD } from '@/components/CheckboxLGPD'
import { BotaoCTA } from '@/components/BotaoCTA'

const TIPO_PROPONENTE = [
  { value: 'pessoa-fisica', label: 'Pessoa física' },
  { value: 'startup', label: 'Startup' },
  { value: 'empresa', label: 'Empresa' },
  { value: 'ict-universidade', label: 'ICT / Universidade' },
]

export default function CadastrarIdeia() {
  const [step, setStep] = useState<'form' | 'confirmacao'>('form')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [form, setForm] = useState({
    nome: '',
    email: '',
    telefone: '',
    cpf: '',
    tipoProponente: 'pessoa-fisica',
    titulo: '',
    descricao: '',
    area: '',
    estagio: '',
    cidadeUf: '',
    consentimentoLgpd: false,
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setErrors({})

    // Validação básica no front
    const newErrors: Record<string, string> = {}
    if (!form.nome.trim()) newErrors.nome = 'Nome é obrigatório'
    if (!form.email.trim()) newErrors.email = 'E-mail é obrigatório'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'E-mail inválido'
    }
    if (!form.telefone.trim()) newErrors.telefone = 'Telefone é obrigatório'
    if (!form.titulo.trim()) newErrors.titulo = 'Título é obrigatório'
    if (form.descricao.length < 200) {
      newErrors.descricao = 'Descrição deve ter no mínimo 200 caracteres'
    }
    if (!form.area.trim()) newErrors.area = 'Área é obrigatória'
    if (!form.estagio.trim()) newErrors.estagio = 'Estágio é obrigatório'
    if (!form.cidadeUf.trim()) newErrors.cidadeUf = 'Cidade/UF é obrigatória'
    if (!form.consentimentoLgpd) {
      newErrors.consentimentoLgpd = 'Consentimento LGPD é obrigatório'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setLoading(true)
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'}/api/ideias`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        },
      )

      if (res.ok) {
        setStep('confirmacao')
      } else {
        const data = await res.json()
        setError(data.error || 'Erro ao cadastrar ideia')
      }
    } catch {
      setError('Erro ao conectar com o servidor')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'confirmacao') {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 pt-24 pb-12">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="card-surface p-10 text-center">
              <div className="w-16 h-16 bg-[var(--primary)] rounded-full flex items-center justify-center mx-auto mb-6 text-[var(--bg)] font-bold text-2xl">
                ✓
              </div>
              <h1 className="font-serif text-3xl mb-4">Ideia cadastrada com sucesso!</h1>
              <p className="text-[var(--soft)] mb-8 leading-relaxed">
                Sua ideia foi recebida e está sendo analisada contra os editais
                abertos. Se houver compatibilidade de alta ou média afinidade,
                entraremos em contato por e-mail.
              </p>
              <p className="text-xs text-[var(--soft)]">
                Obrigado por participar da comunidade Ideias × Editais.
              </p>
              <BotaoCTA href="/" className="mt-8 w-auto">
                Voltar ao início
              </BotaoCTA>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 pt-20 pb-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="font-serif text-3xl mb-2">Cadastrar minha ideia</h1>
            <p className="text-[var(--soft)]">
              Preencha todos os campos para cadastrar sua ideia. É gratuito e
              leva poucos minutos.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-[var(--cta)]/10 border border-[var(--cta)]/30 text-[var(--cta)] rounded text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                id="nome"
                label="Nome completo"
                type="text"
                value={form.nome}
                onChange={(v) => handleChange('nome', v)}
                required
                error={errors.nome}
                placeholder="Ex: Maria Silva"
              />
              <Input
                id="email"
                label="E-mail"
                type="email"
                value={form.email}
                onChange={(v) => handleChange('email', v)}
                required
                error={errors.email}
                placeholder="exemplo@email.com"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                id="telefone"
                label="WhatsApp / Telefone"
                type="tel"
                value={form.telefone}
                onChange={(v) => handleChange('telefone', v)}
                required
                error={errors.telefone}
                placeholder="(11) 99999-0000"
              />
              <Input
                id="cpf"
                label="CPF (opcional)"
                type="text"
                value={form.cpf}
                onChange={(v) => handleChange('cpf', v)}
                error={errors.cpf}
                placeholder="111.222.333-44"
              />
            </div>

            <Input
              id="tipoProponente"
              label="Tipo de proponente"
              type="text"
              value={form.tipoProponente}
              onChange={(v) => handleChange('tipoProponente', v)}
              required
              error={errors.tipoProponente}
              list="tipo-proponente-list"
            />
            <datalist id="tipo-proponente-list">
              {TIPO_PROPONENTE.map((t) => (
                <option key={t.value} value={t.label}>
                  {t.label}
                </option>
              ))}
            </datalist>

            <Input
              id="titulo"
              label="Título da ideia/projeto"
              type="text"
              value={form.titulo}
              onChange={(v) => handleChange('titulo', v)}
              required
              error={errors.titulo}
              placeholder="Ex: Sistema de monitoramento ambiental com IA"
            />

            <div className="mb-6">
              <label htmlFor="descricao" className="block text-sm font-medium text-[var(--text)] mb-1">
                Descrição do projeto
                <span className="text-[var(--cta)]">*</span>
              </label>
              <textarea
                id="descricao"
                value={form.descricao}
                onChange={(e) => handleChange('descricao', e.target.value)}
                required
                minLength={200}
                rows={6}
                className="w-full px-3 py-2 bg-surface border border-[var(--soft)] rounded text-[var(--text)] focus:outline-none focus:border-[var(--cta)] focus:ring-1 focus:ring-[var(--cta)] transition-all"
                placeholder="Descreva sua ideia em detalhes (mínimo 200 caracteres)..."
              ></textarea>
              <p className="mt-1 text-xs text-[var(--soft)]">
                {form.descricao.length}/200 caracteres mínimos
              </p>
              {errors.descricao && (
                <p className="mt-1 text-xs text-[var(--cta)]">
                  {errors.descricao}
                </p>
              )}
            </div>

            <Input
              id="area"
              label="Área / tema do projeto"
              type="text"
              value={form.area}
              onChange={(v) => handleChange('area', v)}
              required
              error={errors.area}
              placeholder="Ex: Tecnologia Ambiental"
            />
            <Input
              id="estagio"
              label="Estágio do projeto"
              type="text"
              value={form.estagio}
              onChange={(v) => handleChange('estagio', v)}
              required
              error={errors.estagio}
              placeholder="Ex: Ideia, Prototype, MVP, em operação"
            />
            <Input
              id="cidadeUf"
              label="Cidade / UF"
              type="text"
              value={form.cidadeUf}
              onChange={(v) => handleChange('cidadeUf', v)}
              required
              error={errors.cidadeUf}
              placeholder="Ex: Vitória/ES"
            />

            <CheckboxLGPD
              checked={form.consentimentoLgpd}
              onChange={(v) => handleChange('consentimentoLgpd', String(v))}
              error={errors.consentimentoLgpd}
            />

            <BotaoCTA type="submit" disabled={loading} className="w-full">
              {loading ? 'Enviando...' : 'Cadastrar ideia'}
            </BotaoCTA>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}
