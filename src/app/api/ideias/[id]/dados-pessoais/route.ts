import { NextResponse } from 'next/server'
import { comAuthAdmin } from '@/lib/admin-auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * DELETE /api/ideias/[id]/dados-pessoais — direito ao esquecimento (LGPD 8.3).
 *
 * Remove os dados pessoais da ideia da tabela `DadosPessoais`. A ideia
 * permanece no banco anonimizada (título, descrição, área etc. sem vínculo
 * pessoal), já que a tabela `Ideia` não armazena nome, e-mail, telefone ou CPF.
 *
 * Protegido por autenticação de admin.
 */
export const DELETE = comAuthAdmin(
  async (
    req: Request,
    context?: { params: Promise<Record<string, string>> },
  ): Promise<Response> => {
    const paramsResolved = await (context?.params ?? Promise.resolve({ id: '' }))
    const idRaw = paramsResolved.id
    if (!idRaw) {
      return NextResponse.json({ error: 'ID de ideia inválido' }, { status: 400 })
    }
    const ideiaId = Number(idRaw)

    if (!Number.isFinite(ideiaId)) {
      return NextResponse.json({ error: 'ID de ideia inválido' }, { status: 400 })
    }

    // Verifica se existem dados pessoais para esta ideia
    const dadosPessoais = await prisma.dadosPessoais.findUnique({
      where: { ideiaId },
      select: { id: true, nome: true, email: true, ideiaId: true },
    })

    if (!dadosPessoais) {
      return NextResponse.json(
        { error: 'Não há dados pessoais cadastrados para esta ideia' },
        { status: 404 },
      )
    }

    // Log de auditoria (JURIZ 8.3: quem excluiu, quando, por quê)
    // eslint-disable-next-line no-console
    console.log(
      `[LGPD] ${new Date().toISOString()} Admin apagou dados pessoais da ideia id=${ideiaId} ` +
        `(dadosPessoais id=${dadosPessoais.id}, nome=${dadosPessoais.nome}, email=${dadosPessoais.email})`,
    )

    await prisma.dadosPessoais.delete({ where: { ideiaId } })

    return NextResponse.json({
      ok: true,
      mensagem:
        'Dados pessoais apagados com sucesso. A ideia permanece anonimizada na plataforma (título, descrição, área e estágio sem vínculo pessoal).',
    })
  },
)
