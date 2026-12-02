import { prisma } from '@/lib/prisma'

export type Classificacao = 'ALTA' | 'MEDIA' | 'BAIXA'

export type ResultadoMatchingIA = {
  nota: number
  classificacao: Classificacao
  justificativa: string
  pontosAConfirmar: string[]
}

/**
 * Mapeia cada tipoProponente para palavras-chave que indicam compatibilidade
 * com o público-alvo do edital. Usado no pré-filtro para evitar chamadas de IA
 * em editais claramente incompatíveis.
 */
const TIPO_PROPONENTE_PALAVRAS: Record<string, string[]> = {
  'pessoa-fisica': ['pessoa física', 'pf', 'individual', 'autônomo', 'mei', 'microempreendedor'],
  startup: ['startup', 'emergente', 'nova empresa', 'base tecnológica'],
  empresa: ['empresa', 'pessoa jurídica', 'pj', 'privada', 'corporativa'],
  'ict-universidade': ['universidade', 'ict', 'instituição', 'pesquisa', 'acadêmica', 'ies'],
}

/**
 * Pré-filtro de compatibilidade básica entre tipo de proponente da ideia
 * e público-alvo do edital.
 *
 * Retorna false (pular IA) apenas quando o edital restringe explicitamente
 * a outro tipo de proponente e não menciona o tipo da ideia.
 * Em caso de dúvida, retorna true para deixar a IA decidir.
 */
export function tipoProponenteECompativel(
  tipoProponente: string,
  publicoAlvo: string,
): boolean {
  const p = (publicoAlvo ?? '').toLowerCase()
  const palavrasAtuais = TIPO_PROPONENTE_PALAVRAS[tipoProponente] ?? []
  const palavrasOutros = Object.entries(TIPO_PROPONENTE_PALAVRAS)
    .filter(([t]) => t !== tipoProponente)
    .flatMap(([, palavras]) => palavras)

  // Detecta restrições do tipo "apenas/somente/exclusivamente para [tipo]"
  const reApenas =
    /(?:apenas|somente|exclusivamente|restrito\s+a|restrita\s+a|exclusivo\s+para)\s+([^,.;\n]+)/gi
  let m: RegExpExecArray | null
  while ((m = reApenas.exec(p)) !== null) {
    const trecho = m[1].toLowerCase()
    const mencionaOutro = palavrasOutros.some((t) => trecho.includes(t))
    const mencionaAtual = palavrasAtuais.some((t) => trecho.includes(t))
    if (mencionaOutro && !mencionaAtual) return false
  }

  return true
}

/**
 * Extrai um objeto JSON de uma string que pode conter markdown (```json ... ```)
 * ou texto extra antes/depois do JSON.
 */
function extrairJson(texto: string): string {
  const t = texto.trim()

  // Tenta bloco de código markdown
  const md = t.match(/```json\s*\n([\s\S]*?)\s*\n```/i)
  if (md) return md[1].trim()

  const md2 = t.match(/```\s*\n([\s\S]*?)\s*\n```/i)
  if (md2) return md2[1].trim()

  // Tenta encontrar o primeiro { ... } balanceado
  const inicio = t.indexOf('{')
  if (inicio === -1) return t

  let profundidade = 0
  let fim = -1
  for (let i = inicio; i < t.length; i++) {
    if (t[i] === '{') profundidade++
    else if (t[i] === '}') {
      profundidade--
      if (profundidade === 0) {
        fim = i
        break
      }
    }
  }
  if (fim === -1) return t.slice(inicio)
  return t.slice(inicio, fim + 1)
}

/**
 * Chama o NVIDIA NIM (compatível OpenAI) para avaliar a compatibilidade
 * entre uma ideia e um edital. Retorna o resultado parseado ou null se a IA
 * falhar (o caller decide o que fazer).
 */
export async function avaliarMatchIA(
  ideia: {
    tipoProponente: string
    titulo: string
    descricao: string
    area: string
    estagio: string
    cidadeUf: string
  },
  edital: {
    id: number
    orgao: string
    titulo: string
    objeto: string
    resumo?: string | null
    publicoAlvo: string
    requisitos: string[] // já desserializado
    tipoEdital?: string
    valorTexto?: string
    prazoTexto?: string
  },
): Promise<ResultadoMatchingIA | null> {
  const apiKey = process.env.NVIDIA_API_KEY
  const baseUrl = process.env.NVIDIA_BASE_URL ?? 'https://integrate.api.nvidia.com/v1'
  const model = process.env.NVIDIA_MODEL ?? 'nemotron-3.5-super-vl-120b-a12b'

  if (!apiKey) {
    console.error('NVIDIA_API_KEY não configurada')
    return null
  }

  const requisitosLista = Array.isArray(edital.requisitos)
    ? edital.requisitos
    : []

  const prompt = `
Você é um especialista em editais de fomento. Compare a IDEIA com o EDITAL abaixo e retorne APENAS um objeto JSON estrito, sem texto antes nem depois.

IDÉIA:
- Tipo de proponente: ${ideia.tipoProponente}
- Título: ${ideia.titulo}
- Descrição: ${ideia.descricao}
- Área: ${ideia.area}
- Estágio: ${ideia.estagio}
- Cidade/UF: ${ideia.cidadeUf}

EDITAL (id ${edital.id}):
- Órgão: ${edital.orgao}
- Título: ${edital.titulo}
- Objeto: ${edital.objeto}
- Resumo: ${edital.resumo ?? 'Não informado'}
- Público-alvo: ${edital.publicoAlvo}
- Requisitos principais: ${JSON.stringify(requisitosLista ?? [])}
- Tipo de edital: ${edital.tipoEdital ?? 'Não informado'}
- Valor: ${edital.valorTexto ?? 'Não informado'}
- Prazo de inscrição: ${edital.prazoTexto ?? 'Não informado'}

REGRAS OBRIGATÓRIAS:
1. Base sua análise APENAS nos dados acima do edital. Não invente requisitos, prazos, valores ou escopo que não estejam no edital.
2. Se alguma informação relevante estiver faltando, não invente; inclua o item em pontosAConfirmar.
3. Considere compatibilidade de: tipo de proponente, área, estágio de maturidade, objeto/escopo e requisitos do edital.
4. Retorne EXATAMENTE estes campos JSON:
   - "nota": número inteiro de 0 a 100
   - "classificacao": "ALTA" (>=70), "MEDIA" (40-69) ou "BAIXA" (<40)
   - "justificativa": string curta em português explicando a nota
   - "pontosAConfirmar": array de strings com dados que precisam ser verificados no edital (pode ser vazio [])
5. Saída APENAS o JSON, sem markdown, sem explicações adicionais.
`

  try {
    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.1,
        max_tokens: 1000,
      }),
    })

    if (!resp.ok) {
      const erroTexto = await resp.text().catch(() => '')
      console.error(`NVIDIA NIM HTTP ${resp.status}: ${erroTexto}`)
      return null
    }

    const data = await resp.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) {
      console.error('NVIDIA NIM retornou conteúdo vazio')
      return null
    }

    const jsonStr = extrairJson(content)
    const resultado = JSON.parse(jsonStr) as ResultadoMatchingIA

    // Sanitiza/valida campos
    const nota = Math.min(100, Math.max(0, Number(resultado.nota) || 0))
    const classificacao: Classificacao =
      resultado.classificacao === 'ALTA' ||
      resultado.classificacao === 'MEDIA' ||
      resultado.classificacao === 'BAIXA'
        ? resultado.classificacao
        : nota >= 70
          ? 'ALTA'
          : nota >= 40
            ? 'MEDIA'
            : 'BAIXA'
    const justificativa: string = typeof resultado.justificativa === 'string'
      ? resultado.justificativa.slice(0, 2000)
      : ''
    const pontosAConfirmar: string[] = Array.isArray(resultado.pontosAConfirmar)
      ? resultado.pontosAConfirmar
          .filter((p: unknown) => typeof p === 'string')
          .map((p: string) => p.slice(0, 500))
          .slice(0, 20)
      : []

    return { nota, classificacao, justificativa, pontosAConfirmar }
  } catch (err: any) {
    console.error('Erro ao chamar NVIDIA NIM:', err.message)
    return null
  }
}

/**
 * Executa o matching de uma ideia contra todos os editais elegíveis
 * (status ABERTO ou SEM_PRAZO), com pré-filtro de compatibilidade.
 * Salva cada Match no banco (único por ideiaId + editalId).
 * Retorna a lista de matches criados/atualizados.
 */
export async function executarMatchingParaIdeia(
  ideiaId: number,
  ideia: {
    tipoProponente: string
    titulo: string
    descricao: string
    area: string
    estagio: string
    cidadeUf: string
  },
): Promise<Array<{
  editalId: number
  nota: number
  classificacao: Classificacao
  justificativa: string
  pontosAConfirmar: string[]
  emailEnviado: boolean
}>> {
  // Busca editais elegíveis: ABERTO ou SEM_PRAZO
  const editais = await prisma.edital.findMany({
    where: {
      status: { in: ['ABERTO', 'SEM_PRAZO'] },
    },
    select: {
      id: true,
      orgao: true,
      titulo: true,
      objeto: true,
      resumo: true,
      publicoAlvo: true,
      requisitos: true,
      tipoEdital: true,
      valorTexto: true,
      prazoTexto: true,
    },
    orderBy: [{ coletadoEm: 'desc' }, { titulo: 'asc' }],
  })

  const resultados: Array<{
    editalId: number
    nota: number
    classificacao: Classificacao
    justificativa: string
    pontosAConfirmar: string[]
    emailEnviado: boolean
  }> = []

  for (const edital of editais) {
    // Pré-filtro: pula editais claramente incompatíveis com o tipo de proponente
    if (!tipoProponenteECompativel(ideia.tipoProponente, edital.publicoAlvo)) {
      continue
    }

    // Chama IA
    const avaliacao = await avaliarMatchIA(ideia, {
      id: edital.id,
      orgao: edital.orgao,
      titulo: edital.titulo,
      objeto: edital.objeto,
      resumo: edital.resumo ?? undefined,
      publicoAlvo: edital.publicoAlvo,
      requisitos: edital.requisitos ? JSON.parse(edital.requisitos) : [],
      tipoEdital: edital.tipoEdital ?? undefined,
      valorTexto: edital.valorTexto ?? undefined,
      prazoTexto: edital.prazoTexto ?? undefined,
    })

    if (!avaliacao) continue

    // Salva/atualiza Match (único por ideiaId + editalId)
    const matchExistente = await prisma.match.findUnique({
      where: { ideiaId_editalId: { ideiaId, editalId: edital.id } },
    })

    let match: any
    if (matchExistente) {
      match = await prisma.match.update({
        where: { id: matchExistente.id },
        data: {
          nota: avaliacao.nota,
          classificacao: avaliacao.classificacao,
          justificativa: avaliacao.justificativa,
          pontosAConfirmar: JSON.stringify(avaliacao.pontosAConfirmar),
        },
      })
    } else {
      match = await prisma.match.create({
        data: {
          ideiaId,
          editalId: edital.id,
          nota: avaliacao.nota,
          classificacao: avaliacao.classificacao,
          justificativa: avaliacao.justificativa,
          pontosAConfirmar: JSON.stringify(avaliacao.pontosAConfirmar),
        },
      })
    }

    resultados.push({
      editalId: edital.id,
      nota: avaliacao.nota,
      classificacao: avaliacao.classificacao,
      justificativa: avaliacao.justificativa,
      pontosAConfirmar: avaliacao.pontosAConfirmar,
      emailEnviado: false, // será preenchido pelo caller se enviar e-mail
    })
  }

  return resultados
}
