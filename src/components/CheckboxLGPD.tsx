'use client'

interface CheckboxLGPDProps {
  checked: boolean
  onChange: (checked: boolean) => void
  error?: string
}

export function CheckboxLGPD({
  checked,
  onChange,
  error,
}: CheckboxLGPDProps) {
  return (
    <div className="mb-4">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          id="consentimento-lgpd"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          required
          className="mt-0.5 h-4 w-4 cursor-pointer rounded border-line-strong accent-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] focus-visible:outline-none"
          aria-required="true"
          aria-describedby={error ? 'lgpd-error' : undefined}
        />
        <div>
          <label
            htmlFor="consentimento-lgpd"
            className="text-sm leading-relaxed text-text"
          >
            <span className="font-bold text-error" aria-hidden="true">
              *
            </span>{' '}
            Declaro que li e concordo com a{' '}
            <a
              href="/privacidade"
              className="font-medium text-primary underline decoration-primary/30 underline-offset-2 hover:decoration-primary"
            >
              Política de Privacidade
            </a>{' '}
            e autorizo o uso dos meus dados pessoais (nome, e-mail, telefone e
            CPF, se informado) para fins de matching com editais e contato pela
            equipe da plataforma, conforme a LGPD.
          </label>
          {requiredError(error)}
        </div>
      </div>
    </div>
  )

  function requiredError(errorMsg: string | undefined) {
    if (!errorMsg) return null
    return (
      <p id="lgpd-error" className="mt-1 text-xs text-error" role="alert">
        {errorMsg}
      </p>
    )
  }
}
