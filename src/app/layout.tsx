import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Fraunces } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces' })

export const metadata: Metadata = {
  title: 'Ideias × Editais',
  description: 'Plataforma gratuita para cruzar ideias de projetos com editais de fomento abertos.',
  openGraph: {
    title: 'Ideias × Editais',
    description: 'Plataforma gratuita para a comunidade cruzar ideias com editais de fomento.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  )
}
