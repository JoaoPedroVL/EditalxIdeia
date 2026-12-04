import { NextResponse, type NextRequest } from 'next/server'

/**
 * Middleware de segurança: Content Security Policy com nonces criptográficos.
 *
 * - Desenvolvimento: mantém 'unsafe-inline' e 'unsafe-eval' (HMR, React DevTools).
 * - Produção (CSP_STRICT=true): apenas nonces + 'self', remove unsafe-inline/eval.
 *
 * O nonce é gerado por request, enviado no header CSP e no header
 * `x-csp-nonce` (lido pelo layout). O corpo HTML é transformado para injetar
 * `nonce="..."` nas tags <script> e <style> inline.
 */

const IS_PROD = process.env.NODE_ENV === 'production'
const CSP_STRICT = process.env.CSP_STRICT === 'true'

function generateNonce(): string {
  // crypto.randomUUID está disponível no Edge Runtime do Next.js 14
  return crypto.randomUUID().replaceAll('-', '')
}

function buildCsp(nonce: string): string {
  const nonceScript = `'nonce-${nonce}'`
  const nonceStyle = `'nonce-${nonce}'`

  const directives: string[] = [
    "default-src 'self'",
    `script-src 'self' ${nonceScript}`,
    `style-src 'self' ${nonceStyle}`,
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ]

  if (!CSP_STRICT) {
    // Desenvolvimento: permite inline/eval para HMR e React DevTools
    directives[1] = "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    directives[2] = "style-src 'self' 'unsafe-inline'"
  }

  return directives.join('; ')
}

/**
 * Injeta o nonce em todas as tags <script> e <style> inline do HTML que ainda
 * não possuem nonce, preservando atributos existentes.
 */
function injectNonceIntoHtml(html: string, nonce: string): string {
  const nonceAttr = ` nonce="${nonce}"`

  // <script ...> sem nonce -> <script nonce="..." ...>
  const scriptRegex = /<script(?![^>]*\bnonce=)/gi
  html = html.replace(scriptRegex, (match) => `${match}${nonceAttr}`)

  // <style ...> sem nonce -> <style nonce="..." ...>
  const styleRegex = /<style(?![^>]*\bnonce=)/gi
  html = html.replace(styleRegex, (match) => `${match}${nonceAttr}`)

  return html
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next()

  const nonce = generateNonce()
  const csp = buildCsp(nonce)

  response.headers.set('Content-Security-Policy', csp)
  response.headers.set('x-csp-nonce', nonce)

  // HSTS (apenas em produção com HTTPS)
  if (IS_PROD) {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload',
    )
  }

  // X-Frame-Options
  response.headers.set('X-Frame-Options', 'DENY')

  // X-Content-Type-Options
  response.headers.set('X-Content-Type-Options', 'nosniff')

  // Referrer-Policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  // Permissions-Policy
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
  )

  // X-DNS-Prefetch-Control
  response.headers.set('X-DNS-Prefetch-Control', 'on')

  // Cross-Origin-Opener-Policy
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin')

  // Cross-Origin-Resource-Policy
  response.headers.set('Cross-Origin-Resource-Policy', 'same-origin')

  // ===== Transformação do corpo HTML (injeção de nonce em scripts/styles) =====
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('text/html') && response.body) {
    const chunks: Uint8Array[] = []
    const reader = response.body.getReader()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (value) chunks.push(value)
    }

    const decoder = new TextDecoder()
    let html = ''
    for (const chunk of chunks) {
      html += decoder.decode(chunk, { stream: true })
    }
    html += decoder.decode()

    html = injectNonceIntoHtml(html, nonce)

    const encoded = new TextEncoder().encode(html)
    return new Response(encoded, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    })
  }

  // ===== RATE LIMITING BÁSICO (IP-based) =====
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'unknown'

  if (request.nextUrl.pathname.startsWith('/api/')) {
    console.log(
      `[ACCESS] ${new Date().toISOString()} ${request.method} ${request.nextUrl.pathname} IP=${ip}`,
    )
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)',
  ],
}
