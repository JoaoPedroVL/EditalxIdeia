interface BotaoCTAProps {
  children: React.ReactNode
  onClick?: () => void
  href?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  variant?: 'primary' | 'secondary'
  className?: string
  'aria-label'?: string
}

export function BotaoCTA({
  children,
  onClick,
  href,
  type = 'button',
  disabled,
  variant = 'primary',
  className,
  'aria-label': ariaLabel,
}: BotaoCTAProps) {
  const base = variant === 'secondary' ? 'btn-secondary' : 'btn-cta'
  const disabledClass = disabled
    ? 'opacity-50 cursor-not-allowed pointer-events-none'
    : ''

  if (href) {
    return (
      <a
        href={href}
        className={`${base} ${disabledClass} ${className ?? ''}`}
        aria-disabled={disabled || undefined}
        aria-label={ariaLabel}
      >
        {children}
      </a>
    )
  }

  return (
    <button
      onClick={onClick}
      type={type}
      disabled={disabled}
      className={`${base} ${disabledClass} ${className ?? ''}`}
      aria-disabled={disabled || undefined}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  )
}
