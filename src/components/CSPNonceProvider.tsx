'use client'

import { createContext, useContext, type ReactNode } from 'react'

export interface CSPNonceContextValue {
  nonce: string
}

const CSPNonceContext = createContext<CSPNonceContextValue | undefined>(
  undefined,
)

export function CSPNonceProvider({
  nonce,
  children,
}: {
  nonce: string
  children: ReactNode
}) {
  return (
    <CSPNonceContext.Provider value={{ nonce }}>{children}</CSPNonceContext.Provider>
  )
}

export function useCSPNonce(): string {
  const ctx = useContext(CSPNonceContext)
  return ctx?.nonce ?? ''
}
