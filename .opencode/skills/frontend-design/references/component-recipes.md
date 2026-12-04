# Receitas de componentes (Tailwind + React/Next)

Exemplos prontos para adaptar. Assumem os tokens de `design-tokens.css`.
Mantenha os textos curtos e reais.

## Header

```tsx
<header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-xl">
  <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
    <Link href="/" className="flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-white">
        <span className="font-serif text-[0.92rem] font-semibold">I×E</span>
      </span>
      <span className="font-serif text-[1.3rem] font-semibold tracking-tight text-ink">
        Ideias <span className="font-normal text-soft">×</span> Editais
      </span>
    </Link>

    <div className="hidden items-center gap-8 md:flex">
      <Link href="/editais" className="text-sm font-medium text-soft hover:text-ink">
        Editais
      </Link>
      <Link href="/#como-funciona" className="text-sm font-medium text-soft hover:text-ink">
        Como funciona
      </Link>
      <Link href="/cadastrar-ideia" className="btn-cta">
        Cadastrar ideia <ArrowIcon />
      </Link>
    </div>
  </nav>
</header>
```

## Hero editorial

```tsx
<section className="relative overflow-hidden border-b border-line">
  <div className="hero-grid absolute inset-0" aria-hidden="true" />
  <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-20 text-center sm:px-6 md:pb-28 md:pt-28">
    <span className="eyebrow eyebrow-dot">Editais de fomento · Brasil</span>

    <h1 className="mx-auto mt-7 max-w-4xl text-balance font-serif text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl md:text-[4.15rem]">
      Conecte sua ideia aos <span className="italic text-primary">editais certos</span>.
    </h1>

    <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-soft md:text-lg">
      A plataforma gratuita que cruza ideias de projetos com editais de fomento abertos.
    </p>

    <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
      <Link href="/cadastrar-ideia" className="btn-cta">
        Cadastrar minha ideia <ArrowIcon />
      </Link>
      <Link href="/editais" className="btn-secondary">
        Explorar editais
      </Link>
    </div>

    <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-soft">
      <span className="inline-flex items-center gap-2"><CheckIcon /> 100% gratuito</span>
      <span className="inline-flex items-center gap-2"><CheckIcon /> Matching com IA</span>
      <span className="inline-flex items-center gap-2"><CheckIcon /> Avisos por e-mail</span>
    </div>
  </div>
</section>
```

## Cards de oportunidade

```tsx
<article className="card-surface card-hover group flex h-full flex-col">
  <div className="flex items-center justify-between gap-3">
    <span className="line-clamp-1 font-mono text-[0.65rem] uppercase tracking-[0.13em] text-soft">
      {orgao}
    </span>
    <span className="pill pill-success">
      <span className="pill-dot" aria-hidden="true" /> Aberto
    </span>
  </div>

  <h3 className="mt-4 font-serif text-[1.3rem] font-semibold leading-snug text-ink">
    <Link href={`/editais/${id}`} className="hover:text-primary">{titulo}</Link>
  </h3>

  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-soft">{resumo}</p>

  <div className="mt-auto pt-6">
    <dl className="grid grid-cols-2 gap-4 border-t border-line pt-4">
      <div>
        <dt className="font-mono text-[0.62rem] uppercase tracking-[0.13em] text-soft">Valor</dt>
        <dd className="mt-1 text-sm font-medium text-ink">{valor}</dd>
      </div>
      <div>
        <dt className="font-mono text-[0.62rem] uppercase tracking-[0.13em] text-soft">Prazo</dt>
        <dd className="mt-1 text-sm font-medium text-ink">{prazo}</dd>
      </div>
    </dl>

    <Link href={`/editais/${id}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all hover:gap-2.5">
      Ver edital <ArrowIcon />
    </Link>
  </div>
</article>
```

## Passos / "Como funciona"

```tsx
<div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
  {passos.map((p) => (
    <div key={p.numero} className="bg-surface p-8">
      <span className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-soft">
        Passo {p.numero}
      </span>
      <h3 className="mt-5 font-serif text-xl font-semibold text-ink">{p.titulo}</h3>
      <p className="mt-3 text-sm leading-relaxed text-soft">{p.descricao}</p>
    </div>
  ))}
</div>
```

## Seção de formulário

```tsx
<section className="card-surface p-6 md:p-8">
  <div className="mb-6 border-b border-line pb-5">
    <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-soft">
      Etapa 01
    </span>
    <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">
      Dados de contato
    </h2>
    <p className="mt-1 text-sm text-soft">Usados apenas para avisos de compatibilidade.</p>
  </div>

  <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
    <Input id="nome" label="Nome completo" value={nome} onChange={setNome} required />
    <Input id="email" label="E-mail" value={email} onChange={setEmail} required />
  </div>
</section>
```

### Input acessível

```tsx
<div className="mb-4">
  <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-text">
    {label}
    {required && <span className="text-error" aria-hidden="true"> *</span>}
  </label>
  <input
    id={id}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    required={required}
    aria-invalid={error ? 'true' : 'false'}
    aria-describedby={error ? `${id}-error` : undefined}
    className={`field ${error ? 'border-error/70' : ''}`}
  />
  {error && (
    <p id={`${id}-error`} className="mt-1.5 text-xs text-error" role="alert">
      {error}
    </p>
  )}
</div>
```

## Faixa de CTA escura

```tsx
<section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-24 lg:px-8">
  <div className="relative overflow-hidden rounded-2xl bg-primary px-8 py-14 md:px-16 md:py-16">
    <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10" aria-hidden="true" />
    <div className="pointer-events-none absolute -bottom-32 -right-4 h-96 w-96 rounded-full border border-white/10" aria-hidden="true" />

    <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
      <div className="max-w-2xl">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-white/60">
          Comece agora
        </span>
        <h2 className="mt-4 text-balance font-serif text-3xl font-semibold text-white md:text-[2.5rem]">
          Sua próxima oportunidade pode estar a um cadastro de distância.
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70">
          Cadastre sua ideia gratuitamente.
        </p>
      </div>

      <Link href="/cadastrar-ideia" className="btn-cta flex-shrink-0 bg-white text-primary hover:bg-surface2 hover:text-primary">
        Cadastrar minha ideia <ArrowIcon />
      </Link>
    </div>
  </div>
</section>
```

## Footer

```tsx
<footer className="mt-auto border-t border-line bg-surface2/50">
  <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
    <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
      <div className="max-w-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-white">
            <span className="font-serif text-[0.92rem] font-semibold">I×E</span>
          </span>
          <span className="font-serif text-[1.3rem] font-semibold text-ink">Ideias × Editais</span>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-soft">
          Uma ponte entre ideias de projetos e editais de fomento.
        </p>
      </div>

      <div>
        <h2 className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-soft">Navegação</h2>
        <ul className="mt-4 space-y-3 text-sm">
          <li><Link href="/editais" className="text-text hover:text-primary">Editais</Link></li>
        </ul>
      </div>
    </div>

    <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-soft sm:flex-row sm:justify-between">
      <p className="m-0">© {new Date().getFullYear()} Ideias × Editais.</p>
      <p className="m-0">Intermediária de editais de fomento · Brasil</p>
    </div>
  </div>
</footer>
```

## Ícones SVG

```tsx
function ArrowIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-primary" aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.7"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
```

## Contraste rápido

| Uso | Token | Sobre |
| --- | --- | --- |
| Texto principal | `--ink` / `--text` | `--bg` / `--surface` |
| Texto secundário | `--soft` | `--bg` / `--surface` |
| Botão primário | `#fff` | `--primary` |
| Status aberto | `--success-text` | `--success-soft` |
| Status atenção | `--warning-text` | `--warning-soft` |
| Erro | `--error` | `--error-soft` ou branco |
