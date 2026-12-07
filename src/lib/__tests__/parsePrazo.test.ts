import { describe, expect, it } from 'vitest'
import { parsePrazo } from '@/lib/parsePrazo'

const coleta = new Date(2026, 0, 15, 12)
const hoje = new Date(2026, 2, 1, 12)

function esperaData(
  texto: string,
  data: Date,
  status: 'ABERTO' | 'ENCERRADO' = 'ABERTO',
) {
  const resultado = parsePrazo(texto, coleta, hoje)
  expect(resultado.status).toBe(status)
  expect(resultado.prazoFim).toEqual(data)
}

describe('parsePrazo — casos reais do PROJETO.md', () => {
  it.each(['não informado', 'NÃO INFORMADO', 'nao informado', 'incerto']) (
    'retorna SEM_PRAZO para %s',
    (texto) => {
      expect(parsePrazo(texto, coleta, hoje)).toEqual({
        prazoFim: null,
        status: 'SEM_PRAZO',
      })
    },
  )

  it('extrai data e horário de "15/04/2026 17:00"', () => {
    esperaData('15/04/2026 17:00', new Date(2026, 3, 15, 17, 0))
  })

  it('usa a última data de "De 3 de fevereiro de 2026 até 11 de março de 2026"', () => {
    esperaData(
      'De 3 de fevereiro de 2026 até 11 de março de 2026',
      new Date(2026, 2, 11),
    )
  })

  it('extrai "02 de outubro de 2026"', () => {
    esperaData('02 de outubro de 2026', new Date(2026, 9, 2))
  })

  it('usa o fim do intervalo e expande anos com dois dígitos em "10/12/25 a 27/02/26"', () => {
    esperaData('10/12/25 a 27/02/26', new Date(2026, 1, 27), 'ENCERRADO')
  })

  it('extrai a hora em "Até às 17h do dia 31 de agosto de 2026"', () => {
    esperaData(
      'Até às 17h do dia 31 de agosto de 2026',
      new Date(2026, 7, 31, 17, 0),
    )
  })

  it('completa o ano ausente em "13/02" com o ano da coleta', () => {
    esperaData('13/02', new Date(2026, 1, 13), 'ENCERRADO')
  })
})

describe('parsePrazo — edge cases e regras de status', () => {
  it.each(['', '   ', 'prazo a definir', 'sem data', null, undefined]) (
    'retorna SEM_PRAZO quando não existe data em %s',
    (texto) => {
      expect(parsePrazo(texto as unknown as string, coleta, hoje)).toEqual({
        prazoFim: null,
        status: 'SEM_PRAZO',
      })
    },
  )

  it('aceita dataColeta ISO e usa o ano dela para data por extenso sem ano', () => {
    const resultado = parsePrazo(
      'Inscrições até 20 de abril',
      '2027-01-03T12:00:00Z',
      new Date(2027, 0, 3),
    )
    expect(resultado).toEqual({
      prazoFim: new Date(2027, 3, 20),
      status: 'ABERTO',
    })
  })

  it('seleciona a última data mesmo quando os formatos são mistos', () => {
    esperaData(
      'Abertura em 01/02/2026, prorrogação até 5 de março de 2026',
      new Date(2026, 2, 5),
    )
  })

  it('reconhece meses sem acento, maiúsculos e o typo "feveiro"', () => {
    esperaData('10 de MARCO de 2026', new Date(2026, 2, 10))
    esperaData('10 de feveiro de 2027', new Date(2027, 1, 10))
  })

  it.each(['31/02/2026', '29/02/2026', '00/10/2026', '10/13/2026']) (
    'rejeita data impossível: %s',
    (texto) => {
      expect(parsePrazo(texto, coleta, hoje)).toEqual({
        prazoFim: null,
        status: 'SEM_PRAZO',
      })
    },
  )

  it('aceita 29 de fevereiro em ano bissexto', () => {
    esperaData('29/02/2028', new Date(2028, 1, 29))
  })

  it('marca ontem como ENCERRADO', () => {
    esperaData('28/02/2026 23:59', new Date(2026, 1, 28, 23, 59), 'ENCERRADO')
  })

  it('mantém ABERTO durante todo o dia do prazo, mesmo após a hora informada', () => {
    const resultado = parsePrazo(
      '01/03/2026 08:00',
      coleta,
      new Date(2026, 2, 1, 23, 59),
    )
    expect(resultado.status).toBe('ABERTO')
    expect(resultado.prazoFim).toEqual(new Date(2026, 2, 1, 8, 0))
  })

  it('extrai horário com minutos próximo à última data', () => {
    esperaData('Até 13/02/2027, às 23:59', new Date(2027, 1, 13, 23, 59))
  })

  it('ignora horários inválidos e usa meia-noite', () => {
    esperaData('13/02/2027 às 25:00', new Date(2027, 1, 13))
  })
})
