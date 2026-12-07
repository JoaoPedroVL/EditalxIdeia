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

const ESTAGIOS = ['Ideia', 'Protótipo', 'MVP', 'Em operação']

// Validação de CPF (algoritmo oficial)
function validarCpf(cpf: string): boolean {
  const limpo = cpf.replace(/\D/g, '')
  if (limpo.length !== 11) return false
  if (/^(\d)\1{10}$/.test(limpo)) return false

  let soma = 0
  for (let i = 0; i < 9; i++) {
    soma += Number(limpo[i]) * (10 - i)
  }
  let resto = (soma * 10) % 11
  if (resto === 10 || resto === 11) resto = 0
  if (resto !== Number(limpo[9])) return false

  soma = 0
  for (let i = 0; i < 10; i++) {
    soma += Number(limpo[i]) * (11 - i)
  }
  resto = (soma * 10) % 11
  if (resto === 10 || resto === 11) resto = 0
  if (resto !== Number(limpo[10])) return false

  return true
}

function formatarCpf(cpf: string): string {
  const limpo = cpf.replace(/\D/g, '')
  if (limpo.length <= 11) {
    return limpo
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
  }
  return cpf
}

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

  const handleConsentimento = (value: boolean) => {
    setForm((prev) => ({ ...prev, consentimentoLgpd: value }))
    if (errors.consentimentoLgpd) {
      setErrors((prev) => ({ ...prev, consentimentoLgpd: '' }))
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

    // CPF opcional mas se preenchido deve ser válido
    const cpfLimpo = form.cpf.replace(/\D/g, '')
    if (cpfLimpo.length > 0 && cpfLimpo.length < 11) {
      newErrors.cpf = 'CPF deve ter 11 dígitos'
    } else if (cpfLimpo.length === 11 && !validarCpf(cpfLimpo)) {
      newErrors.cpf = 'CPF inválido'
    }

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
      <div className="flex min-h-screen flex-col">
        <Header />
        <main id="main-content" className="flex-1 pb-20 pt-32">
          <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
            <div className="card-surface p-10 text-center md:p-14">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E9F2EC] text-[#0D5A39]">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M5 12.5l4.5 4.5L19 7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h1 className="mt-6 font-serif text-3xl font-semibold text-ink">
                Ideia cadastrada com sucesso
              </h1>
              <p className="mx-auto mt-4 max-w-md leading-relaxed text-soft">
                Sua ideia foi recebida e está sendo analisada contra os editais
                abertos. Se houver compatibilidade de alta ou média afinidade,
                entraremos em contato por e-mail.
              </p>
              <p className="mt-6 text-xs text-soft">
                Obrigado por participar da comunidade Ideias × Editais.
              </p>
              <BotaoCTA href="/" className="mt-8">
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
    <div className="flex min-h-screen flex-col">
      <Header />

      <main id="main-content" className="flex-1 pb-20 pt-32">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="eyebrow eyebrow-dot">Cadastro gratuito</span>
            <h1 className="mt-4 font-serif text-4xl font-semibold text-ink md:text-5xl">
              Cadastrar minha ideia
            </h1>
            <p className="mt-4 text-base leading-relaxed text-soft">
              Preencha os campos abaixo para que possamos cruzar seu projeto com
              os editais abertos. Leva poucos minutos.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-8 rounded-lg border border-error/25 bg-[#FBEEEC] p-4 text-sm text-error"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <section className="card-surface p-6 md:p-8">
              <div className="mb-6 border-b border-line pb-5">
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-soft">
                  Etapa 01
                </span>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">
                  Dados de contato
                </h2>
                <p className="mt-1 text-sm text-soft">
                  Usados apenas para avisos de compatibilidade e contato da
                  equipe.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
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
                  onChange={(v) => {
                    const formatted = formatarCpf(v)
                    handleChange('cpf', formatted)
                  }}
                  error={errors.cpf}
                  placeholder="111.222.333-44"
                  maxLength={14}
                />
              </div>
            </section>

            <section className="card-surface p-6 md:p-8">
              <div className="mb-6 border-b border-line pb-5">
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-soft">
                  Etapa 02
                </span>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">
                  Sobre a ideia
                </h2>
                <p className="mt-1 text-sm text-soft">
                  Quanto mais detalhes, melhor será o matching com os editais.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
                <div className="mb-4">
                  <label
                    htmlFor="tipoProponente"
                    className="mb-1.5 block text-sm font-medium text-text"
                  >
                    Tipo de proponente{' '}
                    <span className="text-error" aria-hidden="true">
                      *
                    </span>
                    <span className="sr-only"> obrigatório</span>
                  </label>
                  <select
                    id="tipoProponente"
                    value={form.tipoProponente}
                    onChange={(e) => handleChange('tipoProponente', e.target.value)}
                    required
                    aria-invalid={errors.tipoProponente ? 'true' : 'false'}
                    className={`field ${errors.tipoProponente ? 'border-error/70' : ''}`}
                  >
                    {TIPO_PROPONENTE.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  {errors.tipoProponente && (
                    <p className="mt-1.5 text-xs text-error" role="alert">
                      {errors.tipoProponente}
                    </p>
                  )}
                </div>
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
              </div>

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

              <div className="mb-4">
                <label
                  htmlFor="descricao"
                  className="mb-1.5 block text-sm font-medium text-text"
                >
                  Descrição do projeto{' '}
                  <span className="text-error" aria-hidden="true">
                    *
                  </span>
                  <span className="sr-only"> obrigatório</span>
                </label>
                <textarea
                  id="descricao"
                  value={form.descricao}
                  onChange={(e) => handleChange('descricao', e.target.value)}
                  required
                  minLength={200}
                  rows={7}
                  className={`field ${errors.descricao ? 'border-error/70' : ''}`}
                  placeholder="Descreva sua ideia em detalhes: problema, solução, público e estágio atual..."
                />
                <div className="mt-1.5 flex items-center justify-between gap-4 text-xs">
                  <p
                    className={`m-0 ${
                      form.descricao.length >= 200 ? 'text-success' : 'text-soft'
                    }`}
                  >
                    {form.descricao.length} de 200 caracteres mínimos
                  </p>
                  {errors.descricao && (
                    <p className="m-0 text-error" role="alert">
                      {errors.descricao}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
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

                <div className="mb-4">
                  <label
                    htmlFor="estagio"
                    className="mb-1.5 block text-sm font-medium text-text"
                  >
                    Estágio do projeto{' '}
                    <span className="text-error" aria-hidden="true">
                      *
                    </span>
                    <span className="sr-only"> obrigatório</span>
                  </label>
                  <select
                    id="estagio"
                    value={form.estagio}
                    onChange={(e) => handleChange('estagio', e.target.value)}
                    required
                    aria-invalid={errors.estagio ? 'true' : 'false'}
                    className={`field ${errors.estagio ? 'border-error/70' : ''}`}
                  >
                    <option value="">Selecione o estágio</option>
                    {ESTAGIOS.map((estagio) => (
                      <option key={estagio} value={estagio}>
                        {estagio}
                      </option>
                    ))}
                  </select>
                  {errors.estagio && (
                    <p className="mt-1.5 text-xs text-error" role="alert">
                      {errors.estagio}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 border-t border-line pt-6">
                <CheckboxLGPD
                  checked={form.consentimentoLgpd}
                  onChange={handleConsentimento}
                  error={errors.consentimentoLgpd}
                />
              </div>
            </section>

            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="m-0 text-xs text-soft">
                Seus dados são tratados conforme a LGPD.
              </p>
              <BotaoCTA type="submit" disabled={loading} className="w-full sm:w-auto">
                {loading ? 'Enviando...' : 'Cadastrar ideia'}
                {!loading && (
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M3 8h10M9 4l4 4-4 4"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </BotaoCTA>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}
