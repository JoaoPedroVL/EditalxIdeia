import { expect, test } from '@playwright/test'
import { descricaoValida, preencherFormularioValido } from './helpers'
import { limparIdeiasE2E, withPrisma } from './db'

test.afterEach(async () => {
  await limparIdeiasE2E()
})

test('Home → cadastro válido → API → tela de sucesso → dados separados', async ({
  page,
}, testInfo) => {
  const sufixo = testInfo.project.name
  const email = `cadastro-${sufixo}@e2e.test`
  const titulo = `[E2E] Monitoramento ${sufixo}`

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Conecte sua ideia')
  await page
    .getByRole('link', { name: 'Cadastrar minha ideia', exact: true })
    .first()
    .click()
  await expect(page).toHaveURL(/\/cadastrar-ideia$/)

  await preencherFormularioValido(page, {
    nome: 'Maria E2E',
    email,
    titulo,
  })
  await page.getByRole('checkbox').check()

  const respostaPromise = page.waitForResponse(
    (response) =>
      response.url().includes('/api/ideias') && response.request().method() === 'POST',
  )
  await page.getByRole('button', { name: 'Cadastrar ideia', exact: true }).click()
  const resposta = await respostaPromise
  expect(resposta.status()).toBe(201)
  const corpo = await resposta.json()
  expect(corpo).not.toHaveProperty('nome')
  expect(corpo).not.toHaveProperty('email')
  expect(corpo).not.toHaveProperty('telefone')
  expect(corpo).not.toHaveProperty('cpf')

  await expect(
    page.getByRole('heading', { name: 'Ideia cadastrada com sucesso' }),
  ).toBeVisible()

  const persistido = await withPrisma((prisma) =>
    prisma.ideia.findUnique({
      where: { id: corpo.id },
      include: { dadosPessoais: true },
    }),
  )
  expect(persistido).toMatchObject({ titulo, descricao: descricaoValida })
  expect(persistido).not.toHaveProperty('nome')
  expect(persistido).not.toHaveProperty('email')
  expect(persistido?.dadosPessoais).toMatchObject({
    nome: 'Maria E2E',
    email,
    cpf: '529.982.247-25',
  })
})

test('consentimento LGPD é obrigatório antes do envio', async ({ page }, testInfo) => {
  await page.goto('/cadastrar-ideia')
  await preencherFormularioValido(page, {
    nome: 'Sem Consentimento',
    email: `sem-consentimento-${testInfo.project.name}@e2e.test`,
    titulo: `[E2E] Sem consentimento ${testInfo.project.name}`,
  })

  const checkbox = page.getByRole('checkbox')
  await expect(checkbox).toHaveAttribute('required', '')
  expect(await checkbox.evaluate((element: HTMLInputElement) => element.validity.valueMissing)).toBe(true)

  let chamouApi = false
  page.on('request', (request) => {
    if (request.url().includes('/api/ideias') && request.method() === 'POST') {
      chamouApi = true
    }
  })
  await page.getByRole('button', { name: 'Cadastrar ideia', exact: true }).click()
  await expect(checkbox).toBeFocused()
  expect(chamouApi).toBe(false)
  await expect(
    page.getByRole('heading', { name: 'Ideia cadastrada com sucesso' }),
  ).not.toBeVisible()
})
