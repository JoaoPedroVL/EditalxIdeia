# Impeccable Design Skill — OpenCode

**Fonte:** https://github.com/pbakaus/impeccable  
**Licença:** Apache 2.0  
**Propósito:** Remover "slop" de design, melhorar qualidade visual, auditar acessibilidade e aplicar 24 comandos de design (critique, audit, polish, harden, etc.).

---

## Missão

Atuar como revisor de design e qualidade de interface para o projeto EditalxIdeia. Garantir que cada tela entregue esteja livre de padrões genéricos de IA (cards aninhados, texto cinza em fundos coloridos, Inter para tudo, gradientes roxo-azul genéricos) e siga a identidade visual definida no PROJETO.md.

---

## Identidade Visual do Projeto (tokens obrigatórios)

| Token | Valor | Uso |
|-------|-------|-----|
| `--bg` | #0A0F14 | Fundo geral |
| `--surface` | #0F3D3E | Cards, superfícies elevadas |
| `--primary` | #2E6F73 | Links, detalhes, marca |
| `--soft` | #7F8A9B | Links secundários, texto secundário |
| `--text` | #EADCC8 | Texto principal |
| `--cta` | #C6601F | Botão principal (texto #0A0F14 sobre ele) |

**Tipografia:** Títulos serifados (Fraunces), corpo sem serifa (Inter).  
**Regra de ouro:** Nunca texto creme sobre laranja (--cta). Botão principal sempre em --cta com texto #0A0F14.

---

## 24 Comandos Disponíveis

### Steer (amplificar ou suavizar)
- `bolder` — Amplifica designs seguros
- `quieter` — Tona designs altos para baixo
- `distill` — Remove o que a página não precisa
- `colorize` — Traz cor para interfaces cinzas
- `typeset` — Corrige fontes, hierarquia e dimensionamento
- `layout` — Corrige espaçamento e ritmo
- `animate` — Adiciona transições e feedback de interação
- `delight` — Adiciona personalidade
- `overdrive` — Shaders, física de mola, efeitos scroll-driven

### Review (revisar)
- `critique` — Revisão de UX com pontuação
- `audit` — Relatório técnico de qualidade (acessibilidade, performance, theming, responsivo)

### Finish (finalizar)
- `polish` — Passe final antes de shipping
- `harden` — Erros, i18n, overflow, casos extremos
- `clarify` — Reescreve copy ambígua
- `adapt` — Telas e dispositivos diferentes
- `optimize` — Carregamento e renderização
- `onboard` — Fluxos de primeira execução e estados vazios

### Iterate live
- `live` — Escolher elemento no browser e ciclar variantes
- `generate` — Produzir variantes de um elemento nomeado

### Plan and set up
- `shape` — Planejamento de UX antes do código
- `init` — Escreve PRODUCT.md
- `document` — Escreve DESIGN.md
- `extract` — Puxa padrões repetidos para o design system

---

## Regras de Qualidade (detetor de slop — 62 regras)

Cada arquivo de front-end editado deve passar por estas verificações antes de ser considerado concluído:

1. **Cores:** Usar SOMENTE as cores definidas acima (--bg, --surface, --primary, --soft, --text, --cta).
2. **Contraste:** Texto mínimo 4.5:1 (WCAG AA), componentes gráficos mínimo 3:1.
3. **Foco:** Indicador de foco visível nunca removido sem substituição.
4. **Títulos:** Hierarquia h1 → h2 → h3 sem pular níveis.
5. **Labels:** Todo input tem <label> associado ou aria-label.
6. **Alt text:** Imagens têm alt descritivo (ou alt="" se decorativas).
7. **Botão primário:** Sempre em --cta com texto #0A0F14, nunca creme sobre laranja.
8. **Não aninhar cards:** Cards não contêm outros cards.
9. **Estados:** Todas as listas têm estados loading, vazio e erro.
10. **Mobile-first:** Responsivo, breakpoint 768px/1024px, alvos de toque ≥ 44px.

---

## Como usar no OpenCode

Quando o agente @front precisar revisar ou melhorar o front-end, invocar esta skill com um comando específico:

```
/impeccable critique <alvo>
/impeccable audit <alvo>
/impeccable polish <alvo>
/impeccable typeset <alvo>
/impeccable layout <alvo>
```

Exemplos:
- `/impeccable critique a pagina de cadastro`
- `/impeccable audit o card de edital`
- `/impeccable polish o header`
- `/impeccable typeset a home`

A saída deve incluir:
1. Pontuação de UX (0-100)
2. Lista de problemas encontrados (P0 bloqueante a P3 polimento)
3. Código corrigido ou sugestões específicas de alteração
4. Confirmação de que todos os tokens de cor e tipografia estão corretos

---

## Integração com o fluxo do projeto

- Antes de qualquer entrega de front-end, o agente @front deve executar `critique` e `audit` no componente/página.
- O coordenador deve exigir que o relatório de auditoria acompanhe a entrega.
- Nenhum código de front-end é considerado final sem passar pelo detetor de slop.
