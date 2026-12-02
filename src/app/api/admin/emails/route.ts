import { NextResponse } from 'next/server'
import { comAuthAdmin } from '@/lib/admin-auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * GET /api/admin/emails — lista e-mails enviados (protegida por login admin).
 */
export const GET = comAuthAdmin(async (): Promise<Response> => {
  try {
    const emails = await prisma.emailEnviado.findMany({
      select: {
        id: true,
        matchId: true,
        assunto: true,
        corpo: true,
        enviadoEm: true,
        match: {
          select: {
            id: true,
            ideiaId: true,
            editalId: true,
            ideia: { select: { id: true, titulo: true } },
            edital: { select: { id: true, titulo: true, orgao: true } },
          },
        },
      },
      orderBy: { enviadoEm: 'desc' },
    })

    return NextResponse.json(emails)
  } catch (err: any) {
    return NextResponse.json({ error: 'Erro ao listar e-mails' }, { status: 500 })
  }
})
