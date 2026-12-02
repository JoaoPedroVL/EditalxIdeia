import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parsePrazo } from '@/lib/parsePrazo'

const EDITAIS_JSON_URL =
  'https://raw.githubusercontent.com/JoaoPedroVL/BotEditaisIFesPesquisa/main/editais.json'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

function obterSecret(req: Request): string | null {
  const header = req.headers.get('x-cron-secret') ?? req.headers.get('authorization')
  if (header) return header
  const url = new URL(req.url)
  return url.searchParams.get('secret') ?? null
}

async function sincronizarEdital(e: any): Promise<{ criado: boolean }> {
  const id = Number(e.id)
  const dataColeta = e.data_coleta ? new Date(e.data_coleta) : new Date()
  const dataAnalise = e.data_analise ? new Date(e.data_analise) : null

  const { prazoFim, status } = parsePrazo(e.prazo_inscricao ?? '', dataColeta)

  const requisitos = Array.isArray(e.principais_requisitos)
    ? e.principais_requisitos
    : e.principais_requisitos
      ? [e.principais_requisitos]
      : []

  const data: any = {
    orgao: e.orgao ?? '',
    titulo: e.titulo ?? '',
    link: e.link ?? '',
    prazoTexto: e.prazo_inscricao ?? '',
    prazoFim,
    status,
    valorTexto: e.valor ?? '',
    objeto: e.objeto ?? '',
    publicoAlvo: e.publico_alvo ?? '',
    resumo: e.resumo ?? null,
    requisitos: JSON.stringify(requisitos),
    tipoEdital: e.tipo_edital ?? '',
    coletadoEm: dataColeta,
    analisadoEm: dataAnalise,
  }

  const existente = await prisma.edital.findUnique({ where: { id } })
  if (existente) {
    await prisma.edital.update({ where: { id }, data })
    return { criado: false }
  }
  await prisma.edital.create({ data: { ...data, id } })
  return { criado: true }
}

export async function POST(req: Request): Promise<Response> {
  const secret = obterSecret(req)
  if (!secret || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {
    const resp = await fetch(EDITAIS_JSON_URL, {
      cache: 'no-store',
      headers: { 'User-Agent': 'editaisxideias-sync/1.0' },
    })
    if (!resp.ok) {
      throw new Error(`Falha ao baixar editais (HTTP ${resp.status})`)
    }
    const payload = await resp.json()
    const editais: any[] = Array.isArray(payload.editais) ? payload.editais : []

    let criados = 0
    let atualizados = 0
    const erros: string[] = []

    for (const e of editais) {
      try {
        const resultado = await sincronizarEdital(e)
        if (resultado.criado) criados++
        else atualizados++
      } catch (err: any) {
        erros.push(`edital id=${e.id ?? '?'}: ${err.message}`)
      }
    }

    return NextResponse.json({
      ok: true,
      total: editais.length,
      criados,
      atualizados,
      erros: erros.length ? erros : undefined,
    })
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err.message ?? 'Erro inesperado no sync' },
      { status: 500 },
    )
  }
}
