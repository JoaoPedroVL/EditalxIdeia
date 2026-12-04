import '@testing-library/jest-dom/vitest'

// Valores exclusivamente locais para evitar que testes dependam do .env real.
process.env.NEXTAUTH_SECRET = 'segredo-local-de-testes-com-32-caracteres'
process.env.APP_URL = 'http://localhost:3000'
delete process.env.UPSTASH_REDIS_REST_URL
delete process.env.UPSTASH_REDIS_REST_TOKEN
delete process.env.NVIDIA_API_KEY
delete process.env.RESEND_API_KEY
delete process.env.RESEND_FROM
