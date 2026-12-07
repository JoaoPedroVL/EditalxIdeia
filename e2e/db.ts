import { PrismaClient } from '@prisma/client'
import { e2eDatabaseUrl, validarBancoE2E } from './config'

export async function withPrisma<T>(
  callback: (prisma: PrismaClient) => Promise<T>,
): Promise<T> {
  validarBancoE2E()
  process.env.DATABASE_URL = e2eDatabaseUrl
  const prisma = new PrismaClient({ datasources: { db: { url: e2eDatabaseUrl } } })
  try {
    return await callback(prisma)
  } finally {
    await prisma.$disconnect()
  }
}

export async function limparBancoE2E(): Promise<void> {
  await withPrisma(async (prisma) => {
    await prisma.$transaction([
      prisma.emailEnviado.deleteMany(),
      prisma.match.deleteMany(),
      prisma.dadosPessoais.deleteMany(),
      prisma.ideia.deleteMany(),
      prisma.edital.deleteMany(),
    ])
  })
}

export async function popularEditaisE2E(): Promise<void> {
  await withPrisma(async (prisma) => {
    await prisma.edital.createMany({
      data: [
        {
          id: 900001,
          orgao: 'FAPES',
          titulo: '[E2E] Edital de Inovação Aberto',
          link: 'https://example.com/edital-inovacao',
          prazoTexto: '31/12/2099 17:00',
          prazoFim: new Date('2099-12-31T20:00:00Z'),
          status: 'ABERTO',
          valorTexto: 'R$ 100.000',
          objeto: 'Apoiar projetos inovadores com impacto social e tecnológico.',
          publicoAlvo: 'Startups, empresas e pessoas físicas',
          resumo: 'Oportunidade E2E para soluções inovadoras.',
          requisitos: ['Apresentar proposta', 'Comprovar estágio MVP'],
          tipoEdital: 'Fomento à inovação',
          coletadoEm: new Date('2026-01-01T12:00:00Z'),
          analisadoEm: new Date('2026-01-01T12:00:00Z'),
        },
        {
          id: 900002,
          orgao: 'CNPq',
          titulo: '[E2E] Chamada de Pesquisa Sem Prazo',
          link: 'https://example.com/edital-pesquisa',
          prazoTexto: 'Não informado',
          prazoFim: null,
          status: 'SEM_PRAZO',
          valorTexto: 'A confirmar',
          objeto: 'Fomentar pesquisa científica aplicada.',
          publicoAlvo: 'ICTs e universidades',
          resumo: 'Chamada E2E sem prazo informado.',
          requisitos: ['Vínculo com ICT'],
          tipoEdital: 'Pesquisa',
          coletadoEm: new Date('2026-01-02T12:00:00Z'),
          analisadoEm: new Date('2026-01-02T12:00:00Z'),
        },
        {
          id: 900003,
          orgao: 'FINEP',
          titulo: '[E2E] Edital Encerrado',
          link: 'https://example.com/edital-encerrado',
          prazoTexto: '01/01/2020',
          prazoFim: new Date('2020-01-01T00:00:00Z'),
          status: 'ENCERRADO',
          valorTexto: 'R$ 50.000',
          objeto: 'Edital histórico usado para validar o filtro de encerrados.',
          publicoAlvo: 'Empresas',
          resumo: 'Não deve aparecer na listagem padrão.',
          requisitos: [],
          tipoEdital: 'Subvenção',
          coletadoEm: new Date('2020-01-01T12:00:00Z'),
          analisadoEm: new Date('2020-01-01T12:00:00Z'),
        },
      ],
    })
  })
}

export async function limparIdeiasE2E(): Promise<void> {
  await withPrisma(async (prisma) => {
    // Os relacionamentos possuem onDelete: Cascade, incluindo matches e e-mails.
    await prisma.ideia.deleteMany({ where: { titulo: { startsWith: '[E2E]' } } })
  })
}
