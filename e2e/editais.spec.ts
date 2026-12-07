import { expect, test } from '@playwright/test'

const aberto = '[E2E] Edital de Inovação Aberto'
const semPrazo = '[E2E] Chamada de Pesquisa Sem Prazo'
const encerrado = '[E2E] Edital Encerrado'

test('lista abertos e sem prazo, ocultando encerrados por padrão', async ({ page }) => {
  await page.goto('/editais')
  await expect(page.getByRole('heading', { name: 'Editais de fomento' })).toBeVisible()
  await expect(page.getByRole('link', { name: aberto, exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: semPrazo, exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: encerrado, exact: true })).toHaveCount(0)
  await expect(page.getByText('2 editais disponíveis')).toBeVisible()
})

test('filtra por órgão e atualiza os cards', async ({ page }) => {
  await page.goto('/editais')
  await page.getByLabel('Órgão', { exact: true }).selectOption('FAPES')
  await page.getByRole('button', { name: 'Aplicar filtros' }).click()

  await expect(page).toHaveURL(/orgao=FAPES/)
  await expect(page.getByRole('link', { name: aberto, exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: semPrazo, exact: true })).toHaveCount(0)
  await expect(page.getByText('1 edital disponível')).toBeVisible()
})

test('filtra por status e mostra encerrados somente quando solicitado', async ({ page }) => {
  await page.goto('/editais')
  await page.getByLabel('Status', { exact: true }).selectOption('ENCERRADO')
  await page.getByRole('button', { name: 'Aplicar filtros' }).click()

  await expect(page).toHaveURL(/status=ENCERRADO/)
  await expect(page.getByRole('link', { name: encerrado, exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: aberto, exact: true })).toHaveCount(0)
})

test('busca textual atualiza os cards', async ({ page }) => {
  await page.goto('/editais')
  await page.getByLabel('Buscar por texto').fill('Pesquisa')
  await page.getByRole('button', { name: 'Aplicar filtros' }).click()

  await expect(page).toHaveURL(/q=Pesquisa/)
  await expect(page.getByRole('link', { name: semPrazo, exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: aberto, exact: true })).toHaveCount(0)
})

test('detalhe completo leva ao cadastro pelo CTA', async ({ page }) => {
  await page.goto('/editais')
  await page.getByRole('link', { name: aberto, exact: true }).click()

  await expect(page).toHaveURL(/\/editais\/900001$/)
  await expect(page.getByRole('heading', { level: 1, name: aberto })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Objeto', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Público-alvo', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Principais requisitos' })).toBeVisible()
  await expect(page.getByText('Apresentar proposta', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: /Acessar link oficial/ })).toHaveAttribute(
    'href',
    'https://example.com/edital-inovacao',
  )

  await page.getByRole('link', { name: 'Tenho uma ideia para este edital' }).click()
  await expect(page).toHaveURL(/\/cadastrar-ideia$/)
  await expect(page.getByRole('heading', { name: 'Cadastrar minha ideia' })).toBeVisible()
})
