import { NextResponse } from 'next/server'
import { signAdminToken, TOKEN_COOKIE, TOKEN_TTL_SECONDS } from '@/lib/admin-token'
import {
  rateLimit,
  RATE_LIMITS,
  createRateLimitHeaders,
  obterIP,
} from '@/lib/rate-limiter'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * POST /api/admin/login
 *
 * Login simples de admin (apenas teste/desenvolvimento).
 * Valida email/senha contra ADMIN_EMAIL e ADMIN_PASSWORD do .env.
 * Retorna JWT no corpo da resposta e define cookie HttpOnly `editaisxideias_admin_token`.
 *
 * Corpo: { email: string, senha: string }
 *
 * Rate limited: 10 requisições por hora por IP.
 */
export async function POST(req: Request): Promise<Response> {
  // Rate limit por IP
  const ip = obterIP(req.headers)
  const rl = await rateLimit(ip, RATE_LIMITS.adminLogin)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Muitas tentativas. Tente novamente mais tarde.' },
      { status: 429, headers: createRateLimitHeaders(rl) },
    )
  }

  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_PASSWORD

  if (!adminEmail || !adminPassword) {
    return NextResponse.json(
      { error: 'Admin não configurado: defina ADMIN_EMAIL e ADMIN_PASSWORD' },
      { status: 500 },
    )
  }

  let body: { email?: string; senha?: string }
  try {
    body = (await req.json()) ?? {}
  } catch {
    return NextResponse.json({ error: 'Corpo inválido' }, { status: 400 })
  }

  const { email, senha } = body

  if (!email || !senha) {
    return NextResponse.json(
      { error: 'Email e senha são obrigatórios' },
      { status: 400 },
    )
  }

  // Comparação simples em texto plano (adequado para login de teste local)
  if (email !== adminEmail || senha !== adminPassword) {
    return NextResponse.json({ error: 'Credenciais inválidas' }, { status: 401 })
  }

  try {
    const token = await signAdminToken(email)

    const cookie = `${TOKEN_COOKIE}=${token}; HttpOnly; Path=/; Max-Age=${TOKEN_TTL_SECONDS}; SameSite=Lax`

    return NextResponse.json(
      {
        ok: true,
        mensagem: 'Login realizado com sucesso',
        token, // também no corpo para facilitar testes via curl
      },
      {
        status: 200,
        headers: {
          'Set-Cookie': cookie,
          ...createRateLimitHeaders(rl),
        },
      },
    )
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Erro ao gerar token de admin' },
      { status: 500 },
    )
  }
}
