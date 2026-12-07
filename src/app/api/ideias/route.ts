import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { executarMatchingParaIdeia } from '@/lib/nvidia-matching'
import { enviarEmailMatch } from '@/lib/resend-email'
import {
  rateLimit,
  RATE_LIMITS,
  createRateLimitHeaders,
  obterIP,
} from '@/lib/rate-limiter'

/**
 * Esquema de validação da criação de ideia (contrato da Entrega 2, ajustado Entrega 4).
 *
 * Dados pessoais (nome, email, telefone, cpf opcional) são salvos na tabela
 * `DadosPessoais` (LGPD 8.1); a tabela `Ideia` guarda apenas dados do projeto.
 */
const ideiaSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('E-mail inválido'),
  telefone: z.string().min(1, 'Telefone é obrigatório'),
  cpf: z.string().optional(), // opcional: coletado apenas se estritamente necessário (LGPD 8.6)
  tipoProponente: z.enum([
    'pessoa-fisica',
    'startup',
    'empresa',
    'ict-universidade',
  ]),
  titulo: z.string().min(1, 'Título é obrigatório'),
  descricao: z
    .string()
    .min(200, 'Descrição deve ter no mínimo 200 caracteres'),
  area: z.string().min(1, 'Área é obrigatória'),
  estagio: z.string().min(1, 'Estágio é obrigatório'),
  cidadeUf: z.string().min(1, 'Cidade/UF é obrigatória'),
  consentimentoLgpd: z.boolean().refine(
    (v) => v === true,
    'Consentimento LGPD é obrigatório',
  ),
})

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(req: Request): Promise<Response> {
  try {
    // Rate limit: 5 requisições por hora por IP
    const ip = obterIP(req.headers)
    const rl = await rateLimit(ip, RATE_LIMITS.cadastrarIdeia)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Muitas tentativas. Tente novamente mais tarde.' },
        { status: 429, headers: createRateLimitHeaders(rl) },
      )
    }

    const body = await req.json()

    const parse = ideiaSchema.safeParse(body)
    if (!parse.success) {
      return NextResponse.json(
        {
          error: 'Dados inválidos',
          detalhes: parse.error.flatten().fieldErrors,
        },
        { status: 400 },
      )
    }

    const { nome, email, telefone, cpf, ...dadosIdeia } = parse.data

    // --- Cria a ideia (sem dados pessoais) e seus dados pessoais vinculados (1:1) ---
    const ideia = await prisma.ideia.create({
      data: {
        tipoProponente: dadosIdeia.tipoProponente,
        titulo: dadosIdeia.titulo,
        descricao: dadosIdeia.descricao,
        area: dadosIdeia.area,
        estagio: dadosIdeia.estagio,
        cidadeUf: dadosIdeia.cidadeUf,
        consentimentoLgpd: dadosIdeia.consentimentoLgpd,
        statusComercial: 'novo',
        dadosPessoais: {
          create: {
            nome,
            email,
            telefone,
            cpf: cpf ?? null,
          },
        },
      },
      include: {
        dadosPessoais: {
          select: { nome: true, email: true, telefone: true },
        },
      },
    })

    // --- Entrega 3: Matching com NVIDIA NIM + e-mail (Resend) ---
    const matchesResultado = await executarMatchingParaIdeia(ideia.id, {
      tipoProponente: ideia.tipoProponente,
      titulo: ideia.titulo,
      descricao: ideia.descricao,
      area: ideia.area,
      estagio: ideia.estagio,
      cidadeUf: ideia.cidadeUf,
    })

    const appUrl = process.env.APP_URL ?? 'http://localhost:3000'
    const dadosPessoais = ideia.dadosPessoais

    const matchesComEmail = await Promise.all(
      matchesResultado.map(async (m) => {
        let emailEnviado = false

        // E-mail só para ALTA e MEDIA
        if (m.classificacao === 'ALTA' || m.classificacao === 'MEDIA') {
          // Recupera o match salvo no banco para obter seu id (PK)
          const matchSalvo = await prisma.match.findUnique({
            where: {
              ideiaId_editalId: { ideiaId: ideia.id, editalId: m.editalId },
            },
            select: { id: true },
          })

          if (matchSalvo) {
            // Dedup: nunca envia dois e-mails para o mesmo par ideia+edital
            const jaEnviado = await prisma.emailEnviado.findUnique({
              where: { matchId: matchSalvo.id },
            })

            if (!jaEnviado) {
              // Busca dados do edital para o e-mail
              const edital = await prisma.edital.findUnique({
                where: { id: m.editalId },
                select: { id: true, titulo: true, orgao: true },
              })

              if (edital && dadosPessoais) {
                const resultadoEnvio = await enviarEmailMatch({
                  paraEmail: dadosPessoais.email,
                  paraNome: dadosPessoais.nome,
                  editalTitulo: edital.titulo,
                  editalOrgao: edital.orgao,
                  nota: m.nota,
                  classificacao: m.classificacao,
                  justificativa: m.justificativa,
                  matchId: matchSalvo.id,
                  appUrl,
                })

                if (resultadoEnvio.enviado) {
                  // Salva EmailEnviado após envio bem-sucedido
                  await prisma.emailEnviado.create({
                    data: {
                      matchId: matchSalvo.id,
                      assunto: `Edital compatível com sua ideia - ${edital.titulo}`,
                      corpo: `Notificação enviada para ${dadosPessoais.email} em ${new Date().toISOString()}`,
                    },
                  })
                  emailEnviado = true
                } else {
                  console.error(
                    `Falha ao enviar e-mail para match ${matchSalvo.id}: ${resultadoEnvio.erro}`,
                  )
                }
              }
            } else {
              emailEnviado = true // já havia sido enviado anteriormente
            }
          }
        }

        return {
          editalId: m.editalId,
          nota: m.nota,
          classificacao: m.classificacao,
          justificativa: m.justificativa,
          pontosAConfirmar: m.pontosAConfirmar,
          emailEnviado,
        }
      }),
    )

    // --- Resposta pública: NÃO expor nome, email, telefone, cpf (LGPD 8.6) ---
    const ideiaPublica = {
      id: ideia.id,
      tipoProponente: ideia.tipoProponente,
      titulo: ideia.titulo,
      descricao: ideia.descricao,
      area: ideia.area,
      estagio: ideia.estagio,
      cidadeUf: ideia.cidadeUf,
      consentimentoLgpd: ideia.consentimentoLgpd,
      statusComercial: ideia.statusComercial,
      criadaEm: ideia.criadaEm,
    }

    return NextResponse.json(
      {
        ...ideiaPublica,
        matches: matchesComEmail,
        totalMatches: matchesComEmail.length,
        matchesComEmail: matchesComEmail.filter((m) => m.emailEnviado).length,
      },
      { status: 201, headers: createRateLimitHeaders(rl) },
    )
  } catch (err: any) {
    return NextResponse.json({ error: 'Erro ao criar ideia' }, { status: 500 })
  }
}
