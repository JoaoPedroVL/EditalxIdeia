# Awesome Design Skills — OpenCode

**Fonte:** https://github.com/bergside/awesome-design-skills  
**Licença:** MIT  
**Propósito:** Registro curado de 67 skills de design para agentes de IA. Permite puxar sistemas de design específicos (Glassmorphism, Minimal, Material, Brutalism, Impeccable, etc.) para o projeto.

---

## Missão

Fornecer ao agente @front um catálogo de sistemas de design pré-definidos que podem ser aplicados ao projeto EditalxIdeia, garantindo consistência visual, acessibilidade WCAG 2.2 AA e qualidade de componentes.

---

## Como usar

Cada skill é uma pasta contendo:
- `SKILL.md` — Instruções para agentes de IA (tokens, componentes, acessibilidade, quality gates)
- `DESIGN.md` — Intenção de design para leitura humana

Para aplicar uma skill de design ao projeto, o agente deve:

1. Ler a `SKILL.md` da skill desejada
2. Aplicar os tokens de cor, tipografia, espaçamento e componentes definidos
3. Garantir que as regras de acessibilidade (WCAG 2.2 AA) sejam respeitadas
4. Validar com os quality gates da skill

---

## Skills disponíveis no registro (67 total)

Exemplos de skills que podem ser puxadas:

| Slug | Nome | Comando equivalente |
|------|------|---------------------|
| `agentic` | Agentic | `/design pull agentic` |
| `ant` | Ant Design | `/design pull ant` |
| `brutalism` | Brutalismo | `/design pull brutalism` |
| `clean` | Limpo | `/design pull clean` |
| `glassmorphism` | Glassmorphism | `/design pull glassmorphism` |
| `impeccable` | Impeccable | `/design pull impeccable` |
| `material` | Material Design | `/design pull material` |
| `minimal` | Minimal | `/design pull minimal` |
| `modern` | Moderno | `/design pull modern` |
| `professional` | Profissional | `/design pull professional` |
| `refined` | Refinado | `/design pull refined` |
| `sleek` | Sleek | `/design pull sleek` |
| `spacious` | Espaçoso | `/design pull spacious` |

**Nota:** O projeto EditalxIdeia já tem uma identidade visual definida no `PROJETO.md` (cores #0A0F14, #0F3D3E, #2E6F73, #7F8A9B, #EADCC8, #C6601F; Fraunces + Inter). Qualquer skill de design aplicada deve respeitar estes tokens obrigatórios.

---

## Regras de aplicação no projeto

1. **Tokens obrigatórios prevalecem:** As cores --bg, --surface, --primary, --soft, --text, --cta do PROJETO.md nunca podem ser substituídas por uma skill de design.
2. **Tipografia obrigatória:** Fraunces para títulos, Inter para corpo.
3. **Acessibilidade WCAG 2.2 AA:** Contraste mínimo 4.5:1 texto, 3:1 componentes gráficos, foco visível, labels associados.
4. **Mobile-first:** Todos os componentes devem ser responsivos.

---

## Como adicionar uma nova skill

Para adicionar uma skill de design ao projeto:

1. Criar pasta em `.opencode/skills/<slug>/`
2. Adicionar `SKILL.md` com: missão, brand, style foundations, component families, accessibility rules, writing tone, do/don't rules, quality gates
3. Adicionar `DESIGN.md` com: design overview, rationale, maintenance notes
4. Registrar em `.opencode/skills/index.json`
