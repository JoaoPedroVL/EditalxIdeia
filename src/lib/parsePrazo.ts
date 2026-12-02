export type StatusEdital = 'ABERTO' | 'ENCERRADO' | 'SEM_PRAZO'

export type ParsePrazoResult = {
  prazoFim: Date | null
  status: StatusEdital
}

const MESES: Record<string, number> = {
  janeiro: 0,
  fevereiro: 1,
  feveiro: 1, // erro comum de digitação
  março: 2,
  marco: 2,
  abril: 3,
  maio: 4,
  junho: 5,
  julho: 6,
  agosto: 7,
  setembro: 8,
  outubro: 9,
  novembro: 10,
  dezembro: 11,
}

type DataCandidata = {
  inicio: number
  fim: number
  dia: number
  mes: number // 0-11
  ano?: number
}

function mesNumero(nome: string): number | undefined {
  return MESES[nome.toLowerCase()]
}

/**
 * Tenta extrair uma hora (HH ou HH:MM, com ou senza "h") de uma janela de
 * texto em torno de uma data encontrada. Retorna [hora, minuto] ou undefined.
 */
function extrairHora(texto: string, centro: number, janela = 40): [number, number] | undefined {
  const ini = Math.max(0, centro - janela)
  const fim = Math.min(texto.length, centro + janela)
  const janelaTexto = texto.slice(ini, fim)

  // HH:MM
  const m1 = janelaTexto.match(/(\d{1,2}):(\d{2})/)
  if (m1) {
    const h = Number(m1[1])
    const mi = Number(m1[2])
    if (h >= 0 && h <= 23 && mi >= 0 && mi <= 59) return [h, mi]
  }

  // HHh  (ex.: 17h)
  const m2 = janelaTexto.match(/(\d{1,2})\s*h\b/)
  if (m2) {
    const h = Number(m2[1])
    if (h >= 0 && h <= 23) return [h, 0]
  }

  return undefined
}

function tentaData(
  candidatos: DataCandidata[],
  texto: string,
  inicio: number,
  fim: number,
  dia: number,
  mes: number,
  ano?: number,
) {
  // valida dia/mes basics
  if (dia < 1 || dia > 31 || mes < 0 || mes > 11) return
  candidatos.push({ inicio, fim, dia, mes, ano })
}

/**
 * Executa um callback para cada match de uma regex global no texto.
 * Evita `for...of` sobre o iterador de `matchAll` (que exige
 * `--downlevelIteration`/target >= ES2015) sem alterar o comportamento.
 */
function paraCadaMatch(texto: string, re: RegExp, cb: (m: RegExpExecArray) => void): void {
  re.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(texto)) !== null) {
    cb(m)
  }
}

/**
 * Extrai TODAS as datas candidatas de um texto livre, com seus índices.
 */
function extrairDatas(texto: string): DataCandidata[] {
  const candidatos: DataCandidata[] = []

  // 1) DD/MM/YYYY  e  DD/MM/YY
  const reNumerico = /(\d{1,2})\/(\d{1,2})\/(\d{2,4})/g
  paraCadaMatch(texto, reNumerico, (m) => {
    const dia = Number(m[1])
    const mes = Number(m[2]) - 1
    let ano = Number(m[3])
    if (ano >= 0 && ano <= 99) ano = 2000 + ano // 25 -> 2025
    tentaData(candidatos, texto, m.index, m.index + m[0].length, dia, mes, ano)
  })

  // 2) D de mês de YYYY  (ex.: 3 de fevereiro de 2026)
  const reMesAno = /(\d{1,2})\s+de\s+([a-zçã]+)\s+de\s+(\d{4})/gi
  paraCadaMatch(texto, reMesAno, (m) => {
    const mes = mesNumero(m[2])
    if (mes === undefined) return
    const dia = Number(m[1])
    const ano = Number(m[3])
    tentaData(candidatos, texto, m.index, m.index + m[0].length, dia, mes, ano)
  })

  // 3) D de mês  (sem ano)  - só se NÃO for seguido de " de YYYY"
  const reMes = /(\d{1,2})\s+de\s+([a-zçã]+)(?!\s+de\s+\d)/gi
  paraCadaMatch(texto, reMes, (m) => {
    const mes = mesNumero(m[2])
    if (mes === undefined) return
    const dia = Number(m[1])
    tentaData(candidatos, texto, m.index, m.index + m[0].length, dia, mes)
  })

  // 4) DD/MM  (sem ano) - ex.: 13/02  (não consome se houver ano após)
  const reDiaMes = /(\d{1,2})\/(\d{1,2})(?!\/\d)/g
  paraCadaMatch(texto, reDiaMes, (m) => {
    const dia = Number(m[1])
    const mes = Number(m[2]) - 1
    tentaData(candidatos, texto, m.index, m.index + m[0].length, dia, mes)
  })

  // 5) dia D de mês de YYYY  /  dia D de mês
  const reDia = /dia\s+(\d{1,2})\s+de\s+([a-zçã]+)(?:\s+de\s+(\d{4}))?/gi
  paraCadaMatch(texto, reDia, (m) => {
    const mes = mesNumero(m[2])
    if (mes === undefined) return
    const dia = Number(m[1])
    const ano = m[3] ? Number(m[3]) : undefined
    tentaData(candidatos, texto, m.index, m.index + m[0].length, dia, mes, ano)
  })

  return candidatos
}

function montarDate(cand: DataCandidata, anoColeta: number): Date | null {
  const ano = cand.ano ?? anoColeta
  const d = new Date(ano, cand.mes, cand.dia)
  // valida que não houve rolamento de mês (ex.: 31/02 virou 03/03)
  if (d.getFullYear() !== ano || d.getMonth() !== cand.mes || d.getDate() !== cand.dia) {
    return null
  }
  return d
}

/**
 * Converte um texto livre de prazo em { prazoFim, status }.
 *
 * Regras:
 * - pega a ÚLTIMA data encontrada no texto;
 * - sem data, "não informado" ou "incerto" -> SEM_PRAZO, prazoFim = null;
 * - data sem ano -> usa o ano de data_coleta;
 * - prazoFim < hoje -> ENCERRADO, senão ABERTO.
 *
 * @param texto texto livre do prazo (ex.: prazo_inscricao)
 * @param dataColeta data de referência para preencher ano quando faltar
 * @param hoje data de referência para comparar (padrão: agora)
 */
export function parsePrazo(
  texto: string,
  dataColeta: Date | string,
  hoje?: Date,
): ParsePrazoResult {
  const t = (texto ?? '').trim()
  const refHoje = hoje ?? new Date()
  const dataColetaDate =
    typeof dataColeta === 'string' ? new Date(dataColeta) : dataColeta
  const anoColeta = dataColetaDate.getFullYear()

  const lower = t.toLowerCase()
  if (
    !t ||
    lower.includes('não informado') ||
    lower.includes('nao informado') ||
    lower.includes('incerto')
  ) {
    return { prazoFim: null, status: 'SEM_PRAZO' }
  }

  const candidatos = extrairDatas(t)

  // pega a ÚLTIMA candidata por posição no texto (maior início; desempate pelo maior fim)
  let ultima: DataCandidata | undefined
  for (const c of candidatos) {
    if (
      !ultima ||
      c.inicio > ultima.inicio ||
      (c.inicio === ultima.inicio && c.fim >= ultima.fim)
    ) {
      ultima = c
    }
  }

  if (!ultima) {
    return { prazoFim: null, status: 'SEM_PRAZO' }
  }

  const base = montarDate(ultima, anoColeta)
  if (!base) {
    return { prazoFim: null, status: 'SEM_PRAZO' }
  }

  const hora = extrairHora(t, ultima.inicio)
  const prazoFim = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate(),
    hora ? hora[0] : 0,
    hora ? hora[1] : 0,
  )

  // Comparação apenas por dia (desconsidera hora)
  const inicioHoje = new Date(
    refHoje.getFullYear(),
    refHoje.getMonth(),
    refHoje.getDate(),
  )
  const inicioPrazo = new Date(
    prazoFim.getFullYear(),
    prazoFim.getMonth(),
    prazoFim.getDate(),
  )

  const status = inicioPrazo < inicioHoje ? 'ENCERRADO' : 'ABERTO'
  return { prazoFim, status }
}
