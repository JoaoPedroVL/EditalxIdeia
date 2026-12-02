interface InputProps {
  id: string
  label: string
  type?: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  error?: string
  placeholder?: string
  list?: string
}

export function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  required = false,
  error,
  placeholder,
  list,
}: InputProps) {
  return (
    <div className="mb-4">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[var(--text)] mb-1"
      >
        {label}{required && ' <span class="text-[var(--cta)]" aria-hidden="true">*</span>'}
        {required && <span className="sr-only"> obrigatório</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        list={list}
        aria-invalid={error ? 'true' : 'false'}
        aria-required={required}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full px-3 py-2 bg-surface border border-[var(--soft)] rounded text-[var(--text)] focus:outline-none focus:border-[var(--cta)] focus:ring-1 focus:ring-[var(--cta)] transition-all disabled:bg-[var(--bg)] disabled:text-[var(--soft)]"
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-[var(--cta)]" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
