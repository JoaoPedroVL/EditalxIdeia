import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  rateLimit,
  RATE_LIMITS,
  createRateLimitHeaders,
  obterIP,
} from '@/lib/rate-limiter'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * Campos retornados na listagem de editais (contrato da Entrega 2).
 * 'requisitos' é armazenado como JSON serializado e desserializado abaixo.
 */
const CAMPOS_LISTAGEM = {
  id: true,
  orgao: true,
  titulo: true,
  link: true,
  prazoTexto: true,
  prazoFim: true,
  status: true,
  valorTexto: true,
  objeto: true,
  publicoAlvo: true,
  resumo: true,
  requisitos: true,
  tipoEdital: true,
  coletadoEm: true,
} as const

export async function GET(req: Request): Promise<Response> {
  try {
    // Rate limit: 60 requisições por minuto por IP
    const ip = obterIP(req.headers)
    const rl = await rateLimit(ip, RATE_LIMITS.listarEditais)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Muitas tentativas. Tente novamente mais tarde.' },
        { status: 429, headers: createRateLimitHeaders(rl) },
      )
    }

    const { searchParams } = new URL(req.url)
    const orgao = searchParams.get('orgao')
    const q = searchParams.get('q')
    const statusParam = searchParams.get('status')

    // Por padrão retorna ABERTO e SEM_PRAZO (oculta ENCERRADOS).
    // Se 'status' for informado, filtra pelo(s) valor(es) solicitado(s).
    const statuses = statusParam
      ? statusParam.split(',').map((s) => s.trim()).filter(Boolean)
      : ['ABERTO', 'SEM_PRAZO']

    const where: Record<string, unknown> = {}

    if (statuses.length) {
      where.status = { in: statuses }
    }

    if (orgao) {
      where.orgao = { contains: orgao }
    }

    if (q) {
      where.OR = [
        { titulo: { contains: q } },
        { objeto: { contains: q } },
        { resumo: { contains: q } },
      ]
    }

    const editais = await prisma.edital.findMany({
      where,
      select: CAMPOS_LISTAGEM,
      orderBy: [{ coletadoEm: 'desc' }, { titulo: 'asc' }],
    })

    const resultado = editais.map((e) => ({
      ...e,
      requisitos: e.requisitos ?? [],
    }))

    return NextResponse.json(resultado, {
      headers: createRateLimitHeaders(rl),
    })
  } catch (err: any) {
    return NextResponse.json({ error: 'Erro ao listar editais' }, { status: 500 })
  }
}
