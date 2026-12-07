import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const prismaMock = vi.hoisted(() => ({
  edital: { findMany: vi.fn() },
  match: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
}))

vi.mock('@/lib/prisma', () => ({ prisma: prismaMock }))

import {
  avaliarMatchIA,
  executarMatchingParaIdeia,
  tipoProponenteECompativel,
} from '@/lib/nvidia-matching'

const ideia = {
  tipoProponente: 'startup',
  titulo: 'Monitoramento ambiental',
  descricao: 'Sensores e análise de dados para áreas verdes.',
  area: 'Tecnologia ambiental',
  estagio: 'MVP',
  cidadeUf: 'Vitória/ES',
}

const edital = {
  id: 10,
  orgao: 'FAPES',
  titulo: 'Inovação nas cidades',
  objeto: 'Apoiar soluções tecnológicas.',
  resumo: null,
  publicoAlvo: 'Startups de base tecnológica',
  requisitos: ['Ter MVP'],
  tipoEdital: 'Fomento',
  valorTexto: 'R$ 100 mil',
  prazoTexto: '30/12/2026',
}

function respostaIA(resultado: unknown) {
  return {
    ok: true,
    status: 200,
    json: vi.fn().mockResolvedValue({
      choices: [{ message: { content: resultado } }],
    }),
    text: vi.fn().mockResolvedValue(''),
  } as unknown as Response
}

const resultadoValido = {
  nota: 82,
  classificacao: 'ALTA',
  justificativa: 'A ideia atende ao objeto e ao estágio exigido.',
  pontosAConfirmar: ['Confirmar contrapartida'],
}

beforeEach(() => {
  process.env.NVIDIA_API_KEY = 'nvapi-teste'
  process.env.NVIDIA_BASE_URL = 'https://nvidia.teste/v1'
  process.env.NVIDIA_MODEL = 'modelo-teste'
  prismaMock.edital.findMany.mockReset()
  prismaMock.match.findUnique.mockReset()
  prismaMock.match.create.mockReset()
  prismaMock.match.update.mockReset()
})

afterEach(() => {
  vi.unstubAllGlobals()
  delete process.env.NVIDIA_API_KEY
  delete process.env.NVIDIA_BASE_URL
  delete process.env.NVIDIA_MODEL
})

describe('tipoProponenteECompativel', () => {
  it.each([
    ['startup', 'Exclusivamente para universidades e ICTs', false],
    ['pessoa-fisica', 'Apenas pessoas jurídicas privadas', false],
    ['empresa', 'Somente para pessoa física', false],
    ['ict-universidade', 'Restrito a startups emergentes', false],
    ['startup', 'Exclusivamente para startups de base tecnológica', true],
    ['pessoa-fisica', 'Apenas pessoa física ou MEI', true],
    ['empresa', 'Empresas privadas e startups', true],
    ['startup', 'Público-alvo não informado', true],
    ['tipo-desconhecido', 'Apenas empresas', true],
  ])('avalia %s contra %s', (tipo, publicoAlvo, esperado) => {
    expect(tipoProponenteECompativel(tipo, publicoAlvo)).toBe(esperado)
  })

  it('não bloqueia menções sem restrição explícita', () => {
    expect(
      tipoProponenteECompativel('startup', 'Universidades também podem participar'),
    ).toBe(true)
  })
})

describe('avaliarMatchIA — chamada e extração de JSON', () => {
  it('envia autenticação, modelo e prompt sem dados inventados', async () => {
    const fetchMock = vi.fn().mockResolvedValue(respostaIA(JSON.stringify(resultadoValido)))
    vi.stubGlobal('fetch', fetchMock)

    await expect(avaliarMatchIA(ideia, edital)).resolves.toEqual(resultadoValido)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://nvidia.teste/v1/chat/completions')
    expect(init.method).toBe('POST')
    expect(init.headers).toMatchObject({ Authorization: 'Bearer nvapi-teste' })
    const corpo = JSON.parse(init.body)
    expect(corpo.model).toBe('modelo-teste')
    expect(corpo.messages[0].content).toContain('Não invente requisitos')
    expect(corpo.messages[0].content).toContain('Monitoramento ambiental')
  })

  it.each([
    ['JSON puro', JSON.stringify(resultadoValido)],
    ['markdown json', `Análise:\n\`\`\`json\n${JSON.stringify(resultadoValido)}\n\`\`\``],
    ['markdown genérico', `\`\`\`\n${JSON.stringify(resultadoValido)}\n\`\`\``],
    ['texto antes e depois', `Resultado da análise: ${JSON.stringify(resultadoValido)} Fim.`],
  ])('extrai %s', async (_caso, content) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respostaIA(content)))
    await expect(avaliarMatchIA(ideia, edital)).resolves.toEqual(resultadoValido)
  })

  it('retorna null sem chave e não faz chamada externa', async () => {
    delete process.env.NVIDIA_API_KEY
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    await expect(avaliarMatchIA(ideia, edital)).resolves.toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('retorna null em erro HTTP', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      text: vi.fn().mockResolvedValue('indisponível'),
    }))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    await expect(avaliarMatchIA(ideia, edital)).resolves.toBeNull()
  })

  it.each([
    ['JSON inválido', '{nota: 82}'],
    ['sem conteúdo', ''],
    ['objeto incompleto', 'prefixo sem objeto'],
  ])('retorna null para resposta inválida: %s', async (_caso, content) => {
    const resposta = respostaIA(content)
    if (!content) {
      resposta.json = vi.fn().mockResolvedValue({ choices: [] })
    }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(resposta))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    await expect(avaliarMatchIA(ideia, edital)).resolves.toBeNull()
  })

  it('retorna null quando fetch rejeita', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('timeout')))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    await expect(avaliarMatchIA(ideia, edital)).resolves.toBeNull()
  })
})

describe('avaliarMatchIA — sanitização e classificação', () => {
  it('limita nota, textos e quantidade de pontos', async () => {
    const content = JSON.stringify({
      nota: 150,
      classificacao: 'invalida',
      justificativa: 'j'.repeat(2100),
      pontosAConfirmar: [
        ...Array.from({ length: 25 }, (_, i) => `ponto-${i}`),
        42,
        null,
        'x'.repeat(600),
      ],
    })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respostaIA(content)))

    const resultado = await avaliarMatchIA(ideia, edital)
    expect(resultado).not.toBeNull()
    expect(resultado!.nota).toBe(100)
    expect(resultado!.classificacao).toBe('ALTA')
    expect(resultado!.justificativa).toHaveLength(2000)
    expect(resultado!.pontosAConfirmar).toHaveLength(20)
    expect(resultado!.pontosAConfirmar.every((ponto) => ponto.length <= 500)).toBe(true)
  })

  it('converte nota negativa e classificação ausente para BAIXA', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respostaIA(JSON.stringify({
      nota: -20,
      justificativa: null,
      pontosAConfirmar: 'inválido',
    }))))
    await expect(avaliarMatchIA(ideia, edital)).resolves.toEqual({
      nota: 0,
      classificacao: 'BAIXA',
      justificativa: '',
      pontosAConfirmar: [],
    })
  })

  it.each([
    [70, 'ALTA'],
    [69, 'MEDIA'],
    [40, 'MEDIA'],
    [39, 'BAIXA'],
  ])('deriva classificação inválida pela nota %s', async (nota, classificacao) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respostaIA(JSON.stringify({
      nota,
      classificacao: 'OUTRA',
      justificativa: 'ok',
      pontosAConfirmar: [],
    }))))
    expect((await avaliarMatchIA(ideia, edital))!.classificacao).toBe(classificacao)
  })

  it('corrige classificação válida, porém inconsistente com a nota', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respostaIA(JSON.stringify({
      ...resultadoValido,
      nota: 95,
      classificacao: 'BAIXA',
    }))))
    expect((await avaliarMatchIA(ideia, edital))!.classificacao).toBe('ALTA')
  })

  it('garante nota inteira quando a IA retorna decimal', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respostaIA(JSON.stringify({
      ...resultadoValido,
      nota: 72.8,
    }))))
    const resultado = await avaliarMatchIA(ideia, edital)
    expect(Number.isInteger(resultado!.nota)).toBe(true)
    expect(resultado!.nota).toBe(73)
  })
})

describe('executarMatchingParaIdeia', () => {
  it('filtra editais inelegíveis/incompatíveis e cria ou atualiza matches', async () => {
    prismaMock.edital.findMany.mockResolvedValue([
      edital,
      { ...edital, id: 11, publicoAlvo: 'Exclusivamente para universidades' },
      { ...edital, id: 12, titulo: 'Edital já avaliado' },
    ])
    prismaMock.match.findUnique.mockImplementation(({ where }: any) =>
      Promise.resolve(where.ideiaId_editalId.editalId === 12 ? { id: 120 } : null),
    )
    prismaMock.match.create.mockResolvedValue({ id: 100 })
    prismaMock.match.update.mockResolvedValue({ id: 120 })
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(respostaIA(JSON.stringify(resultadoValido)))
      .mockResolvedValueOnce(respostaIA(JSON.stringify({ ...resultadoValido, nota: 50, classificacao: 'MEDIA' })))
    vi.stubGlobal('fetch', fetchMock)

    const resultado = await executarMatchingParaIdeia(77, ideia)

    expect(prismaMock.edital.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { status: { in: ['ABERTO', 'SEM_PRAZO'] } },
    }))
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(prismaMock.match.create).toHaveBeenCalledTimes(1)
    expect(prismaMock.match.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 120 },
    }))
    expect(resultado).toHaveLength(2)
    expect(resultado.map((match) => match.editalId)).toEqual([10, 12])
    expect(resultado.every((match) => match.emailEnviado === false)).toBe(true)
  })

  it('não salva match quando a IA falha', async () => {
    prismaMock.edital.findMany.mockResolvedValue([edital])
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('falha')))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)

    await expect(executarMatchingParaIdeia(77, ideia)).resolves.toEqual([])
    expect(prismaMock.match.findUnique).not.toHaveBeenCalled()
    expect(prismaMock.match.create).not.toHaveBeenCalled()
  })
})
