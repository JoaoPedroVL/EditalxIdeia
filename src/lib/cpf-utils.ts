/**
 * Utilitários para validação e formatação de CPF
 * Algoritmo oficial da Receita Federal
 */

export function limparCpf(cpf: string): string {
  return cpf.replace(/\D/g, '')
}

export function formatarCpf(cpf: string): string {
  const limpo = limparCpf(cpf)
  if (limpo.length !== 11) return cpf
  return limpo.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
}

export function validarCpf(cpf: string): boolean {
  const limpo = limparCpf(cpf)

  // Deve ter 11 dígitos
  if (limpo.length !== 11) return false

  // Rejeita sequências conhecidas de dígitos repetidos
  if (/^(\d)\1{10}$/.test(limpo)) return false

  // Calcula primeiro dígito verificador
  let soma = 0
  for (let i = 0; i < 9; i++) {
    soma += Number(limpo[i]) * (10 - i)
  }
  let resto = (soma * 10) % 11
  if (resto === 10 || resto === 11) resto = 0
  if (resto !== Number(limpo[9])) return false

  // Calcula segundo dígito verificador
  soma = 0
  for (let i = 0; i < 10; i++) {
    soma += Number(limpo[i]) * (11 - i)
  }
  resto = (soma * 10) % 11
  if (resto === 10 || resto === 11) resto = 0
  if (resto !== Number(limpo[10])) return false

  return true
}

export function mascararCpf(cpf: string): string {
  const limpo = limparCpf(cpf)
  if (limpo.length !== 11) return cpf
  return `${limpo.slice(0, 3)}.***.***-${limpo.slice(9)}`
}