import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const resendMock = vi.hoisted(() => ({
  send: vi.fn(),
  constructor: vi.fn(),
}))

vi.mock('resend', () => ({
  Resend: class {
    emails = { send: resendMock.send }

    constructor(apiKey: string) {
      resendMock.constructor(apiKey)
    }
  },
}))

import { enviarEmailMatch, montarEmailMatch } from '@/lib/resend-email'

const dados = {
  paraEmail: 'maria@exemplo.com',
  paraNome: 'Maria Silva',
  editalTitulo: 'Edital de Inovação 2026',
  editalOrgao: 'FAPES',
  nota: 85,
  classificacao: 'ALTA',
  justificativa: 'A proposta se alinha ao objeto e ao público do edital.',
  matchId: 42,
  appUrl: 'https://ideias.teste',
}

function palavras(texto: string): number {
  return texto.split(/\s+/).filter(Boolean).length
}

beforeEach(() => {
  process.env.RESEND_API_KEY = 're_teste'
  process.env.RESEND_FROM = 'EditalXideia <no-reply@ideias.teste>'
  resendMock.send.mockReset()
  resendMock.constructor.mockClear()
})

afterEach(() => {
  delete process.env.RESEND_API_KEY
  delete process.env.RESEND_FROM
})

describe('montarEmailMatch', () => {
  it('monta assunto, dados do match e link de descadastro', () => {
    const email = montarEmailMatch(dados)
    expect(email.assunto).toBe('Edital compatível com sua ideia - Edital de Inovação 2026')
    expect(email.corpo).toContain('Olá, Maria Silva.')
    expect(email.corpo).toContain('FAPES')
    expect(email.corpo).toContain('Classificação: ALTA (nota 85/100)')
    expect(email.corpo).toContain(dados.justificativa)
    expect(email.corpo).toContain(
      'https://ideias.teste/api/descadastro?matchId=42',
    )
    expect(palavras(email.corpo)).toBeLessThanOrEqual(150)
  })

  it('usa versão curta para justificativa extensa, trunca e mantém descadastro', () => {
    const justificativa = Array.from({ length: 300 }, (_, i) => `palavra${i}`).join(' ')
    const email = montarEmailMatch({ ...dados, justificativa })
    expect(palavras(email.corpo)).toBeLessThanOrEqual(150)
    expect(email.corpo).toContain(justificativa.slice(0, 200))
    expect(email.corpo).not.toContain(justificativa)
    expect(email.corpo).toContain('/api/descadastro?matchId=42')
  })

  it('garante o limite de 150 palavras mesmo com título excessivamente longo', () => {
    const titulo = Array.from({ length: 180 }, (_, i) => `termo${i}`).join(' ')
    const email = montarEmailMatch({ ...dados, editalTitulo: titulo })
    expect(palavras(email.corpo)).toBeLessThanOrEqual(150)
    expect(email.corpo).toContain('/api/descadastro?matchId=42')
  })
})

describe('enviarEmailMatch', () => {
  it('envia pelo Resend com remetente, destinatário e corpo montado', async () => {
    resendMock.send.mockResolvedValue({ data: { id: 'email-1' }, error: null })
    await expect(enviarEmailMatch(dados)).resolves.toEqual({ enviado: true })
    expect(resendMock.constructor).toHaveBeenCalledWith('re_teste')
    expect(resendMock.send).toHaveBeenCalledWith({
      from: 'EditalXideia <no-reply@ideias.teste>',
      to: 'maria@exemplo.com',
      subject: 'Edital compatível com sua ideia - Edital de Inovação 2026',
      text: expect.stringContaining('/api/descadastro?matchId=42'),
    })
  })

  it('propaga erro retornado pelo Resend sem lançar exceção', async () => {
    resendMock.send.mockResolvedValue({ error: { message: 'destinatário inválido' } })
    await expect(enviarEmailMatch(dados)).resolves.toEqual({
      enviado: false,
      erro: 'destinatário inválido',
    })
  })

  it('converte exceção do SDK em resultado de erro', async () => {
    resendMock.send.mockRejectedValue(new Error('timeout'))
    await expect(enviarEmailMatch(dados)).resolves.toEqual({
      enviado: false,
      erro: 'timeout',
    })
  })

  it('não chama o SDK sem RESEND_API_KEY', async () => {
    delete process.env.RESEND_API_KEY
    await expect(enviarEmailMatch(dados)).resolves.toEqual({
      enviado: false,
      erro: 'RESEND_API_KEY não configurada',
    })
    expect(resendMock.send).not.toHaveBeenCalled()
  })

  it('não chama o SDK sem RESEND_FROM', async () => {
    delete process.env.RESEND_FROM
    await expect(enviarEmailMatch(dados)).resolves.toEqual({
      enviado: false,
      erro: 'RESEND_FROM não configurado',
    })
    expect(resendMock.send).not.toHaveBeenCalled()
  })

  it('não chama o SDK sem APP_URL', async () => {
    await expect(enviarEmailMatch({ ...dados, appUrl: '' })).resolves.toEqual({
      enviado: false,
      erro: 'APP_URL não configurado',
    })
    expect(resendMock.send).not.toHaveBeenCalled()
  })
})
