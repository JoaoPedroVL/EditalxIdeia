export const e2eBaseUrl = 'http://127.0.0.1:3000'

export const e2eDatabaseUrl =
  process.env.E2E_DATABASE_URL ??
  'postgresql://postgres:postgres@localhost:5432/editaisxideia_e2e?schema=public'

export const e2eAdmin = {
  email: process.env.E2E_ADMIN_EMAIL ?? 'admin.e2e@exemplo.com',
  password: process.env.E2E_ADMIN_PASSWORD ?? 'Senha-E2E-forte-123!',
}

export const e2eSecret =
  process.env.E2E_NEXTAUTH_SECRET ?? 'segredo-e2e-local-com-mais-de-32-caracteres'

export const e2eServerEnv: Record<string, string> = {
  APP_URL: e2eBaseUrl,
  NEXT_PUBLIC_API_URL: e2eBaseUrl,
  NEXTAUTH_SECRET: e2eSecret,
  ADMIN_EMAIL: e2eAdmin.email,
  ADMIN_PASSWORD: e2eAdmin.password,
  NVIDIA_API_KEY: '',
  RESEND_API_KEY: '',
  RESEND_FROM: '',
  UPSTASH_REDIS_REST_URL: '',
  UPSTASH_REDIS_REST_TOKEN: '',
  CSP_STRICT: 'false',
}

export function validarBancoE2E(): void {
  const url = new URL(e2eDatabaseUrl)
  if (!/(e2e|test)/i.test(url.pathname)) {
    throw new Error(
      `Recusando limpar banco sem "e2e" ou "test" no nome: ${url.pathname}. ` +
        'Configure E2E_DATABASE_URL para um banco descartável.',
    )
  }
}
