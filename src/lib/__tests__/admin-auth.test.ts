// @vitest-environment node

import { describe, expect, it, vi } from 'vitest'
import { NextResponse } from 'next/server'
import {
  comAuthAdmin,
  setCookieAdmin,
  verificarAdmin,
} from '@/lib/admin-auth'
import { signAdminToken, TOKEN_COOKIE, TOKEN_TTL_SECONDS } from '@/lib/admin-token'

describe('verificarAdmin', () => {
  it('aceita Bearer JWT válido', async () => {
    const token = await signAdminToken('admin@exemplo.com')
    const req = new Request('http://localhost/api/admin/ideias', {
      headers: { Authorization: `Bearer ${token}` },
    })
    await expect(verificarAdmin(req)).resolves.toBe(true)
  })

  it('aceita cookie JWT válido', async () => {
    const token = await signAdminToken('admin@exemplo.com')
    const req = new Request('http://localhost/api/admin/ideias', {
      headers: { cookie: `${TOKEN_COOKIE}=${token}` },
    })
    await expect(verificarAdmin(req)).resolves.toBe(true)
  })

  it.each(['', 'Bearer token-invalido'])('rejeita credencial ausente ou inválida: %s', async (authorization) => {
    const req = new Request('http://localhost/api/admin/ideias', {
      headers: authorization ? { Authorization: authorization } : undefined,
    })
    await expect(verificarAdmin(req)).resolves.toBe(false)
  })
})

describe('comAuthAdmin', () => {
  it('retorna 401 sem executar o handler quando não autenticado', async () => {
    const handler = vi.fn()
    const protegido = comAuthAdmin(handler)
    const response = await protegido(new Request('http://localhost/api/admin/ideias'))

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({
      error: 'Não autorizado: login de admin necessário',
    })
    expect(handler).not.toHaveBeenCalled()
  })

  it('executa o handler autenticado e preserva req/context', async () => {
    const token = await signAdminToken('admin@exemplo.com')
    const req = new Request('http://localhost/api/admin/editais/10', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const context = { params: Promise.resolve({ id: '10' }) }
    const handler = vi.fn().mockResolvedValue(NextResponse.json({ ok: true }))
    const protegido = comAuthAdmin(handler)

    const response = await protegido(req, context)
    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual({ ok: true })
    expect(handler).toHaveBeenCalledWith(req, context)
  })
})

describe('setCookieAdmin', () => {
  it('gera cookie HttpOnly, SameSite=Lax e expiração de 24h', () => {
    expect(setCookieAdmin('jwt-teste')).toBe(
      `${TOKEN_COOKIE}=jwt-teste; HttpOnly; Path=/; Max-Age=${TOKEN_TTL_SECONDS}; SameSite=Lax`,
    )
  })
})
