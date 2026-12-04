import { execFileSync } from 'node:child_process'
import { e2eDatabaseUrl, validarBancoE2E } from './config'
import { limparBancoE2E, popularEditaisE2E } from './db'

export default async function globalSetup(): Promise<void> {
  validarBancoE2E()
  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx'
  execFileSync(npx, ['prisma', 'migrate', 'deploy'], {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_URL: e2eDatabaseUrl },
    stdio: 'inherit',
  })
  await limparBancoE2E()
  await popularEditaisE2E()
}
