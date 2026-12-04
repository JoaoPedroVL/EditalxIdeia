import { limparBancoE2E } from './db'

export default async function globalTeardown(): Promise<void> {
  await limparBancoE2E()
}
