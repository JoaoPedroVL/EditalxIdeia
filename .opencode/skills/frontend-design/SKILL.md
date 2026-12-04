---
name: Frontend Design
description: Projete, redesenhe ou refine interfaces web de produção com estética séria e editorial (estilo SaaS institucional). Use em landing pages, dashboards, formulários, revisão de cores/tipografia, responsividade, acessibilidade e QA visual. Keywords: redesign, UI polish, design system, landing page, Tailwind, Next.js, visual review.
---

# Frontend Design

Habilidade para transformar interfaces genéricas em produtos com aparência
profissional, coerente e confiável. O foco é decisão de design — não empilhar
efeitos. Leia esta skill inteira antes de editar e use os arquivos de
`references/` quando precisar do sistema pronto.

## Quando usar

- Criar ou redesenhar landing pages, sites institucionais, dashboards e formulários.
- Revisar paleta, background, tipografia, espaçamento, cards e hierarquia visual.
- Dar "cara de produto sério" a um front que parece amador ou datado.
- Fazer QA visual em desktop e mobile antes de entregar.
- Quando o usuário citar referências como Harbor, Linear, Stripe, Vercel, Mercury.

## Princípios

1. **Uma tese estética antes do código.** Escolha 3 adjetivos e 1 referência.
   Exemplo: "institucional, editorial, confiável — referência Harbor".
2. **Contraste com contenção.** Fundo claro quente + tinta escura + uma cor de
   marca + cores semânticas. Não use cinco acentos competindo.
3. **Tipografia faz 70% do trabalho.** Display serifado para títulos, sans
   grotesca para corpo, mono para rótulos e metadados.
4. **Bordas antes de sombras.** Bordas finas e sombras suaves e direcionais.
   Nada de `shadow-2xl` colorido por padrão.
5. **Espaço em branco é hierarquia.** Seções com 80–96px, containers de
   1120–1280px, prosa com 60–70ch.
6. **Conteúdo real.** Nunca use lorem ipsum, emojis como ícones ou números
   inventados. Ícones devem ser SVG inline e consistentes.
7. **Estados importam.** Loading, vazio, erro, hover, focus e disabled fazem
   parte do design.
8. **Acessibilidade não é opcional.** Contraste 4.5:1, foco visível, alvos de
   44px, HTML semântico e `prefers-reduced-motion`.

## Workflow

### 0. Reconhecer o terreno

Antes de escrever CSS:

- Identifique stack, versão, Tailwind, biblioteca de ícones e fonte já carregada.
- Leia `globals.css`, `tailwind.config`, layout, header/footer e 2–3 páginas.
- Liste os tokens existentes e onde são usados (`bg`, `surface`, `border`, `text`).
- Se houver referência visual, extraia dela: paleta, tipografia, densidade,
  raio, uso de borda, tom de copy. Não copie layout; copie o sistema.
- Rode o build antes de mexer para saber qual é a linha de base.

### 1. Definir a direção

Declare em uma frase o que vai mudar. Exemplo:

> "Vou trocar o tema escuro por um sistema claro institucional: off-white,
> verde profundo, tipografia editorial e cards com borda fina."

Se a referência for Harbor-like, use a receita:

- Fundo `#FAF9F5` / superfície `#FFFFFF` / superfície alternada `#F2F1EB`.
- Tinta `#0D1F18`, texto `#1B2A23`, secundário `#5F6C65`.
- Marca/ação `#0E3B2E`; acento terroso `#A9551F` só em status/destaques.
- Bordas `#E4E2D8`; foco verde; raio 8–14px.
- Títulos em serifada editorial, corpo em grotesca, labels em mono uppercase.

### 2. Criar/ajustar tokens

Centralize tudo em CSS variables. Separe **superfície** de **linha** — esse é o
erro mais comum ao migrar de tema escuro para claro. Use
`references/design-tokens.css` como base.

Checklist de tokens:

- `--bg`, `--surface`, `--surface-2`
- `--ink`, `--text`, `--soft`
- `--line`, `--line-strong`
- `--primary`, `--primary-hover`, `--cta`, `--cta-hover`, `--accent`
- `--success`, `--warning`, `--error`, `--info`

Atualize o `tailwind.config` com os mesmos nomes. Evite valores hex soltos
espalhados em componentes.

### 3. Tipografia

- Display: Fraunces, Newsreader, Instrument Serif ou equivalente.
- Corpo: Inter, Geist, Manrope ou equivalente.
- Labels: IBM Plex Mono ou JetBrains Mono.
- Escala sugerida: 12 / 14 / 16 / 18 / 20 / 24 / 32 / 44 / 56 / 68px.
- Títulos: `letter-spacing: -0.02em` a `-0.03em`, `line-height: 1.05–1.18`.
- Prosa: 16–18px, `line-height: 1.65`, largura máxima 65ch.
- Eyebrows em mono, uppercase, `letter-spacing: 0.14em–0.18em`, 11–12px.

Com `next/font`, use as variáveis no CSS (`var(--font-inter)`) e no Tailwind.
Nunca referencie o nome literal da fonte se ela foi carregada via variável.
Não force `color` em uma classe utilitária global como `.font-serif`; isso
quebra logos e textos brancos dentro de blocos escuros.

### 4. Layout e ritmo

- Container: `max-width: 1120–1280px`, padding lateral 16/24/32.
- Seções: 80–96px vertical desktop, 56–72px mobile.
- Grid de cards: 1 col mobile, 2 tablet, 3 desktop, gap 24px.
- Hero: 2 linhas de título no máximo em desktop; nunca quebre no meio de uma palavra.
- Use divisórias `1px` para separar blocos densos (listas de passos, tabelas).
- Prefira `border-line` a sombras pesadas.

### 5. Componentes

**Header**
Altura 64–80px, fundo translúcido com `backdrop-blur`, borda inferior fina.
Logo com marca quadrada de 36–40px + nome em serifada. No máximo 2–3 links e
um CTA. Menu mobile com ícone SVG, `aria-expanded` e CTA full-width.

**Botões**
Primário: fundo da marca, texto branco, raio 8px, altura mínima 44px,
sombra curta, hover com elevação de 1px.
Secundário: fundo branco, borda `line-strong`, texto tinta, hover borda marca.
Nunca use dois botões primários com o mesmo peso lado a lado.

**Cards**
Superfície branca, borda `line`, raio 12–16px, padding 24–32px.
No topo: rótulo mono/órgão + badge de status. Título serifado. Resumo de 2–3
linhas. Metadados em `dl` com labels mono. CTA em link com seta no rodapé.
`h-full` + `mt-auto` para alinhar rodapés em grids.

**Badges**
Pílula pequena com ponto colorido: aberto (verde), atenção (âmbar), neutro
(cinza). Fundo tonal, borda tonal, texto escuro. Nunca texto branco em fundo
claro.

**Formulários**
Divida em seções com título e explicação curta. Labels acima, 14px, peso 500.
Placeholder discreto. Erro inline em vermelho semântico + `aria-invalid` e
`role="alert"`. Helper text para limites de caracteres. Botão alinhado ao fim.
Checkbox com `accent-color` da marca e label clicável.

**Footer**
3 colunas no desktop: marca+descrição, navegação, informações. Labels em mono
uppercase. Linha final com copyright e uma frase institucional. Nada de parágrafo
gigante.

### 6. Anatomia de uma landing page séria

1. Hero com eyebrow, título editorial, subtítulo de 2 linhas, CTA primário +
   secundário e faixa de garantias (gratuito, sem taxa, LGPD).
2. "Como funciona" em 3 passos numerados com divisórias finas, sem ícones
   infantis.
3. Vitrine/prova: cards reais, contagem de resultados, link "ver todos".
4. Faixa de CTA em bloco escuro com círculos decorativos discretos e botão branco.
5. Footer institucional.

### 7. Microinterações

- Hover de card: borda mais forte + sombra suave + `translateY(-2px)`.
- Link com seta: aumentar o gap no hover (`gap` 6px → 10px).
- Duração 150–250ms, easing padrão.
- Respeite `prefers-reduced-motion`; desligue animações.
- Não anime tudo. O conteúdo deve parecer estável.

### 8. Copywriting (PT-BR)

- Título: benefício claro, não slogan vazio.
- Use voz ativa: "Cadastre sua ideia", "Explorar editais".
- Evite "solução inovadora", "revolucionário", "sinergia".
- Labels curtos: "Valor", "Prazo", "Órgão", "Status".
- Erros humanos: "Não foi possível carregar os editais."
- Estados vazios com próximo passo, não só "nada encontrado".
- Datas e moeda em `pt-BR`.

### 9. QA visual obrigatório

1. Rode build/typecheck.
2. Verifique desktop 1440px e mobile 390px.
3. Confirme `document.documentElement.scrollWidth <= window.innerWidth`.
4. Revise foco por teclado: skip link, botões, links, inputs.
5. Revise loading, vazio e erro.
6. Confira se as fontes realmente carregaram (não é fallback do navegador).
7. Tire screenshots e olhe de verdade. Corrija o que parece apertado, cortado ou
   sem hierarquia.

Consulte `references/visual-qa.md` para comandos de screenshot e overflow.

## Anti-padrões

- Fundo preto puro com texto bege "premium" sem necessidade de contraste.
- Gradientes roxo/azul de template, glassmorphism exagerado, neon.
- Muitas cores de status saturadas competindo.
- Emojis como ícones (💰, 📅, 🚀) em site institucional.
- Cards com sombra pesada, borda arredondada 24px e hover que pula.
- Texto cinza claro sobre branco (contraste < 4.5:1).
- Título centralizado em todas as seções; escolha um padrão e mantenha.
- Botão gigante laranja como única hierarquia da página.
- Fonte serifada no corpo inteiro (cansa a leitura).
- Repetir "shadow-lg" em todo componente.
- Ignorar estados de erro/vazio.
- Trocar tema sem revisar tokens usados como borda e fundo ao mesmo tempo.

## Pitfalls de framework

- **Tailwind + tema claro:** `border-surface` quebra se `surface` virar branco.
  Crie um token `line` e troque todas as bordas.
- **next/font:** use `var(--font-x)` no CSS e no `theme.fontFamily`; nome literal
  da fonte não resolve.
- **Camadas:** utilities vencem `@layer base`. Não coloque `color` em
  `.font-serif` global.
- **Server Components:** não passe `onClick` de servidor para cliente. Use
  `Link`/`href` ou marque o componente com `'use client'`.
- **Tailwind 3:** opacidade em cor arbitrária com CSS var pode falhar; prefira
  tokens explícitos (`--error-soft`) ou valores hex.
- **Grid com cards:** use `h-full flex flex-col` e `mt-auto` para alinhar CTA.
- **Screenshots headless:** force `deviceScaleFactor: 1` ou use CDP
  `Emulation.setDeviceMetricsOverride`; caso contrário o print corta o layout.

## Formato de entrega

Ao concluir, responda com:

1. Direção visual em 2–3 linhas.
2. O que mudou por área (tokens, componentes, páginas).
3. Validação (build, desktop, mobile, overflow).
4. O que o usuário deve olhar primeiro.

Não entregue só "atualizei o CSS". Explique a decisão de design.

## Referências

- `references/design-tokens.css` — sistema de tokens e classes base pronto.
- `references/component-recipes.md` — receitas Tailwind para hero, cards, forms e CTA.
- `references/visual-qa.md` — checklist e comandos de screenshot/overflow.
- `references/portable-prompt.md` — versão condensada para IAs sem suporte a skills.
