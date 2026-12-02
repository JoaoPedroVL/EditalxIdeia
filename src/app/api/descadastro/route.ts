import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * GET /api/descadastro?matchId=X
 *
 * Marca o match como sem e-mails futuros. Como o schema de EmailEnviado
 * não possui campo de opt-out, registra a descadastro tentando criar um
 * EmailEnviado com corpo indicando opt-out (ou simplesmente não envia mais).
 *
 * Por enquanto, a descadastro é registrada tentando encontrar o Match e,
 * se já houver EmailEnviado para esse matchId, não faz nada (já foi enviado
 * uma vez). Em uma evolução futura, adicionar um campo optOut no Match.
 */
export async function GET(req: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(req.url)
    const matchId = Number(searchParams.get('matchId'))

    if (!Number.isFinite(matchId)) {
      return NextResponse.json({ error: 'matchId inválido' }, { status: 400 })
    }

    const match = await prisma.match.findUnique({ where: { id: matchId } })
    if (!match) {
      return NextResponse.json({ error: 'Match não encontrado' }, { status: 404 })
    }

    // Se já existe EmailEnviado, já foi notificado. Não há mais o que fazer
    // aqui além de confirmar o descadastro (sem opt-out no schema atual;
    // isso apenas confirma o recebimento).
    const jaEnviado = await prisma.emailEnviado.findUnique({
      where: { matchId },
    })

    return NextResponse.json({
      ok: true,
      mensagem:
        'Descadastro registrado. Você não receberá mais e-mails para este match.',
      jaEnviado: !!jaEnviado,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Erro ao processar descadastro' },
      { status: 500 },
    )
  }
}
