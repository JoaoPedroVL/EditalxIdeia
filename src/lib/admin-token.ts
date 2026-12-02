import { SignJWT, jwtVerify } from 'jose'

/**
 * Helpers de autenticação de admin (Entrega 4).
 *
 * Emite/valida um JWT simples assinado com NEXTAUTH_SECRET.
 * O token expira em 24h e carrega apenas o email do admin (sem dados pessoais).
 */
const SECRET = process.env.NEXTAUTH_SECRET
if (!SECRET) {
  throw new Error('NEXTAUTH_SECRET não configurado no .env')
}
const secret = new TextEncoder().encode(SECRET)

export const TOKEN_COOKIE = 'editaisxideias_admin_token'
export const TOKEN_TTL_SECONDS = 60 * 60 * 24 // 24h

export async function signAdminToken(email: string): Promise<string> {
  return await new SignJWT({ email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_TTL_SECONDS}s`)
    .sign(secret)
}

export async function verifyAdminToken(token: string): Promise<{ email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, secret)
    return { email: String(payload.email ?? '') }
  } catch {
    return null
  }
}

export function extrairTokenDaReq(req: Request): string | null {
  // 1) Header Authorization: Bearer <token> (útil para curl/testes)
  const authorization = req.headers.get('authorization') ?? ''
  const bearer = authorization.replace(/^Bearer\s+/i, '').trim()
  if (bearer) return bearer

  // 2) Cookie HttpOnly (útil no navegador)
  const cookie = req.headers.get('cookie') ?? ''
  const re = new RegExp('(?:^|;\\s*)' + TOKEN_COOKIE + '=([^;]+)')
  const match = cookie.match(re)
  return match ? match[1] : null
}
