/**
 * Rate limiter com Redis (Upstash) para produção e fallback em memória para dev local.
 *
 * Em produção (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN definidos),
 * usa @upstash/ratelimit sobre @upstash/redis (REST API, funciona no Vercel/Edge).
 * Sem as variáveis, cai automaticamente para store em Map (memória) — ideal para
 * desenvolvimento local sem infraestrutura Redis.
 *
 * Interface mantida: rateLimit(identifier, config) retorna Promise<RateLimitResult>
 *   { allowed, remaining, resetAt, total }
 */

import { Ratelimit, type Duration } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

interface RateLimitEntry {
  count: number
  resetAt: number
}

// ==================== FALLBACK MEMÓRIA (dev local) ====================
const memoryStore = new Map<string, RateLimitEntry>()

// Limpeza periódica de entradas expiradas
setInterval(() => {
  const agora = Date.now()
  for (const [key, entry] of memoryStore.entries()) {
    if (entry.resetAt < agora) {
      memoryStore.delete(key)
    }
  }
}, 60_000)

export interface RateLimitConfig {
  maxRequests: number
  windowMs: number // janela em milissegundos
  keyPrefix?: string
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: number // epoch em milissegundos
  total: number
}

let redisClient: Redis | null = null
const redisLimiters = new Map<string, Ratelimit>()

function getRedisClient(): Redis | null {
  if (redisClient !== undefined && redisClient !== null) return redisClient
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) {
    // Sinaliza desabilitado para não tentar reconectar a cada chamada
    redisClient = null
    return null
  }
  redisClient = new Redis({ url, token })
  return redisClient
}

function windowSeconds(config: RateLimitConfig): Duration {
  const s = Math.max(1, Math.floor(config.windowMs / 1000))
  return `${s} s` as Duration
}

function limiterCacheKey(config: RateLimitConfig): string {
  return `${config.maxRequests}:${config.windowMs}`
}

function getRedisLimiter(config: RateLimitConfig): Ratelimit | null {
  const redis = getRedisClient()
  if (!redis) return null
  const key = limiterCacheKey(config)
  let limiter = redisLimiters.get(key)
  if (!limiter) {
    limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(config.maxRequests, windowSeconds(config)),
    })
    redisLimiters.set(key, limiter)
  }
  return limiter
}

/**
 * Extrai o IP do cliente a partir dos headers da requisição.
 * Útil para identificar o chamador quando não há usuário autenticado.
 */
export function obterIP(headers: { get: (name: string) => string | null }): string {
  const xff = headers.get('x-forwarded-for')
  if (xff) {
    return xff.split(',')[0]?.trim() ?? 'unknown'
  }
  return (headers.get('x-real-ip')?.trim() ?? 'unknown')
}

/**
 * Verifica e incrementa o contador de rate limit para uma chave.
 * @param identifier Identificador único (ex: IP, user ID, email)
 * @param config Configuração do rate limit
 */
export async function rateLimit(
  identifier: string,
  config: RateLimitConfig,
): Promise<RateLimitResult> {
  const key = `${config.keyPrefix ?? 'rl'}:${identifier}`
  const agora = Date.now()

  // --- Tenta Redis (Upstash) ---
  const limiter = getRedisLimiter(config)
  if (limiter) {
    try {
      const res = await limiter.limit(key)
      // res: { success, limit, remaining, reset, retryAfter? }
      // reset é epoch em milissegundos
      return {
        allowed: res.success ?? false,
        remaining: Math.max(0, res.remaining ?? 0),
        resetAt: res.reset ?? agora + config.windowMs,
        total: res.limit ?? config.maxRequests,
      }
    } catch (err) {
      // Falha no Redis: cai para memória para não quebrar o app
      console.error('[rate-limiter] Redis indisponível, usando memória:', err)
    }
  }

  // --- Fallback memória ---
  let entry = memoryStore.get(key)
  if (!entry || entry.resetAt < agora) {
    entry = { count: 0, resetAt: agora + config.windowMs }
    memoryStore.set(key, entry)
  }

  entry.count++
  const remaining = Math.max(0, config.maxRequests - entry.count)

  return {
    allowed: entry.count <= config.maxRequests,
    remaining,
    resetAt: entry.resetAt,
    total: config.maxRequests,
  }
}

/**
 * Middleware helper para Next.js App Router.
 * Retorna headers de rate limit para incluir na resposta.
 */
export function createRateLimitHeaders(result: RateLimitResult): HeadersInit {
  return {
    'X-RateLimit-Limit': String(result.total),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000)),
  }
}

/**
 * Configurações padrão para diferentes endpoints.
 */
export const RATE_LIMITS = {
  // Cadastro de ideia: 5 por hora por IP
  cadastrarIdeia: { maxRequests: 5, windowMs: 60 * 60 * 1000, keyPrefix: 'ideia' },
  // Listagem de editais: 60 por minuto por IP
  listarEditais: { maxRequests: 60, windowMs: 60 * 1000, keyPrefix: 'editais' },
  // Detalhe de edital: 120 por minuto por IP
  detalheEdital: { maxRequests: 120, windowMs: 60 * 1000, keyPrefix: 'edital' },
  // Login admin: 10 por hora por IP
  adminLogin: { maxRequests: 10, windowMs: 60 * 60 * 1000, keyPrefix: 'admin-login' },
  // Solicitação de exclusão LGPD: 3 por hora por email
  lgpdExclusao: { maxRequests: 3, windowMs: 60 * 60 * 1000, keyPrefix: 'lgpd-del' },
} as const
