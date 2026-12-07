# Comando: /impeccable

Aplica o skill de design Impeccable para revisar, auditar ou polir o front-end do projeto EditalxIdeia.

## Uso

```
/impeccable <comando> <alvo>
```

## Comandos disponíveis

| Comando | O que faz |
|---------|-----------|
| `critique <alvo>` | Revisão de UX com pontuação (0-100) e lista de problemas P0-P3 |
| `audit <alvo>` | Relatório técnico de qualidade: acessibilidade, performance, theming, responsivo |
| `polish <alvo>` | Passe final antes de shipping |
| `harden <alvo>` | Trata erros, i18n, overflow, casos extremos |
| `typeset <alvo>` | Corrige fontes, hierarquia e dimensionamento |
| `layout <alvo>` | Corrige espaçamento e ritmo |
| `distill <alvo>` | Remove o que a página não precisa |
| `clarify <alvo>` | Reescreve copy ambígua |
| `adapt <alvo>` | Ajusta para diferentes telas e dispositivos |
| `optimize <alvo>` | Corrige carregamento e renderização |
| `bolder <alvo>` | Amplifica designs seguros |
| `quieter <alvo>` | Tona designs altos para baixo |

## Alvos válidos

- `home` — Página inicial
- `editais` — Lista de editais (/editais)
- `edital-detalhe <id>` — Página de detalhe de um edital
- `cadastrar-ideia` — Formulário de cadastro
- `confirmacao` — Tela de confirmação de cadastro
- `admin` — Painel administrativo
- `admin-login` — Página de login admin
- `privacidade` — Política de privacidade
- `card-edital` — Componente CardEdital
- `filtros` — Componente Filtros
- `formulario-ideia` — Componente de formulário de ideia

## Regras obrigatórias (tokens do projeto)

- Cores: --bg #0A0F14, --surface #0F3D3E, --primary #2E6F73, --soft #7F8A9B, --text #EADCC8, --cta #C6601F
- Botão CTA: sempre em --cta com texto #0A0F14
- Títulos: Fraunces (serif); corpo: Inter (sans-serif)
- Contraste WCAG AA mínimo: 4.5:1 texto, 3:1 componentes gráficos

## Saída esperada

Para cada comando, o agente deve retornar:

1. **Pontuação de UX** (0-100)
2. **Problemas encontrados** classificados P0 (bloqueante) a P3 (polimento)
3. **Código corrigido** ou sugestões específicas de alteração
4. **Confirmação** de que todos os tokens de cor e tipografia estão corretos
5. **Status de acessibilidade** (pass/fail por critério WCAG 2.2 AA)

Exemplo de invocação:
```
/impeccable critique cadastrar-ideia
```
