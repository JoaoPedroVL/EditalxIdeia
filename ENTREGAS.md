# Registro de Atividades — Plataforma de Ideias × Editais

**Projeto:** Site-editaisXideias  
**Diretório:** /home/joao/programas/Sites/Site-editaisXideias  
**Data do registro:** 30/11/2026

---

## @coordenador — Coordenação e configuração

| Data | Atividade | Detalhes |
|------|-----------|----------|
| 30/11/2026 | Criação do `opencode.json` | Configuração do provedor NVIDIA NIM, modelos (Qwen3 Coder, Kimi K2, Llama 3.3 70B — depois atualizados para modelos ativos: Nemotron 3.5 Super VL, Mistral Large 4, Kimi K3.1 Pro) e definição dos 4 agentes (coordenador, front, back, teste). |
| 30/11/2026 | Criação do `PROJETO.md` | Documento completo com contexto, stack, identidade visual, layout, contrato de dados (Prisma), contrato de API e as 4 fases do projeto. |
| 30/11/2026 | Configuração da chave NVIDIA_API_KEY | Chave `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` definida na variável de ambiente da sessão. |
| 30/11/2026 | Validação de modelos na NVIDIA NIM | Testou via `curl` quais modelos respondem com HTTP 200. Modelos ativos com a chave: `moonshotai/kimi-k3.1-pro`, `mistralai/mistral-large-4-1t-a52b`, `nvidia/nemotron-3.5-super-vl-120b-a12b`, `nvidia/nemotron-3-ultra-550b-a55b`. |
| 30/11/2026 | Delegação da Fase 1 | Dividiu a Fase 1 em 4 entregas e delegou ao @back, aguardando conclusão de cada uma antes de avançar. |
| 30/11/2026 | Criação deste registro | `ENTREGAS.md` com o que cada agente fez e data correspondente. |

**Status:** Aguardando continuação (Entrega 4 do @back, depois @front e @teste).

---

## @back — Back-end (API, banco, matching, e-mail, admin)

### Entrega 1 — Projeto + Prisma + parsePrazo + /api/sync ✅

| Data | Atividade | Detalhes |
|------|-----------|----------|
| 30/11/2026 | Inicialização do projeto Next.js | Next.js (App Router) + TypeScript + Tailwind + Prisma + SQLite (dev). Dependências instaladas, Prisma client gerado, `src/lib/prisma.ts`, `.env.example`. |
| 30/11/2026 | Criação do `schema.prisma` | Tabelas: `Edital`, `Ideia`, `Match`, `EmailEnviado`. Ajustes para SQLite: `requisitos` e `pontosAConfirmar` como `String` (JSON serializado), `status` como `String` (SQLite não suporta `Json` nem `enum` do Prisma). |
| 30/11/2026 | Implementação de `parsePrazo(texto, dataColeta)` | `src/lib/parsePrazo.ts`. Todos os 8 casos obrigatórios validados: "não informado", "incerto", "15/04/2026 17:00", "De 3 de fevereiro de 2026 até 11 de março de 2026", "02 de outubro de 2026", "10/12/25 a 27/02/26", "Até às 17h do dia 31 de agosto de 2026", "13/02". |
| 30/11/2026 | Implementação de `POST /api/sync` | Protegido por `CRON_SECRET`. Baixa o JSON do GitHub, aplica `parsePrazo`, faz upsert por `id`. Retorna `{ ok, total, criados, atualizados }`. Testado com 78 editais: 12 ABERTO, 26 SEM_PRAZO, 40 ENCERRADO. |

### Entrega 2 — GET /api/editais e POST /api/ideias ✅

| Data | Atividade | Detalhes |
|------|-----------|----------|
| 30/11/2026 | Implementação de `GET /api/editais` | Lista editais (padrão: ABERTO e SEM_PRAZO). Filtros: `orgao`, `q`, `status`. |
| 30/11/2026 | Implementação de `GET /api/editais/[id]` | Detalhe completo por id. 404 se não encontrado. |
| 30/11/2026 | Implementação de `POST /api/ideias` | Validação com Zod (nome, email, telefone, tipoProponente, título, descricao mín. 200 chars, área, estágio, cidade/UF, consentimentoLgpd obrigatório). Salva ideia com `statusComercial` default "novo". Resposta não expõe email/telefone (LGPD). |
| 30/11/2026 | Esqueleto de proteção admin | `src/lib/admin-auth.ts` e wrapper `comAuthAdmin`. Rotas `/api/admin/*` retornam 401 sem login (login completo fica para Entrega 4). |

### Entrega 3 — Matching com NVIDIA NIM + e-mail Resend ✅

| Data | Atividade | Detalhes |
|------|-----------|----------|
| 30/11/2026 | Implementação de `src/lib/nvidia-matching.ts` | Pré-filtro por público-alvo/tipo de proponente; chamada à NVIDIA NIM com saída JSON estrito (`nota`, `classificacao`, `justificativa`, `pontosAConfirmar`); salvamento de `Match` (único por ideiaId+editalId). |
| 30/11/2026 | Implementação de `src/lib/resend-email.ts` | E-mail para classificacao ALTA e MEDIA, máx. 150 palavras, link de descadastro, dedup via `EmailEnviado`. |
| 30/11/2026 | Implementação de `GET /api/descadastro` | Endpoint de descadastro por `matchId`. |
| 30/11/2026 | Integração em `POST /api/ideias` | Após salvar ideia, roda matching contra editais elegíveis e envia e-mails (respeitando dedup). Retorna `matches` com `totalMatches` e `matchesComEmail`. |
| 30/11/2026 | Validação de build | `tsc --noEmit` limpo, `next build` bem-sucedido, servidor rodando na porta 3000. |

### Pendências do @back

| Data | Atividade pendente | Detalhes |
|------|-------------------|----------|
| — | Nenhuma | Entrega 4 concluída (veja abaixo). |

### Entrega 4 — Login admin + rotas protegidas + LGPD ✅

| Data | Atividade | Detalhes |
|------|-----------|----------|
| 01/12/2026 | Separação de dados pessoais (LGPD) | `schema.prisma`: novo modelo `DadosPessoais` (id, ideiaId @unique, cpf?, nome, email, telefone, criadaEm); `Ideia` sem nome/email/telefone/cpf, mantendo id, tipoProponente, titulo, descricao, area, estagio, cidadeUf, consentimentoLgpd (obrigatório), criadaEm, statusComercial (default "novo"). `Edital`, `Match`, `EmailEnviado` inalterados. `npx prisma db push` aplicado. |
| 01/12/2026 | Login de admin + proteção /api/admin/* | `POST /api/admin/login` valida email/senha contra `ADMIN_EMAIL`/`ADMIN_PASSWORD` e emite JWT (`jose`, assinado com `NEXTAUTH_SECRET`, 24h), retornando token no corpo e cookie HttpOnly `editaisxideias_admin_token`. Wrapper `comAuthAdmin` valida JWT via header `Authorization: Bearer` ou cookie; sem login → 401. |
| 01/12/2026 | Rotas admin protegidas | `GET /api/admin/ideias`, `GET /api/admin/editais`, `GET /api/admin/matches`, `GET /api/admin/emails` — todas protegidas por `comAuthAdmin`. |
| 01/12/2026 | POST /api/ideias atualizado | Aceita `cpf` opcional. Salva dados pessoais em `DadosPessoais` (vinculado 1:1 via `ideiaId`) e dados da ideia sem pessoais em `Ideia`. Mantém validação Zod + `consentimentoLgpd` obrigatório. Resposta pública não expõe nome/email/telefone/cpf. E-mail de matching usa dados de `DadosPessoais`. |
| 01/12/2026 | Direito ao esquecimento (LGPD) | `DELETE /api/ideias/[id]/dados-pessoais` protegido por login admin; remove `DadosPessoais` da ideia, mantendo a ideia anonimizada. Log de auditoria no console. |
| 01/12/2026 | Variáveis de ambiente | `.env.example` já contêm `ADMIN_EMAIL` e `ADMIN_PASSWORD`. |
| 01/12/2026 | Testes funcionais | `tsc --noEmit` limpo; `next build` bem-sucedido; curl valida login, 401 sem login, 200 com Bearer/cookie, criação de ideia com/sem cpf, resposta sem dados pessoais, remoção de dados pessoais. |

---

## @juriz — Estratégia e planejamento

| Data | Atividade | Detalhes |
|------|-----------|----------|
| 30/11/2026 | Análise estratégica completa (7 eixos) | Modelo de negócio, LGPD, qualidade dos dados, UX, validação do matching, riscos da fonte externa, diferenciais competitivos, roadmap 0–90 dias. Veja `JURIZ.md`. |
| 30/11/2026 | Refinamento com modelo 10–15% success fee | Viabilidade financeira, prioridade de produto (front pode esperar), estrutura de comissão interna, cláusulas contratuais, risco de caixa longo, métricas reais, recomendação: validar 3 deals-piloto antes de mais código. Veja `JURIZ.md`. |

---

## @front — Front-end (páginas, formulários, responsividade) ✅

| Data | Atividade | Detalhes |
|------|-----------|----------|
| 01/12/2026 | Todas as páginas implementadas | Home, /editais, /editais/[id], /cadastrar-ideia (+ confirmação), /admin (+ login), /privacidade. Build Next.js bem-sucedido sem erros de TypeScript. |

**Páginas criadas (Fase 2):**
1. Home (`src/app/page.tsx`) — header fixo, hero, faixa Como funciona em 3 passos, prévia dos editais, rodapé
2. `/editais` (`src/app/editais/page.tsx`) — busca, filtros por órgão/status, cards, estados loading/vazio/erro
3. `/editais/[id]` (`src/app/editais/[id]/page.tsx`) — detalhe completo, botão "Tenho uma ideia para este edital"
4. `/cadastrar-ideia` (`src/app/cadastrar-ideia/page.tsx`) — formulário completo com validação, tela de confirmação
5. `/admin` (`src/app/admin/page.tsx`) — ideias, editais, matches, e-mails, status comercial, login/logout
6. `/admin/login` (`src/app/admin/login/page.tsx`) — login simples admin
7. `/privacidade` (`src/app/privacidade/page.tsx`) — política de privacidade LGPD

**Componentes reutilizáveis:** CardEdital, SeloStatus, Filtros, BotaoCTA, Input, CheckboxLGPD

**Identidade visual aplicada:** cores --bg #0A0F14, --surface #0F3D3E, --primary #2E6F73, --soft #7F8A9B, --text #EADCC8, --cta #C6601F. Títulos serifados (Fraunces), corpo sem serifa (Inter). Mobile primeiro.

**LGPD no front:** checkbox LGPD obrigatório, dados pessoais não expostos em rotas públicas, link para política de privacidade.

---

## @teste — Testes e QA

| Data | Atividade | Detalhes |
|------|-----------|----------|
| — | Não iniciado | Aguardando conclusão da Fase 1 pelo @back e Fase 2 pelo @front. |

**Testes a executar (Fase 3):**
1. Testes unitários (vitest) de `parsePrazo` com os 8 casos reais
2. Testes da API: criar ideia válida/inválida, listar editais com filtros, dedup de e-mail por par ideia+edital
3. Teste de fumaça: home, /editais, detalhe, cadastro e confirmação carregam sem erro
4. Checagens: checkbox LGPD obrigatório, rotas admin sem login retornam 401, nenhum dado de ideia em rota pública, contraste do botão laranja

---

## Resumo do status geral (30/11/2026)

| Fase | Agente | Status |
|------|--------|--------|
| Fase 1 — Entrega 1 | @back | ✅ Concluída |
| Fase 1 — Entrega 2 | @back | ✅ Concluída |
| Fase 1 — Entrega 3 | @back | ✅ Concluída |
| Fase 1 — Entrega 4 | @back | ⏳ Pendente |
| Fase 2 — Front-end | @front | ⏳ Não iniciado |
| Fase 3 — Testes | @teste | ⏳ Não iniciado |
| Fase 4 — Coordenação final | @coordenador | ⏳ Pendente |

**Como rodar localmente:**
```bash
cd /home/joao/programas/Sites/Site-editaisXideias
cp .env.example .env          # preencher NVIDIA_API_KEY, RESEND_API_KEY, CRON_SECRET, etc.
npx prisma db push            # criar tabelas SQLite
npm run dev                   # http://localhost:3000
# Popular editais:
curl -X POST "http://localhost:3000/api/sync?secret=$CRON_SECRET"
```
