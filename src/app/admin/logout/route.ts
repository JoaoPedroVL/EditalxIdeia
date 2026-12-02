import { NextResponse } from 'next/server'
import { TOKEN_COOKIE } from '@/lib/admin-token'

export async function POST() {
  const response = NextResponse.json({ ok: true })
  response.headers.set(
    'Set-Cookie',
    `${TOKEN_COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`,
  )
  return response
}
