import { describe, expect, it } from 'vitest'
import { formatarCpf, limparCpf, mascararCpf, validarCpf } from '@/lib/cpf-utils'

describe('validarCpf', () => {
  it.each(['52998224725', '529.982.247-25', '11144477735', '111.444.777-35']) (
    'aceita CPF válido pela Receita Federal: %s',
    (cpf) => {
      expect(validarCpf(cpf)).toBe(true)
    },
  )

  it.each([
    '52998224724',
    '52998224735',
    '11144477734',
    '12345678901',
    '',
    '1234567890',
    '123456789012',
    'abcdefghijk',
    '529.982.247',
  ])('rejeita CPF inválido ou com tamanho incorreto: %s', (cpf) => {
    expect(validarCpf(cpf)).toBe(false)
  })

  it.each(Array.from({ length: 10 }, (_, digito) => String(digito).repeat(11))) (
    'rejeita sequência de dígitos repetidos: %s',
    (cpf) => {
      expect(validarCpf(cpf)).toBe(false)
    },
  )

  it('ignora pontuação antes de validar', () => {
    expect(validarCpf(' 529.982.247-25 ')).toBe(true)
  })
})

describe('limparCpf e formatarCpf', () => {
  it('remove tudo que não é dígito', () => {
    expect(limparCpf(' 529.982.247-25 ')).toBe('52998224725')
    expect(limparCpf('cpf: 529abc982def247-25')).toBe('52998224725')
  })

  it('formata um CPF com 11 dígitos', () => {
    expect(formatarCpf('52998224725')).toBe('529.982.247-25')
    expect(formatarCpf('52998224725'.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4'))).toBe(
      '529.982.247-25',
    )
  })

  it.each(['', '123', '123.456.789', '123456789012']) (
    'preserva a entrada quando ela não contém exatamente 11 dígitos: %s',
    (cpf) => {
      expect(formatarCpf(cpf)).toBe(cpf)
    },
  )
})

describe('mascararCpf', () => {
  it('expõe apenas os três primeiros e os dois últimos dígitos', () => {
    expect(mascararCpf('52998224725')).toBe('529.***.***-25')
    expect(mascararCpf('529.982.247-25')).toBe('529.***.***-25')
  })

  it('não mascara entradas de tamanho inválido', () => {
    expect(mascararCpf('123')).toBe('123')
    expect(mascararCpf('123456789012')).toBe('123456789012')
  })
})
