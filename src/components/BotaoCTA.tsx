interface BotaoCTAProps {
  children: React.ReactNode
  onClick?: () => void
  href?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  className?: string
  'aria-label'?: string
}

export function BotaoCTA({
  children,
  onClick,
  href,
  type = 'button',
  disabled,
  className,
  'aria-label': ariaLabel,
}: BotaoCTAProps) {
  const base =
    'btn-cta hover:bg-[#b5541a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed'

  if (href) {
    const linkClass = disabled
      ? `${base} ${className ?? ''} opacity-50 cursor-not-allowed pointer-events-none`
      : `${base} ${className ?? ''}`
    return (
      <a
        href={href}
        className={linkClass}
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
      className={`${base} ${className ?? ''}`}
      aria-disabled={disabled || undefined}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  )
}
