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
  maxLength?: number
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
  maxLength,
}: InputProps) {
  return (
    <div className="mb-4">
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-text"
      >
        {label}
        {required && (
          <>
            {' '}
            <span className="text-error" aria-hidden="true">
              *
            </span>
            <span className="sr-only"> obrigatório</span>
          </>
        )}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        list={list}
        maxLength={maxLength}
        aria-invalid={error ? 'true' : 'false'}
        aria-required={required}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`field ${error ? 'border-error/70' : ''}`}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
