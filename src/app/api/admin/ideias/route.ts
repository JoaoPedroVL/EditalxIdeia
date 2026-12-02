import { NextResponse } from 'next/server'
import { comAuthAdmin } from '@/lib/admin-auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * GET /api/admin/ideias — lista ideias (protegida por login admin).
 *
 * Retorna apenas dados da ideia (sem dados pessoais, que estão em DadosPessoais).
 */
export const GET = comAuthAdmin(async (): Promise<Response> => {
  const ideias = await prisma.ideia.findMany({
    select: {
      id: true,
      tipoProponente: true,
      titulo: true,
      descricao: true,
      area: true,
      estagio: true,
      cidadeUf: true,
      consentimentoLgpd: true,
      statusComercial: true,
      criadaEm: true,
      dadosPessoais: {
        select: { id: true, nome: true, email: true, telefone: true, cpf: true, criadaEm: true },
      },
    },
    orderBy: { criadaEm: 'desc' },
  })
  return NextResponse.json(ideias)
})
