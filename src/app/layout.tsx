import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { Inter, Fraunces, IBM_Plex_Mono } from 'next/font/google'
import { CSPNonceProvider } from '@/components/CSPNonceProvider'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
})

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Ideias × Editais | Conecte sua ideia a editais de fomento',
  description:
    'Plataforma gratuita para cruzar ideias de projetos com editais de fomento abertos. Cadastre sua ideia e receba avisos de compatibilidade.',
  openGraph: {
    title: 'Ideias × Editais',
    description:
      'Plataforma gratuita para a comunidade cruzar ideias com editais de fomento.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // O nonce é injetado pelo middleware no header `x-csp-nonce`.
  // Está disponível apenas no renderização do servidor (SSR).
  const nonce = headers().get('x-csp-nonce') ?? ''

  return (
    <CSPNonceProvider nonce={nonce}>
      <html
        lang="pt-BR"
        className={`${inter.variable} ${fraunces.variable} ${mono.variable}`}
      >
        <body className="antialiased min-h-screen flex flex-col">{children}</body>
      </html>
    </CSPNonceProvider>
  )
}
