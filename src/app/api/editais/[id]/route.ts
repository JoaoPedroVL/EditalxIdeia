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

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  try {
    // Rate limit: 120 requisições por minuto por IP
    const ip = obterIP(req.headers)
    const rl = await rateLimit(ip, RATE_LIMITS.detalheEdital)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Muitas tentativas. Tente novamente mais tarde.' },
        { status: 429, headers: createRateLimitHeaders(rl) },
      )
    }

    const { id } = await params
    const editalId = Number(id)

    if (!Number.isFinite(editalId)) {
      return NextResponse.json({ error: 'Id de edital inválido' }, { status: 400 })
    }

    const edital = await prisma.edital.findUnique({
      where: { id: editalId },
    })

    if (!edital) {
      return NextResponse.json({ error: 'Edital não encontrado' }, { status: 404 })
    }

    return NextResponse.json(
      {
        ...edital,
        requisitos: edital.requisitos ?? [],
      },
      { headers: createRateLimitHeaders(rl) },
    )
  } catch (err: any) {
    return NextResponse.json({ error: 'Erro ao buscar edital' }, { status: 500 })
  }
}
