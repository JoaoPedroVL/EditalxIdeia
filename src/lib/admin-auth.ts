import { NextResponse } from 'next/server'
import { extrairTokenDaReq, TOKEN_COOKIE, TOKEN_TTL_SECONDS, verifyAdminToken } from '@/lib/admin-token'

/**
 * Assinatura de um handler de rota da API (Next.js App Router).
 * Opcionalmente recebe o contexto de rota (params) do Next.js.
 */
export type AdminRouteHandler = (
  req: Request,
  context?: { params: Promise<Record<string, string>> },
) => Promise<Response>

/**
 * Wrapper que protege rotas de /api/admin/*.
 *
 * Valida um JWT (emitido por POST /api/admin/login) presente no header
 * Authorization: Bearer <token> ou no cookie HttpOnly.
 * Sem login válido → sempre 401.
 *
 * Uso:
 *   export const GET = comAuthAdmin(async (req) => { ... })
 *   export const DELETE = comAuthAdmin(async (req, { params }) => { ... })
 */
export function comAuthAdmin(handler: AdminRouteHandler): AdminRouteHandler {
  return async (req: Request, context?: { params: Promise<Record<string, string>> }) => {
    const autenticado = await verificarAdmin(req)
    if (!autenticado) {
      return NextResponse.json(
        { error: 'Não autorizado: login de admin necessário' },
        { status: 401 },
      )
    }
    return handler(req, context)
  }
}

/**
 * Verifica se a requisição está autenticada como admin.
 * Valida o JWT contra NEXTAUTH_SECRET. Retorna false quando não há token
 * ou o token é inválido/expirado.
 */
export async function verificarAdmin(req: Request): Promise<boolean> {
  const token = extrairTokenDaReq(req)
  if (!token) return false
  const payload = await verifyAdminToken(token)
  return payload !== null
}

/**
 * Monta o valor do cabeçalho Set-Cookie para o token de admin
 * (HttpOnly, SameSite=Lax, expira em 24h).
 */
export function setCookieAdmin(token: string): string {
  return `${TOKEN_COOKIE}=${token}; HttpOnly; Path=/; Max-Age=${TOKEN_TTL_SECONDS}; SameSite=Lax`
}
