// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SignJWT } from 'jose'
import {
  extrairTokenDaReq,
  signAdminToken,
  TOKEN_COOKIE,
  TOKEN_TTL_SECONDS,
  verifyAdminToken,
} from '@/lib/admin-token'

describe('admin-token — assinatura e verificação JWT', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-01T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('assina e verifica um token com o e-mail do admin', async () => {
    const token = await signAdminToken('admin@exemplo.com')
    expect(token.split('.')).toHaveLength(3)
    await expect(verifyAdminToken(token)).resolves.toEqual({
      email: 'admin@exemplo.com',
    })
  })

  it('expira após 24 horas', async () => {
    const token = await signAdminToken('admin@exemplo.com')
    vi.advanceTimersByTime((TOKEN_TTL_SECONDS + 1) * 1000)
    await expect(verifyAdminToken(token)).resolves.toBeNull()
  })

  it('ainda aceita o token imediatamente antes da expiração', async () => {
    const token = await signAdminToken('admin@exemplo.com')
    vi.advanceTimersByTime((TOKEN_TTL_SECONDS - 60) * 1000)
    await expect(verifyAdminToken(token)).resolves.toEqual({
      email: 'admin@exemplo.com',
    })
  })

  it.each(['', 'token-invalido', 'a.b.c'])('rejeita token malformado: %s', async (token) => {
    await expect(verifyAdminToken(token)).resolves.toBeNull()
  })

  it('rejeita token adulterado', async () => {
    const token = await signAdminToken('admin@exemplo.com')
    const adulterado = `${token.slice(0, -2)}xx`
    await expect(verifyAdminToken(adulterado)).resolves.toBeNull()
  })

  it('rejeita token assinado com outro segredo', async () => {
    const outroSegredo = new TextEncoder().encode('outro-segredo-de-teste-bem-seguro')
    const token = await new SignJWT({ email: 'admin@exemplo.com' })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('1h')
      .sign(outroSegredo)
    await expect(verifyAdminToken(token)).resolves.toBeNull()
  })
})

describe('extrairTokenDaReq', () => {
  it('extrai Bearer token do header Authorization sem diferenciar maiúsculas', () => {
    const req = new Request('http://localhost', {
      headers: { Authorization: 'bearer   token-header' },
    })
    expect(extrairTokenDaReq(req)).toBe('token-header')
  })

  it('extrai o token do cookie HttpOnly', () => {
    const req = new Request('http://localhost', {
      headers: { cookie: `outro=abc; ${TOKEN_COOKIE}=token-cookie; tema=escuro` },
    })
    expect(extrairTokenDaReq(req)).toBe('token-cookie')
  })

  it('dá precedência ao Bearer sobre o cookie', () => {
    const req = new Request('http://localhost', {
      headers: {
        Authorization: 'Bearer token-header',
        cookie: `${TOKEN_COOKIE}=token-cookie`,
      },
    })
    expect(extrairTokenDaReq(req)).toBe('token-header')
  })

  it('retorna null quando não há credencial', () => {
    expect(extrairTokenDaReq(new Request('http://localhost'))).toBeNull()
  })
})
