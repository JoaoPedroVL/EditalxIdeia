import { Resend } from 'resend'

let resendInstance: Resend | null = null

function getResend(): Resend {
  if (!resendInstance) {
    if (!process.env.RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY não configurada')
    }
    resendInstance = new Resend(process.env.RESEND_API_KEY)
  }
  return resendInstance
}

export type EmailEnvioResultado = {
  enviado: boolean
  erro?: string
}

/**
 * Monta o corpo do e-mail de notificação de match (máx. 150 palavras).
 * Inclui link de descadastro.
 */
export function montarEmailMatch({
  paraEmail,
  paraNome,
  editalTitulo,
  editalOrgao,
  nota,
  classificacao,
  justificativa,
  matchId,
  appUrl,
}: {
  paraEmail: string
  paraNome: string
  editalTitulo: string
  editalOrgao: string
  nota: number
  classificacao: string
  justificativa: string
  matchId: number
  appUrl: string
}): { assunto: string; corpo: string } {
  const linkDescadastro = `${appUrl}/api/descadastro?matchId=${matchId}`

  const corpo = `
Olá, ${paraNome}.

Encontramos um edital com boa compatibilidade com a sua ideia cadastrada na Plataforma Ideias × Editais.

Edital: ${editalTitulo}
Órgão: ${editalOrgao}
Classificação: ${classificacao} (nota ${nota}/100)
Justificativa: ${justificativa}

Se quiser saber mais ou receber suporte para se inscrever, responte este e-mail ou entre em contato pela plataforma.

Não deseja receber mais notificações? Clique aqui para descadastrar: ${linkDescadastro}

---
Plataforma Ideias × Editais
${appUrl}
`.trim()

  // Conta palavras para garantir limite de 150
  const palavras = corpo.split(/\s+/).filter(Boolean).length
  if (palavras > 150) {
    // Corta corpo mantendo o essencial e o link de descadastro
    const corpoCurto = `
Olá, ${paraNome}.

Encontramos um edital compatível com a sua ideia: "${editalTitulo}" (${editalOrgao}).
Classificação: ${classificacao} (nota ${nota}/100).
${justificativa.slice(0, 200)}

Não deseja receber mais notificações? ${linkDescadastro}

---
Plataforma Ideias × Editais
${appUrl}
`.trim()
    return {
      assunto: `Edital compatível com sua ideia - ${editalTitulo}`,
      corpo: corpoCurto,
    }
  }

  return {
    assunto: `Edital compatível com sua ideia - ${editalTitulo}`,
    corpo,
  }
}

/**
 * Envia e-mail de notificação de match via Resend.
 * Só deve ser chamado para classificacao ALTA ou MEDIA.
 */
export async function enviarEmailMatch({
  paraEmail,
  paraNome,
  editalTitulo,
  editalOrgao,
  nota,
  classificacao,
  justificativa,
  matchId,
  appUrl,
}: {
  paraEmail: string
  paraNome: string
  editalTitulo: string
  editalOrgao: string
  nota: number
  classificacao: string
  justificativa: string
  matchId: number
  appUrl: string
}): Promise<EmailEnvioResultado> {
  if (!process.env.RESEND_API_KEY) {
    return { enviado: false, erro: 'RESEND_API_KEY não configurada' }
  }

  if (!process.env.RESEND_FROM) {
    return { enviado: false, erro: 'RESEND_FROM não configurado' }
  }

  if (!appUrl) {
    return { enviado: false, erro: 'APP_URL não configurado' }
  }

  const { assunto, corpo } = montarEmailMatch({
    paraEmail,
    paraNome,
    editalTitulo,
    editalOrgao,
    nota,
    classificacao,
    justificativa,
    matchId,
    appUrl,
  })

  try {
    const resend = getResend()
    const data = await resend.emails.send({
      from: process.env.RESEND_FROM!,
      to: paraEmail,
      subject: assunto,
      text: corpo,
    })

    if (data.error) {
      return { enviado: false, erro: data.error.message }
    }

    return { enviado: true }
  } catch (err: any) {
    return { enviado: false, erro: err.message ?? 'Erro desconhecido ao enviar e-mail' }
  }
}
