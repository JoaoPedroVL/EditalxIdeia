import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const upstash = vi.hoisted(() => ({
  limit: vi.fn(),
  slidingWindow: vi.fn((maxRequests: number, window: string) => ({ maxRequests, window })),
  redisConstructor: vi.fn(),
  limiterConstructor: vi.fn(),
}))

vi.mock('@upstash/redis', () => ({
  Redis: class {
    constructor(config: unknown) {
      upstash.redisConstructor(config)
    }
  },
}))

vi.mock('@upstash/ratelimit', () => ({
  Ratelimit: class {
    static slidingWindow = upstash.slidingWindow
    limit = upstash.limit

    constructor(config: unknown) {
      upstash.limiterConstructor(config)
    }
  },
}))

async function carregarModulo() {
  vi.resetModules()
  return await import('@/lib/rate-limiter')
}

beforeEach(() => {
  delete process.env.UPSTASH_REDIS_REST_URL
  delete process.env.UPSTASH_REDIS_REST_TOKEN
  upstash.limit.mockReset()
  upstash.slidingWindow.mockClear()
  upstash.redisConstructor.mockClear()
  upstash.limiterConstructor.mockClear()
})

afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
  delete process.env.UPSTASH_REDIS_REST_URL
  delete process.env.UPSTASH_REDIS_REST_TOKEN
})

describe('rateLimit — fallback em memória', () => {
  it('permite requisições dentro do limite e calculo remaining/resetAt', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(1_000_000)
    const { rateLimit } = await carregarModulo()
    const config = { maxRequests: 2, windowMs: 10_000, keyPrefix: 'memoria-sucesso' }

    await expect(rateLimit('usuario', config)).resolves.toEqual({
      allowed: true,
      remaining: 1,
      resetAt: 1_010_000,
      total: 2,
    })
    await expect(rateLimit('usuario', config)).resolves.toEqual({
      allowed: true,
      remaining: 0,
      resetAt: 1_010_000,
      total: 2,
    })
  })

  it('bloqueia o excedente sem permitir remaining negativo', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(2_000_000)
    const { rateLimit } = await carregarModulo()
    const config = { maxRequests: 1, windowMs: 10_000, keyPrefix: 'memoria-bloqueio' }

    expect((await rateLimit('ip', config)).allowed).toBe(true)
    const excedente = await rateLimit('ip', config)
    expect(excedente).toEqual({
      allowed: false,
      remaining: 0,
      resetAt: 2_010_000,
      total: 1,
    })
  })

  it('isola identificadores e prefixos', async () => {
    const { rateLimit } = await carregarModulo()
    const config = { maxRequests: 1, windowMs: 60_000, keyPrefix: 'memoria-isolamento' }

    expect((await rateLimit('a', config)).allowed).toBe(true)
    expect((await rateLimit('a', config)).allowed).toBe(false)
    expect((await rateLimit('b', config)).allowed).toBe(true)
    expect((await rateLimit('a', { ...config, keyPrefix: 'outro-prefixo' })).allowed).toBe(true)
  })

  it('abre uma nova janela após windowMs', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(3_000_000)
    const { rateLimit } = await carregarModulo()
    const config = { maxRequests: 1, windowMs: 5_000, keyPrefix: 'memoria-janela' }

    expect((await rateLimit('ip', config)).allowed).toBe(true)
    vi.advanceTimersByTime(5_000)
    // A implementação de memória usa janela fixa e só renova após resetAt.
    expect((await rateLimit('ip', config)).allowed).toBe(false)
    vi.advanceTimersByTime(1)
    await expect(rateLimit('ip', config)).resolves.toMatchObject({
      allowed: true,
      remaining: 0,
      resetAt: 3_010_001,
    })
  })

  it('não tenta criar cliente Redis sem as duas variáveis', async () => {
    process.env.UPSTASH_REDIS_REST_URL = 'https://redis.teste'
    const { rateLimit } = await carregarModulo()
    await rateLimit('ip', { maxRequests: 1, windowMs: 1000 })
    expect(upstash.redisConstructor).not.toHaveBeenCalled()
  })
})

describe('rateLimit — Redis/Upstash', () => {
  beforeEach(() => {
    process.env.UPSTASH_REDIS_REST_URL = 'https://redis.teste'
    process.env.UPSTASH_REDIS_REST_TOKEN = 'token-teste'
  })

  it('usa janela deslizante e normaliza a resposta do Redis', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(4_000_000)
    upstash.limit.mockResolvedValue({
      success: true,
      limit: 3,
      remaining: 2,
      reset: 4_061_000,
    })
    const { rateLimit } = await carregarModulo()
    const config = { maxRequests: 3, windowMs: 61_000, keyPrefix: 'redis' }

    await expect(rateLimit('usuario', config)).resolves.toEqual({
      allowed: true,
      remaining: 2,
      resetAt: 4_061_000,
      total: 3,
    })
    expect(upstash.redisConstructor).toHaveBeenCalledWith({
      url: 'https://redis.teste',
      token: 'token-teste',
    })
    expect(upstash.slidingWindow).toHaveBeenCalledWith(3, '61 s')
    expect(upstash.limit).toHaveBeenCalledWith('redis:usuario')
  })

  it('reutiliza o limiter para a mesma configuração', async () => {
    upstash.limit.mockResolvedValue({ success: false, remaining: -2, reset: 123 })
    const { rateLimit } = await carregarModulo()
    const config = { maxRequests: 2, windowMs: 1000 }

    await rateLimit('a', config)
    const resultado = await rateLimit('b', config)
    expect(upstash.limiterConstructor).toHaveBeenCalledTimes(1)
    expect(resultado).toMatchObject({ allowed: false, remaining: 0, resetAt: 123, total: 2 })
  })

  it('cai para memória quando o Redis falha', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(5_000_000)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    upstash.limit.mockRejectedValue(new Error('Redis fora do ar'))
    const { rateLimit } = await carregarModulo()

    await expect(
      rateLimit('ip', { maxRequests: 1, windowMs: 1000, keyPrefix: 'redis-falha' }),
    ).resolves.toEqual({
      allowed: true,
      remaining: 0,
      resetAt: 5_001_000,
      total: 1,
    })
    expect(console.error).toHaveBeenCalled()
  })
})

describe('helpers de rate limit', () => {
  it('extrai o primeiro IP de x-forwarded-for', async () => {
    const { obterIP } = await carregarModulo()
    const headers = new Headers({ 'x-forwarded-for': ' 203.0.113.1 , 10.0.0.1' })
    expect(obterIP(headers)).toBe('203.0.113.1')
  })

  it('usa x-real-ip e depois unknown', async () => {
    const { obterIP } = await carregarModulo()
    expect(obterIP(new Headers({ 'x-real-ip': ' 198.51.100.2 ' }))).toBe('198.51.100.2')
    expect(obterIP(new Headers())).toBe('unknown')
  })

  it('cria headers com reset em segundos Unix arredondados para cima', async () => {
    const { createRateLimitHeaders } = await carregarModulo()
    expect(
      createRateLimitHeaders({ allowed: true, remaining: 4, resetAt: 1_500, total: 5 }),
    ).toEqual({
      'X-RateLimit-Limit': '5',
      'X-RateLimit-Remaining': '4',
      'X-RateLimit-Reset': '2',
    })
  })
})
