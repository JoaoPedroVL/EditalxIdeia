import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jwtVerify } from 'jose'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * GET /api/lgpd/exclusao/confirmar?token=... — Confirma exclusão de dados pessoais (LGPD Art. 18, VI).
 *
 * Valida o token JWT gerado no POST /api/lgpd/exclusao e remove os dados pessoais.
 * A ideia permanece anonimizada no banco.
 */
export async function GET(req: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(req.url)
    const token = searchParams.get('token')

    if (!token) {
      return new NextResponse(
        `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Token inválido</title><style>body{font-family:sans-serif;max-width:600px;margin:2rem auto;padding:1rem;text-align:center}code{background:#f4f4f4;padding:0.2rem 0.4rem;border-radius:4px}</style></head><body><h1>Token inválido</h1><p>Token de confirmação não fornecido.</p></body></html>`,
        { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
      )
    }

    // Verifica o JWT
    const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET!)
    let payload: { tipo: string; dadosPessoaisId: number; ideiaId: number; email: string }

    try {
      const { payload: verified } = await jwtVerify(token, secret)
      payload = verified as typeof payload
    } catch {
      return new NextResponse(
        `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Token inválido ou expirado</title><style>body{font-family:sans-serif;max-width:600px;margin:2rem auto;padding:1rem;text-align:center}</style></head><body><h1>Token inválido ou expirado</h1><p>O link de confirmação é inválido ou expirou (válido por 24h). <a href="/api/lgpd/exclusao">Solicite novo link</a>.</p></body></html>`,
        { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
      )
    }

    if (payload.tipo !== 'lgpd-exclusao') {
      return new NextResponse(
        `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Token inválido</title><style>body{font-family:sans-serif;max-width:600px;margin:2rem auto;padding:1rem;text-align:center}</style></head><body><h1>Token inválido</h1><p>Tipo de token incorreto.</p></body></html>`,
        { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
      )
    }

    // Verifica se os dados pessoais ainda existem
    const dadosPessoais = await prisma.dadosPessoais.findUnique({
      where: { id: payload.dadosPessoaisId },
      select: { id: true, ideiaId: true, nome: true, email: true },
    })

    if (!dadosPessoais) {
      return new NextResponse(
        `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Dados já removidos</title><style>body{font-family:sans-serif;max-width:600px;margin:2rem auto;padding:1rem;text-align:center}</style></head><body><h1>Dados já removidos</h1><p>Os dados pessoais já foram excluídos anteriormente.</p></body></html>`,
        { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
      )
    }

    // Log de auditoria (LGPD Art. 8.3)
    console.log(
      `[LGPD] ${new Date().toISOString()} Titular confirmou exclusão: ideiaId=${dadosPessoais.ideiaId}, dadosPessoaisId=${dadosPessoais.id}, email=${dadosPessoais.email}`,
    )

    // Exclui os dados pessoais (a ideia permanece anonimizada)
    await prisma.dadosPessoais.delete({ where: { id: payload.dadosPessoaisId } })

    return new NextResponse(
      `<!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="utf-8">
        <title>Dados excluídos com sucesso</title>
        <style>
          body{font-family:sans-serif;max-width:600px;margin:2rem auto;padding:1rem;text-align:center;background:#0A0F14;color:#EADCC8}
          .card{background:#0F3D3E;padding:2rem;border-radius:12px;border:1px solid rgba(127,138,155,0.15)}
          h1{color:#EADCC8;font-family:Georgia,serif}
          .success{color:#10b981}
          a{color:#2E6F73}
        </style>
      </head>
      <body>
        <div class="card">
          <h1>✓ Dados pessoais excluídos</h1>
          <p class="success">Seus dados pessoais (nome, e-mail, telefone, CPF) foram removidos permanentemente.</p>
          <p>A sua ideia permanece na plataforma de forma anonimizada (título, descrição, área, estágio, cidade/UF), sem vínculo com seus dados pessoais.</p>
          <p><a href="/">Voltar ao início</a></p>
        </div>
      </body>
      </html>`,
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    )
  } catch (err: any) {
    console.error('Erro na confirmação de exclusão LGPD:', err)
    return new NextResponse(
      `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Erro interno</title><style>body{font-family:sans-serif;max-width:600px;margin:2rem auto;padding:1rem;text-align:center}</style></head><body><h1>Erro interno</h1><p>Ocorreu um erro ao processar a confirmação. Tente novamente.</p></body></html>`,
      { status: 500, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    )
  }
}