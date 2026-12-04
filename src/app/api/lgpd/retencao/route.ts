import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * POST /api/lgpd/retencao — Job de limpeza automática (LGPD Art. 15, 16).
 *
 * Remove dados pessoais de ideias não convertidas após 12 meses (retenção padrão).
 * Ideias com status comercial "fechado" mantêm dados por 5 anos (obrigação legal).
 *
 * Protegido por CRON_SECRET (para ser chamado por scheduler/cron job).
 */
export async function POST(req: Request): Promise<Response> {
  try {
    // Verifica autorização via CRON_SECRET
    const authHeader = req.headers.get('authorization')
    const cronSecret = authHeader?.replace('Bearer ', '') ??
      new URL(req.url).searchParams.get('secret')

    if (!cronSecret || cronSecret !== process.env.CRON_SECRET) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const agora = new Date()
    const dozeMesesAtras = new Date(agora.getTime() - 12 * 30 * 24 * 60 * 60 * 1000)
    const cincoAnosAtras = new Date(agora.getTime() - 5 * 365 * 24 * 60 * 60 * 1000)

    // Busca ideias elegíveis para limpeza:
    // - statusComercial !== 'fechado' E criadas há mais de 12 meses
    // - OU statusComercial === 'fechado' E criadas há mais de 5 anos
    const ideiasParaLimpar = await prisma.ideia.findMany({
      where: {
        OR: [
          {
            statusComercial: { not: 'fechado' },
            criadaEm: { lt: dozeMesesAtras },
          },
          {
            statusComercial: 'fechado',
            criadaEm: { lt: cincoAnosAtras },
          },
        ],
        dadosPessoais: { isNot: null }, // Só as que ainda têm dados pessoais
      },
      select: { id: true, statusComercial: true, criadaEm: true, dadosPessoais: { select: { id: true, email: true } } },
    })

    let removidos = 0
    const erros: string[] = []

    for (const ideia of ideiasParaLimpar) {
      try {
        if (ideia.dadosPessoais) {
          await prisma.dadosPessoais.delete({ where: { ideiaId: ideia.id } })
          removidos++

          console.log(
            `[LGPD RETENÇÃO] ${new Date().toISOString()} Dados pessoais removidos por retenção: ideiaId=${ideia.id}, status=${ideia.statusComercial}, criadaEm=${ideia.criadaEm.toISOString()}, email=${ideia.dadosPessoais.email}`,
          )
        }
      } catch (err: any) {
        erros.push(`ideia ${ideia.id}: ${err.message}`)
      }
    }

    return NextResponse.json({
      ok: true,
      processadas: ideiasParaLimpar.length,
      removidos,
      erros: erros.length ? erros : undefined,
      criterios: {
        naoFechadas: '12 meses',
        fechadas: '5 anos',
      },
    })
  } catch (err: any) {
    console.error('Erro no job de retenção LGPD:', err)
    return NextResponse.json(
      { error: 'Erro interno no job de retenção' },
      { status: 500 },
    )
  }
}