import { NextResponse } from 'next/server'
import { comAuthAdmin } from '@/lib/admin-auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * GET /api/admin/matches — lista matches (protegida por login admin).
 */
export const GET = comAuthAdmin(async (): Promise<Response> => {
  try {
    const matches = await prisma.match.findMany({
      select: {
        id: true,
        ideiaId: true,
        editalId: true,
        nota: true,
        classificacao: true,
        justificativa: true,
        pontosAConfirmar: true,
        ideia: {
          select: { id: true, titulo: true, tipoProponente: true, statusComercial: true },
        },
        edital: {
          select: { id: true, titulo: true, orgao: true, status: true },
        },
        emailEnviado: { select: { id: true, enviadoEm: true } },
      },
      orderBy: { id: 'desc' },
    })

    const resultado = matches.map((m) => ({
      ...m,
      pontosAConfirmar: m.pontosAConfirmar ? JSON.parse(m.pontosAConfirmar) : [],
    }))

    return NextResponse.json(resultado)
  } catch (err: any) {
    return NextResponse.json({ error: 'Erro ao listar matches' }, { status: 500 })
  }
})
