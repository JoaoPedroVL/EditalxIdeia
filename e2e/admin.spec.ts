import { expect, test, type Page } from '@playwright/test'
import { e2eAdmin } from './config'

async function loginValido(page: Page): Promise<void> {
  await page.goto('/admin/login')
  await page.getByLabel(/E-mail do admin/).fill(e2eAdmin.email)
  await page.getByLabel('Senha', { exact: true }).fill(e2eAdmin.password)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page).toHaveURL(/\/admin$/)
  await expect(page.getByRole('heading', { name: 'Painel Admin' })).toBeVisible()
}

test('/admin sem login redireciona para /admin/login', async ({ page }) => {
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin\/login$/)
  await expect(page.getByRole('heading', { name: 'Login administrativo' })).toBeVisible()
})

test('login válido acessa dashboard e todas as tabs', async ({ page }) => {
  await loginValido(page)

  for (const tab of ['Ideias', 'Editais', 'Matches', 'E-mails enviados']) {
    const link = page.getByRole('link', { name: tab, exact: true })
    await expect(link).toBeVisible()
    await link.click()
    await expect(page).toHaveURL(new RegExp(`\\/admin\\?tab=${tab === 'E-mails enviados' ? 'emails' : tab.toLowerCase()}`))
    await expect(page.locator('table')).toBeVisible()
  }
})

test('logout encerra a sessão e protege novamente o dashboard', async ({ page }) => {
  await loginValido(page)
  await page.getByRole('link', { name: 'Sair', exact: true }).click()
  await expect(page).toHaveURL(/\/admin\/login$/)

  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin\/login$/)
})
