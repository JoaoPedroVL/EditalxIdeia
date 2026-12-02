import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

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
      requisitos: e.requisitos ? JSON.parse(e.requisitos) : [],
    }))

    return NextResponse.json(resultado)
  } catch (err: any) {
    return NextResponse.json({ error: 'Erro ao listar editais' }, { status: 500 })
  }
}
