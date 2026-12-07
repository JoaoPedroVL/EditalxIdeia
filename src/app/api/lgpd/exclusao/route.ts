import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { rateLimit, RATE_LIMITS, createRateLimitHeaders } from '@/lib/rate-limiter'
import { validarCpf } from '@/lib/cpf-utils'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * POST /api/lgpd/exclusao — Solicitação de exclusão de dados pessoais pelo titular (LGPD Art. 18, VI).
 *
 * O titular informa email (e opcionalmente CPF) para confirmar identidade.
 * Gera um token de confirmação enviado por e-mail (ou logado no console em dev).
 * A exclusão real ocorre via GET /api/lgpd/exclusao/confirmar?token=...
 *
 * Rate limited: 3 requisições por hora por email.
 */
export async function POST(req: Request): Promise<Response> {
  try {
    const body = await req.json()
    const { email, cpf } = body as { email?: string; cpf?: string }

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'E-mail é obrigatório e deve ser válido' },
        { status: 400 },
      )
    }

    // Rate limit por email
    const rl = await rateLimit(email.toLowerCase(), RATE_LIMITS.lgpdExclusao)
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: 'Muitas tentativas. Tente novamente mais tarde.',
          retryAfter: Math.ceil((rl.resetAt - Date.now()) / 1000),
        },
        { status: 429, headers: createRateLimitHeaders(rl) },
      )
    }

    // Valida CPF se informado
    if (cpf && !validarCpf(cpf)) {
      return NextResponse.json(
        { error: 'CPF inválido' },
        { status: 400 },
      )
    }

    // Busca a ideia pelo email (e CPF se informado) na tabela DadosPessoais
    const where: Record<string, unknown> = { email: email.toLowerCase() }
    if (cpf) {
      where.cpf = cpf.replace(/\D/g, '')
    }

    const dadosPessoais = await prisma.dadosPessoais.findFirst({
      where,
      select: { id: true, ideiaId: true, nome: true, email: true, cpf: true },
    })

    if (!dadosPessoais) {
      // Não revelamos se existe ou não (privacidade)
      // Mas logamos para auditoria
      console.log(
        `[LGPD] ${new Date().toISOString()} Solicitação de exclusão para email não encontrado: ${email}`,
      )
      return NextResponse.json({
        ok: true,
        mensagem:
          'Se os dados existirem em nossa base, você receberá um e-mail com instruções para confirmar a exclusão.',
      })
    }

    // Gera token de confirmação (JWT simples com expiração 24h)
    const { SignJWT } = await import('jose')
    const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET!)
    const token = await new SignJWT({
      tipo: 'lgpd-exclusao',
      dadosPessoaisId: dadosPessoais.id,
      ideiaId: dadosPessoais.ideiaId,
      email: dadosPessoais.email,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('24h')
      .sign(secret)

    // Em produção: enviar e-mail com link de confirmação
    // Em dev: logar no console
    const appUrl = process.env.APP_URL ?? 'http://localhost:3000'
    const linkConfirmacao = `${appUrl}/api/lgpd/exclusao/confirmar?token=${token}`

    console.log(
      `[LGPD] ${new Date().toISOString()} Token de exclusão gerado para ideia ${dadosPessoais.ideiaId}: ${linkConfirmacao}`,
    )

    // TODO: Enviar e-mail real via Resend
    // await enviarEmailExclusaoLGPD({ paraEmail: email, linkConfirmacao, nome: dadosPessoais.nome })

    return NextResponse.json(
      {
        ok: true,
        mensagem:
          'Se os dados existirem em nossa base, você receberá um e-mail com instruções para confirmar a exclusão.',
        // Em dev, retornamos o link para facilitar teste
        ...(process.env.NODE_ENV === 'development' && { _devLink: linkConfirmacao }),
      },
      { headers: createRateLimitHeaders(rl) },
    )
  } catch (err: any) {
    console.error('Erro na solicitação de exclusão LGPD:', err)
    return NextResponse.json(
      { error: 'Erro interno ao processar solicitação' },
      { status: 500 },
    )
  }
}