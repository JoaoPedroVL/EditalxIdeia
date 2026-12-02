import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  try {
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

    return NextResponse.json({
      ...edital,
      requisitos: edital.requisitos ? JSON.parse(edital.requisitos) : [],
    })
  } catch (err: any) {
    return NextResponse.json({ error: 'Erro ao buscar edital' }, { status: 500 })
  }
}
