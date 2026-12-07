# PROJETO — Plataforma de Ideias × Editais

## Visão geral
Intermediária de editais de fomento. O site recebe ideias de projetos, cruza com editais abertos (fonte externa), avisa o autor por e-mail e a equipe entra em contato para fechar acordo.

**Idioma:** português do Brasil  
**Stack:** Next.js (App Router) + TypeScript + Tailwind + Prisma + SQLite (dev)  
**E-mail:** Resend  
**IA de matching:** NVIDIA NIM (compatível OpenAI), base `https://integrate.api.nvidia.com/v1`, chave `NVIDIA_API_KEY`  
**Segurança:** todas as chaves em `.env`, nunca no código. Criar `.env.example`.

## Modelo de negócio (oficial)
- **Plataforma FREE e aberta para a comunidade** (qualquer pessoa pode usar livremente, sem custo).
- A empresa mantém a plataforma como serviço comunitário; não há cobrança de success fee nem assinatura dos usuários.
- **Foco em projetos de qualquer valor**, priorizando acesso democrático a editais de fomento.
- O back-end serve ao topo do funil (cadastro + matching + triagem); a equipe humana da empresa pode entrar em contato para apoiar, mas a plataforma pública é gratuita.

## LGPD (conforme recomendação do Juriz — veja `JURIZ.md`)
- Dados pessoais (nome, e-mail, telefone, CPF) **separados** dos dados da ideia em tabela própria (`DadosPessoais`).
- Consentimento granular e obrigatório (`consentimentoLgpd`).
- Direito ao esquecimento: endpoint para apagar dados pessoais de uma ideia.
- Retenção: leads não convertidos 12 meses; deals com termo 5 anos (obrigação legal).
- Política de privacidade pública (`/privacidade`).

## Fonte dos editais (NÃO recriar o bot)
`GET https://raw.githubusercontent.com/JoaoPedroVL/BotEditaisIFesPesquisa/main/editais.json`

Formato: `{ "gerado_em": string, "total": number, "editais": [ ... ] }`

Cada edital: `id` (int, único), `orgao`, `titulo`, `link`, `prazo_inscricao` (TEXTO LIVRE), `valor` (TEXTO LIVRE), `objeto`, `publico_alvo`, `resumo`, `principais_requisitos` (string[]), `tipo_edital`, `data_coleta`, `data_analise`.

Problemas conhecidos: prazos em texto livre e vários editais já vencidos.

## Identidade visual (SOMENTE estas cores, como variáveis CSS/Tailwind)
- `--bg` #0A0F14 — fundo geral
- `--surface` #0F3D3E — cards
- `--primary` #2E6F73 — links e detalhes
- `--soft` #7F8A9B — links e detalhes secundários
- `--text` #EADCC8 — texto principal
- `--cta` #C6601F — botão principal (texto #0A0F14, nunca creme sobre laranja)

**Tipografia:** títulos serifados (ex.: Fraunces), corpo sem serifa (ex.: Inter).  
**Regras:** fundo geral `--bg`; cards em `--surface`; texto principal `--text`; botão principal em `--cta` com texto `#0A0F14`; links/detalhes em `--primary`/`--soft`. Visual limpo, confiável, muito respiro.

## Layout (páginas)
1. **Home** — header fixo (logo, links Editais / Como funciona / Cadastrar ideia); hero com título forte, subtítulo e botão "Cadastrar minha ideia"; faixa "Como funciona" em 3 passos; prévia dos editais abertos mais recentes; rodapé com política de privacidade.
2. **/editais** — vitrine com busca por texto, filtro por órgão, filtro por status (Aberto / Sem prazo informado / Encerrado) e cards (órgão, título, valor, prazo, selo de status, botão "Ver edital"). Encerrados ocultos por padrão.
3. **/editais/[id]** — detalhe: objeto, público-alvo, requisitos, valor, prazo, link oficial e botão "Tenho uma ideia para este edital" (leva ao cadastro).
4. **/cadastrar-ideia** — formulário (nome, e-mail, WhatsApp, tipo: pessoa física / startup / empresa / ICT-universidade, título, descrição mín. 200 caracteres, área, estágio, cidade/UF, checkbox LGPD obrigatório). Tela de confirmação.
5. **/admin** (protegido por login): ideias, editais, matches, e-mails enviados e status comercial (novo, contatado, negociando, fechado, perdido).
6. **/privacidade**.

Responsivo (mobile primeiro). Estados de carregamento, vazio e erro em todas as listas.

## Contrato de dados (Prisma)
**Edital:** id Int (mesmo da fonte), orgao, titulo, link, prazoTexto, prazoFim DateTime?, status (ABERTO | ENCERRADO | SEM_PRAZO), valorTexto, objeto, publicoAlvo, resumo, requisitos Json, tipoEdital, coletadoEm, analisadoEm.

**Ideia:** id, nome, email, telefone, tipoProponente, titulo, descricao, area, estagio, cidadeUf, consentimentoLgpd, criadaEm, statusComercial.

**Match:** id, ideiaId, editalId, nota 0-100, classificacao (ALTA|MEDIA|BAIXA), justificativa, pontosAConfirmar Json. ÚNICO em (ideiaId, editalId).

**EmailEnviado:** id, matchId, assunto, corpo, enviadoEm.

## Contrato de API
- `GET /api/editais?orgao=&q=&status=` — lista (padrão: ABERTO e SEM_PRAZO)
- `GET /api/editais/[id]` — detalhe
- `POST /api/ideias` — valida (zod), salva, dispara matching
- `POST /api/sync` — protegido por `CRON_SECRET`; baixa o JSON e faz upsert por id
- Rotas `/api/admin/*` protegidas por login

## Fases (executar em ordem)

### Fase 1 — @back
1. Criar projeto, Prisma e tabelas do contrato.
2. Função `parsePrazo(texto, dataColeta)` -> `{ prazoFim, status }`. Regras: pegar a ÚLTIMA data encontrada no texto; sem data ou "não informado"/"incerto" -> SEM_PRAZO; data sem ano -> usar ano de `data_coleta`; `prazoFim < hoje` -> ENCERRADO.
   Casos que DEVEM funcionar: "não informado", "incerto", "15/04/2026 17:00", "De 3 de fevereiro de 2026 até 11 de março de 2026", "02 de outubro de 2026", "10/12/25 a 27/02/26", "Até às 17h do dia 31 de agosto de 2026", "13/02".
3. `/api/sync`: baixa JSON, aplica `parsePrazo`, upsert por id. Rodar no deploy e a cada 6 horas.
4. Endpoints do contrato, com validação e erros claros.
5. Matching: ao criar ideia, comparar com editais ABERTO/SEM_PRAZO usando NVIDIA (saída JSON estrito: nota, classificacao, justificativa, pontosAConfirmar). Pré-filtrar por público-alvo/tipo antes de chamar a IA. Não inventar dados.
6. E-mail (Resend) só para ALTA e MÉDIA, máx. 150 palavras, link de descadastro; nunca repetir par ideia+edital.
7. Login admin e rotas protegidas. LGPD: consentimento salvo e opção de apagar dados.
**Entrega:** lista dos endpoints funcionando e como rodar localmente.

### Fase 2 — @front ✅ Concluída
Todas as páginas implementadas e build bem-sucedido:
- Home, /editais, /editais/[id], /cadastrar-ideia (+ confirmação), /admin (+ login), /privacidade
- Componentes: CardEdital, SeloStatus, Filtros, BotaoCTA, Input, CheckboxLGPD
- Identidade visual aplicada, responsivo, estados loading/vazio/erro
- LGPD: checkbox obrigatório, dados pessoais não expostos em rotas públicas

### Fase 3 — @teste
1. Testes unitários (vitest) de `parsePrazo` com todos os casos reais.
2. Testes da API: criar ideia válida/inválida, listar editais com filtros, garantir que par ideia+edital nunca gere dois e-mails.
3. Teste de fumaça: home, /editais, detalhe, cadastro e confirmação carregam sem erro.
4. Checar: checkbox LGPD obrigatório, rotas admin sem login retornam 401, nenhum dado de ideia aparece em rota pública, contraste do botão laranja.
**Entrega:** relatar falhas ao coordenador com passos para reproduzir. Não corrigir produção.

### Fase 4 — Coordenador
Repassar falhas ao agente responsável, reexecutar @teste até passar tudo e entregar resumo: o que foi feito, como rodar, variáveis de ambiente e pendências.

## Skills de Design (OpenCode)

O projeto utiliza skills de design externas integradas ao `.opencode/skills/`:

### Impeccable (pbakaus/impeccable)
- **Fonte:** https://github.com/pbakaus/impeccable
- **Licença:** Apache 2.0
- **Arquivo:** `.opencode/skills/impeccable/SKILL.md`
- **Comando:** `.opencode/commands/impeccable.md`
- **24 comandos:** critique, audit, polish, harden, typeset, layout, distill, colorize, bolder, quieter, animate, delight, overdrive, clarify, adapt, optimize, onboard, live, generate, shape, init, document, extract
- **Detetor de slop:** 62 regras determinísticas para qualidade de interface
- **Agente:** @impeccable

### Awesome Design Skills (bergside/awesome-design-skills)
- **Fonte:** https://github.com/bergside/awesome-design-skills
- **Licença:** MIT
- **Arquivo:** `.opencode/skills/awesome-design-skills/SKILL.md`
- **Registro:** 67 skills de design (Glassmorphism, Minimal, Material, Brutalism, etc.)
- **Agente:** @design

### Frontend Design (estilo SaaS institucional)
- **Fonte:** https://github.com/pbakaus/impeccable (dentro do repo impeccable)
- **Licença:** Apache 2.0
- **Arquivo:** `.opencode/skills/frontend-design/SKILL.md`
- **Referências:** `design-tokens.css`, `component-recipes.md`, `portable-prompt.md`, `visual-qa.md`
- **Princípios:** tese estética antes do código, contraste com contenção, tipografia faz 70% do trabalho, bordas antes de sombras, espaço em branco é hierarquia, conteúdo real, estados importam, acessibilidade não é opcional
- **Agente:** @frontend-design

### Agentes de design adicionais

| Agente | Modelo | Função |
|--------|--------|--------|
| @impeccable | nemotron-3-ultra-550b-a55b | Revisor de design e qualidade de interface (critique, audit, polish) |
| @design | nemotron-3-ultra-550b-a55b | Sistemas de design pré-definidos e identidade visual |
| @frontend-design | nemotron-3-ultra-550b-a55b | Interfaces web de produção com estética séria e editorial (SaaS institucional) |


**Ponto chave:** validar 3 deals-piloto reais (termo de intermediação assinado + retainer pago) antes de investir no front público completo. O back-end existente serve ao topo do funil (cadastro + matching + triagem); o fluxo comercial é humano (gestor de dealflow qualifica, estrutura e acompanha).

## Regras gerais
- Coordenador NÃO escreve código; só delega, revisa e decide.
- Cada agente fica na sua área e responde ao coordenador com resumo curto.
- Parar e perguntar ao usuário se algo for ambíguo ou exigir chave inexistente.
