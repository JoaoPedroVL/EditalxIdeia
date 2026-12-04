import { expect, test } from '@playwright/test'
import { SignJWT } from 'jose'
import { e2eSecret } from './config'
import { limparIdeiasE2E, withPrisma } from './db'

async function criarTitular(email: string, projeto: string): Promise<number> {
  return await withPrisma(async (prisma) => {
    const ideia = await prisma.ideia.create({
      data: {
        tipoProponente: 'pessoa-fisica',
        titulo: `[E2E] Exclusão LGPD ${projeto}`,
        descricao: 'Ideia anonimizada que deve permanecer após a exclusão dos dados pessoais.',
        area: 'Testes LGPD',
        estagio: 'Ideia',
        cidadeUf: 'Vitória/ES',
        consentimentoLgpd: true,
        dadosPessoais: {
          create: {
            nome: 'Titular E2E',
            email,
            telefone: '(27) 99999-9999',
            cpf: '52998224725',
          },
        },
      },
    })
    return ideia.id
  })
}

test.beforeEach(async ({}, testInfo) => {
  await limparIdeiasE2E()
  await criarTitular(`exclusao-${testInfo.project.name}@e2e.test`, testInfo.project.name)
})

test.afterEach(async () => {
  await limparIdeiasE2E()
})

test('POST solicita exclusão → GET confirma → dados pessoais removidos e ideia anonimizada', async ({
  request,
}, testInfo) => {
  const email = `exclusao-${testInfo.project.name}@e2e.test`
  const solicitacao = await request.post('/api/lgpd/exclusao', {
    data: { email, cpf: '529.982.247-25' },
  })
  expect(solicitacao.status()).toBe(200)
  expect(await solicitacao.json()).toMatchObject({
    ok: true,
    mensagem: expect.stringContaining('instruções'),
  })

  const dados = await withPrisma((prisma) =>
    prisma.dadosPessoais.findFirst({ where: { email } }),
  )
  expect(dados).not.toBeNull()

  // O link normalmente chegaria por e-mail. Em produção ele não é exposto na
  // resposta, então o teste gera o JWT equivalente para exercer o GET real.
  const token = await new SignJWT({
    tipo: 'lgpd-exclusao',
    dadosPessoaisId: dados!.id,
    ideiaId: dados!.ideiaId,
    email: dados!.email,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(new TextEncoder().encode(e2eSecret))

  const confirmacao = await request.get('/api/lgpd/exclusao/confirmar', {
    params: { token },
  })
  expect(confirmacao.status()).toBe(200)
  expect(await confirmacao.text()).toContain('Dados pessoais excluídos')

  const aposExclusao = await withPrisma(async (prisma) => ({
    dados: await prisma.dadosPessoais.findUnique({ where: { id: dados!.id } }),
    ideia: await prisma.ideia.findUnique({ where: { id: dados!.ideiaId } }),
  }))
  expect(aposExclusao.dados).toBeNull()
  expect(aposExclusao.ideia).not.toBeNull()
  expect(aposExclusao.ideia).not.toHaveProperty('nome')
  expect(aposExclusao.ideia).not.toHaveProperty('email')

  const repetida = await request.get('/api/lgpd/exclusao/confirmar', {
    params: { token },
  })
  expect(repetida.status()).toBe(404)
  expect(await repetida.text()).toContain('Dados já removidos')
})

test('confirmação rejeita token inválido', async ({ request }) => {
  const response = await request.get('/api/lgpd/exclusao/confirmar', {
    params: { token: 'token-invalido' },
  })
  expect(response.status()).toBe(400)
  expect(await response.text()).toContain('Token inválido ou expirado')
})
