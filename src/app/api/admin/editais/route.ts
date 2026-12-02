import { NextResponse } from 'next/server'
import { comAuthAdmin } from '@/lib/admin-auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * GET /api/admin/editais — lista todos os editais (protegida por login admin).
 */
export const GET = comAuthAdmin(async (req: Request): Promise<Response> => {
  try {
    const { searchParams } = new URL(req.url)
    const orgao = searchParams.get('orgao')
    const q = searchParams.get('q')
    const statusParam = searchParams.get('status')

    const statuses = statusParam
      ? statusParam.split(',').map((s) => s.trim()).filter(Boolean)
      : []

    const where: Record<string, unknown> = {}
    if (statuses.length) where.status = { in: statuses }
    if (orgao) where.orgao = { contains: orgao }
    if (q) {
      where.OR = [
        { titulo: { contains: q } },
        { objeto: { contains: q } },
        { resumo: { contains: q } },
      ]
    }

    const editais = await prisma.edital.findMany({
      where,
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
})
