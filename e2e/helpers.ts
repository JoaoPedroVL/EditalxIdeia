import type { Page } from '@playwright/test'

export const descricaoValida =
  'Este projeto utiliza sensores de baixo custo e análise de dados para monitorar áreas verdes urbanas, identificar riscos ambientais e apoiar decisões públicas. A solução já possui um protótipo validado, equipe definida e plano de implantação junto à comunidade local.'

export async function preencherFormularioValido(
  page: Page,
  dados: { nome: string; email: string; titulo: string },
): Promise<void> {
  await page.getByLabel(/Nome completo/).fill(dados.nome)
  await page.getByLabel(/^E-mail/).fill(dados.email)
  await page.getByLabel(/WhatsApp/).fill('(27) 99999-0000')
  await page.getByLabel(/CPF/).fill('529.982.247-25')
  await page.getByLabel(/Tipo de proponente/).selectOption('startup')
  await page.getByLabel(/Cidade \/ UF/).fill('Vitória/ES')
  await page.getByLabel(/Título da ideia/).fill(dados.titulo)
  await page.getByLabel(/Descrição do projeto/).fill(descricaoValida)
  await page.getByLabel(/Área \/ tema/).fill('Tecnologia ambiental')
  await page.getByLabel(/Estágio do projeto/).selectOption('MVP')
}
