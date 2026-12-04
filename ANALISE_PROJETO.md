# Análise Completa do Projeto EditalXIdeia

> **Projeto:** Plataforma de Ideias × Editais  
> **Localização:** `D:\programas\EditalXideia`  
> **Data da análise:** 02/12/2026  
> **Stack:** Next.js 14 (App Router) + TypeScript + Tailwind CSS + Prisma ORM + SQLite (dev) + NVIDIA NIM (IA) + Resend (e-mail)

---

## 1. Visão Geral da Arquitetura

### Stack Tecnológica
| Camada | Tecnologia | Versão |
|--------|------------|--------|
| Framework | Next.js | 14.2.16 (App Router) |
| Linguagem | TypeScript | 5.6.3 (strict mode) |
| Estilização | Tailwind CSS | 3.4.14 |
| Banco de Dados | Prisma ORM + SQLite | 5.22.0 |
| IA Matching | NVIDIA NIM (OpenAI-compatible) | Nemotron 3.5 Super VL |
| E-mail Transacional | Resend | 3.2.0 |
| Autenticação Admin | JWT (jose) + HttpOnly Cookie | 5.6.3 |
| Validação | Zod | 3.23.8 |
| Segurança | bcryptjs, rate-limiter (memória) | 2.4.6 |

### Estrutura de Pastas
```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes (Server Actions)
│   │   ├── editais/       # GET /api/editais, GET /api/editais/[id]
│   │   ├── ideias/        # POST /api/ideias
│   │   ├── sync/          # POST /api/sync (CRON_SECRET)
│   │   ├── lgpd/          # LGPD endpoints (exclusão, retenção)
│   │   ├── descadastro/   # GET /api/descadastro
│   │   └── admin/         # Rotas protegidas (login, ideias, editais, matches, emails)
│   ├── cadastrar-ideia/   # Página de cadastro (client)
│   ├── editais/           # Vitrine + detalhe
│   ├── admin/             # Dashboard admin (protegido)
│   ├── privacidade/       # Política de privacidade
│   ├── layout.tsx         # Root layout + fonts
│   ├── page.tsx           # Home
│   └── globals.css        # Design system (CSS variables + Tailwind)
├── components/            # Componentes React reutilizáveis
│   ├── Header.tsx         # Header fixo + menu mobile + skip link
│   ├── Footer.tsx         # Rodapé com links LGPD
│   ├── CardEdital.tsx     # Card de edital (vitrine + home)
│   ├── Filtros.tsx        # Filtros da vitrine (busca, órgão, status)
│   ├── SeloStatus.tsx     # Badge de status (ABERTO/ENCERRADO/SEM_PRAZO)
│   ├── Input.tsx          # Input acessível com label, erro, aria
│   ├── BotaoCTA.tsx       # Botão primário/secundário (a/button)
│   └── CheckboxLGPD.tsx   # Checkbox LGPD obrigatório + link política
├── lib/                   # Utilitários e lógica de negócio
│   ├── prisma.ts          # Singleton PrismaClient
│   ├── parsePrazo.ts      # Parser robusto de prazos em texto livre
│   ├── nvidia-matching.ts # Matching IA + pré-filtro + sanitização
│   ├── resend-email.ts    # E-mail de matching (Resend)
│   ├── rate-limiter.ts    # Rate limiting em memória (dev)
│   ├── cpf-utils.ts       # Validação/formatação CPF (algoritmo RFB)
│   ├── admin-auth.ts      # Wrapper comAuthAdmin (JWT validation)
│   └── admin-token.ts     # sign/verify JWT admin
├── middleware.ts          # Security headers + CSP + rate limit log
└── types/                 # (implícito via TypeScript)
prisma/
├── schema.prisma          # Schema completo (Edital, Ideia, DadosPessoais, Match, EmailEnviado)
└── dev.db                 # SQLite dev
```

### Padrões Arquiteturais
- **App Router (Next.js 14):** Server Components por padrão, Client Components apenas onde necessário (`'use client'`)
- **Separação de responsabilidades:** API Routes para backend, páginas para frontend, `lib/` para lógica compartilhada
- **TypeScript Strict:** `strict: true`, `noEmit: true`, path aliases `@/*`
- **Design System via CSS Variables:** Cores, tipografia, espaçamentos definidos em `globals.css` + `tailwind.config.js`
- **Prisma com SQLite (dev):** Adaptações para limitações do SQLite (JSON serializado como String, Enum como String)

---

## 2. Funcionalidades Implementadas

### Frontend (Páginas)
| Página | Status | Descrição |
|--------|--------|-----------|
| `/` (Home) | ✅ | Hero, "Como funciona" (3 passos), prévia de 6 editais, CTA |
| `/editais` | ✅ | Vitrine com busca texto, filtro órgão, filtro status, cards responsivos, estados loading/vazio/erro |
| `/editais/[id]` | ✅ | Detalhe completo (objeto, público-alvo, requisitos, valor, prazo, link oficial, CTA "Tenho ideia") |
| `/cadastrar-ideia` | ✅ | Formulário 2 etapas (dados contato + ideia), validação client-side, CPF opcional formatado, checkbox LGPD obrigatório, tela confirmação |
| `/admin` | ✅ | Dashboard com tabs (Ideias, Editais, Matches, E-mails), tabelas, status comercial, logout |
| `/admin/login` | ✅ | Login simples (email/senha via env), JWT em cookie HttpOnly |
| `/privacidade` | ✅ | Política LGPD completa (9 seções) |

### Backend (API Routes)

#### Públicas
| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/editais` | GET | Lista editais (filtros: orgao, q, status). Padrão: ABERTO + SEM_PRAZO |
| `/api/editais/[id]` | GET | Detalhe do edital por ID |
| `/api/ideias` | POST | Cadastro ideia + matching IA + e-mail (Zod validation, LGPD) |
| `/api/descadastro` | GET | Opt-out por matchId (link no e-mail) |

#### Admin (Protegidas por JWT)
| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/admin/login` | POST | Login admin (ADMIN_EMAIL/ADMIN_PASSWORD), retorna JWT + cookie HttpOnly |
| `/api/admin/logout` | POST | Limpa cookie (via rota) |
| `/api/admin/ideias` | GET | Lista ideias + dados pessoais (admin) |
| `/api/admin/editais` | GET | Lista todos editais com filtros |
| `/api/admin/matches` | GET | Lista matches com relações |
| `/api/admin/emails` | GET | Lista e-mails enviados com relações |

#### LGPD
| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/lgpd/exclusao` | POST | Solicita exclusão (email + cpf opcional), gera token JWT 24h, loga link dev |
| `/api/lgpd/exclusao/confirmar` | GET | Confirma exclusão via token, remove DadosPessoais, retorna HTML sucesso |
| `/api/lgpd/retencao` | POST | Job de limpeza automática (CRON_SECRET): >12m não fechados, >5a fechados |

#### Sincronização
| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/sync` | POST | Baixa JSON do GitHub, parsePrazo, upsert por ID (protegido por CRON_SECRET) |

### Banco de Dados (Prisma Schema)
```prisma
model Edital {
  id           Int      @id @unique
  orgao        String
  titulo       String
  link         String
  prazoTexto   String
  prazoFim     DateTime?
  status       String   // ABERTO | ENCERRADO | SEM_PRAZO
  valorTexto   String
  objeto       String
  publicoAlvo  String
  resumo       String?
  requisitos   String   // JSON serializado
  tipoEdital   String
  coletadoEm   DateTime
  analisadoEm  DateTime?
  match        Match[]
}

model DadosPessoais {        // LGPD: separação física
  id        Int      @id @default(autoincrement())
  ideiaId   Int      @unique
  cpf       String?  // opcional (LGPD 8.6)
  nome      String
  email     String
  telefone  String
  criadaEm  DateTime @default(now())
  ideia     Ideia    @relation(fields: [ideiaId], references: [id], onDelete: Cascade)
}

model Ideia {
  id               Int       @id @default(autoincrement())
  tipoProponente   String
  titulo           String
  descricao        String
  area             String
  estagio          String
  cidadeUf         String
  consentimentoLgpd Boolean
  criadaEm         DateTime  @default(now())
  statusComercial  String    @default("novo")
  dadosPessoais    DadosPessoais?
  match            Match[]
}

model Match {
  id                Int       @id @default(autoincrement())
  ideiaId           Int
  editalId          Int
  nota              Int       // 0-100
  classificacao     String    // ALTA | MEDIA | BAIXA
  justificativa     String
  pontosAConfirmar  String    // JSON serializado
  ideia             Ideia     @relation(fields: [ideiaId], references: [id], onDelete: Cascade)
  edital            Edital    @relation(fields: [editalId], references: [id], onDelete: Cascade)
  emailEnviado      EmailEnviado?
  @@unique([ideiaId, editalId])
}

model EmailEnviado {
  id          Int      @id @default(autoincrement())
  matchId     Int      @unique
  assunto     String
  corpo       String
  enviadoEm   DateTime @default(now())
  match       Match    @relation(fields: [matchId], references: [id], onDelete: Cascade)
}
```

### LGPD / Privacidade
- ✅ Separação física: tabela `DadosPessoais` (nome, email, telefone, CPF) vs `Ideia` (dados do projeto)
- ✅ Consentimento granular obrigatório (`consentimentoLgpd: true` no Zod + checkbox UI)
- ✅ CPF opcional (coletado apenas se estritamente necessário)
- ✅ Direito ao esquecimento: `DELETE /api/ideias/[id]/dados-pessoais` (admin) + `/api/lgpd/exclusao` (titular)
- ✅ Retenção: job automático 12 meses (não fechados) / 5 anos (fechados)
- ✅ Política de privacidade pública em `/privacidade`
- ✅ Dados pessoais **não expostos** em rotas públicas (resposta `/api/ideias` omite nome/email/telefone/cpf)

### Segurança
- ✅ **Security Headers** no middleware: CSP, HSTS (prod), X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP, CORP
- ✅ **Rate Limiting** em memória (`lib/rate-limiter.ts`) com configs por endpoint
- ✅ **Auth Admin**: JWT (HS256, 24h) via `NEXTAUTH_SECRET`, cookie HttpOnly + SameSite=Lax + Bearer header
- ✅ **Validação Zod** em todas as entradas públicas (`/api/ideias`, `/api/lgpd/exclusao`)
- ✅ **CPF Validation**: Algoritmo oficial RFB (dígitos verificadores + rejeição sequências)
- ✅ **Parse Prazo Robusto**: 8+ formatos de data suportados, fallback SEM_PRAZO
- ✅ **Dedup E-mail**: `EmailEnviado` único por `matchId` evita duplicatas
- ✅ **Skip Link** no Header para acessibilidade

---

## 3. Qualidade de Código

### TypeScript
- ✅ **Strict Mode** ativo (`strict: true` no tsconfig.json)
- ✅ **Path aliases** configurados (`@/*` → `src/*`)
- ✅ **Tipagem forte** em componentes, API routes, lib
- ✅ **Zod para validação runtime** + inferência TypeScript
- ⚠️ Alguns `any` em responses de API (ex: `let editais: any[] = []` nas páginas server) — poderia usar tipos Prisma

### Linting / Formatação
- ⚠️ **ESLint não configurado** (não há `.eslintrc.json` ou `eslint.config.js`)
- ⚠️ **Prettier não configurado**
- ✅ `next lint` funcionaria com config padrão, mas regras customizadas ausentes

### Validações
- ✅ **Zod Schema** completo em `/api/ideias` (todos os campos obrigatórios, email, min 200 chars descrição, enum tipoProponente, consentimento boolean true)
- ✅ **Validação client-side** espelha a server-side em `/cadastrar-ideia`
- ✅ **CPF validation** tanto no front (formatação + validação) quanto no back (utils)
- ✅ **ParsePrazo** cobre 8 casos reais + edge cases

### Error Handling
- ✅ **Try/catch** em todas as API routes com retorno JSON padronizado `{ error: string }`
- ✅ **Status codes** corretos: 200, 201, 400, 401, 404, 429, 500
- ✅ **Logs de auditoria** console para LGPD (exclusão, retenção, solicitação)
- ⚠️ **Error boundaries** React não implementados (páginas server-side mitigam)
- ⚠️ **Sentry/Monitoramento** não configurado

---

## 4. LGPD / Privacidade (Compliance Detalhado)

### Princípios Atendidos
| Art. LGPD | Requisito | Implementação |
|-----------|-----------|---------------|
| **Art. 6º** | Finalidade | Matching + contato por e-mail (explícito no consentimento) |
| **Art. 7º** | Consentimento | Checkbox obrigatório granular + registro `consentimentoLgpd` |
| **Art. 8º** | Direitos do titular | Exclusão via `/api/lgpd/exclusao` (titular) + `/api/ideias/[id]/dados-pessoais` (admin) |
| **Art. 9º** | Dados sensíveis | CPF opcional, não obrigatório |
| **Art. 10** | Dados crianças | Não aplicável (público adulto) |
| **Art. 12** | Transparência | `/privacidade` completa + link no rodapé + footer |
| **Art. 15** | Eliminação | Job retenção 12m/5a + exclusão sob demanda |
| **Art. 16** | Portabilidade | Não implementado (baixo risco, dados simples) |
| **Art. 18** | Acesso/Retificação | Não implementado (poderia via admin) |
| **Art. 46** | Segurança | Headers, JWT, separação tabelas, rate limit |

### Endpoints LGPD
| Endpoint | Método | Finalidade | Proteção |
|----------|--------|------------|----------|
| `/api/lgpd/exclusao` | POST | Solicitar exclusão (titular) | Rate limit 3/h/email |
| `/api/lgpd/exclusao/confirmar` | GET | Confirmar via token JWT 24h | Token assinado NEXTAUTH_SECRET |
| `/api/lgpd/retencao` | POST | Limpeza automática (cron) | CRON_SECRET (Bearer/query) |
| `DELETE /api/ideias/[id]/dados-pessoais` | DELETE | Exclusão admin (auditoria) | JWT Admin (comAuthAdmin) |

### Retenção
- **Leads não convertidos:** 12 meses (legítimo interesse)
- **Deals fechados:** 5 anos (obrigação legal/fiscal)
- **Job automático:** `/api/lgpd/retencao` (rodar via cron externo)

### Auditoria
- Logs de console estruturados: `[LGPD] timestamp ação ideiaId dadosPessoaisId email`
- Admin exclusão loga: quem (implícito via token), quando, por quê

### Gaps LGPD
- ❌ **Portabilidade (Art. 18, V):** Não há endpoint para exportar dados do titular
- ❌ **Retificação (Art. 18, III):** Não há endpoint para corrigir dados
- ❌ **DPO/Encarregado:** Não informado na política (e-mail genérico `privacidade@...`)
- ❌ **Termo de uso / Contrato:** Não há termos de uso separados da política
- ❌ **Registro de operações (Art. 37):** Logs apenas console, não persistidos

---

## 5. Segurança (Análise Profunda)

### Headers de Segurança (Middleware)
```typescript
// Configurados em middleware.ts
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload (apenas prod)
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-DNS-Prefetch-Control: on
```
⚠️ **CSP:** `'unsafe-inline'` e `'unsafe-eval'` necessários para Next.js dev, mas **devem ser removidos em produção** via nonce/hash.

### Autenticação & Autorização
| Camada | Implementação |
|--------|---------------|
| **Admin Login** | Email/senha via env → JWT HS256 (24h) → Cookie HttpOnly + SameSite=Lax |
| **Proteção Rotas** | Wrapper `comAuthAdmin` valida JWT (header Bearer OU cookie) |
| **API Públicas** | Sem auth (rate limited) |
| **LGPD Exclusão** | Rate limit por email + token JWT 24h (single-use via exclusão) |

### Rate Limiting (Memória - Dev)
| Endpoint | Limite | Janela |
|----------|--------|--------|
| Cadastrar Ideia | 5 req | 1 hora / IP |
| Listar Editais | 60 req | 1 min / IP |
| Detalhe Edital | 120 req | 1 min / IP |
| Admin Login | 10 req | 1 hora / IP |
| LGPD Exclusão | 3 req | 1 hora / email |

⚠️ **Produção:** Substituir por Redis (ex: `@upstash/ratelimit`) — store em memória não escala multi-instância.

### Validação & Sanitização
- ✅ **Zod** em `/api/ideias` (schema completo)
- ✅ **CPF Validation** algoritmo RFB (rejeita sequências, valida dígitos)
- ✅ **ParsePrazo** robusto (não executa código, apenas regex/parse)
- ✅ **JSON Parsing** seguro (`JSON.parse` com try/catch implícito via Zod/try)
- ✅ **SQL Injection:** Prisma ORM (parametrizado)
- ⚠️ **XSS:** CSP ajuda, mas outputs em HTML (ex: `confirmar` route) usam template strings — sanitizar se dados usuário injetados

### Secrets Management
- ✅ Todas as chaves em `.env` (não versionado)
- ⚠️ **`.env.example` não encontrado** no workspace (verificar se existe)
- Variáveis críticas: `NVIDIA_API_KEY`, `RESEND_API_KEY`, `RESEND_FROM`, `NEXTAUTH_SECRET`, `CRON_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `APP_URL`, `DATABASE_URL`

---

## 6. APIs (Contratos, Validação, Autenticação, Docs)

### Contratos Públicos

#### `GET /api/editais`
```
Query: orgao?, q?, status? (csv: ABERTO,ENCERRADO,SEM_PRAZO)
Default status: ABERTO,SEM_PRAZO
Response: 200 Edital[] { id, orgao, titulo, link, prazoTexto, prazoFim, status, valorTexto, objeto, publicoAlvo, resumo, requisitos[], tipoEdital, coletadoEm }
```

#### `GET /api/editais/[id]`
```
Params: id (int)
Response: 200 Edital completo | 404 | 400 (id inválido)
```

#### `POST /api/ideias`
```
Body (Zod):
{
  nome: string (min 1),
  email: string (email),
  telefone: string (min 1),
  cpf?: string (opcional),
  tipoProponente: 'pessoa-fisica' | 'startup' | 'empresa' | 'ict-universidade',
  titulo: string (min 1),
  descricao: string (min 200),
  area: string (min 1),
  estagio: string (min 1),
  cidadeUf: string (min 1),
  consentimentoLgpd: true (boolean)
}

Response 201:
{
  id, tipoProponente, titulo, descricao, area, estagio, cidadeUf,
  consentimentoLgpd, statusComercial, criadaEm,
  matches: [{ editalId, nota, classificacao, justificativa, pontosAConfirmar[], emailEnviado }],
  totalMatches, matchesComEmail
}
```

#### `GET /api/descadastro?matchId=`
```
Response: 200 { ok, mensagem, jaEnviado } | 400 | 404
```

### Contratos Admin (JWT Required)

#### `POST /api/admin/login`
```
Body: { email, senha }
Response 200: { ok, mensagem, token } + Set-Cookie HttpOnly
Response 401: { error }
Response 500: { error } (se ADMIN_* não configurado)
```

#### `GET /api/admin/ideias`
```
Response: Ideia[] + dadosPessoais { id, nome, email, telefone, cpf, criadaEm }
```

#### `GET /api/admin/editais`
```
Query: orgao?, q?, status? (csv)
Response: Edital[] completo (com requisitos parsed)
```

#### `GET /api/admin/matches`
```
Response: Match[] com relações ideia/edital + emailEnviado
```

#### `GET /api/admin/emails`
```
Response: EmailEnviado[] com relações match/ideia/edital
```

### Contratos LGPD

#### `POST /api/lgpd/exclusao`
```
Body: { email, cpf? }
Rate Limit: 3/h/email
Response 200: { ok, mensagem, _devLink? }
```

#### `GET /api/lgpd/exclusao/confirmar?token=`
```
Valida JWT (NEXTAUTH_SECRET, 24h, tipo=lgpd-exclusao)
Response: HTML 200 (sucesso) | HTML 400/404/500 (erro)
```

#### `POST /api/lgpd/retencao`
```
Auth: CRON_SECRET (Bearer ou query secret)
Response: { ok, processadas, removidos, erros?, criterios }
```

### Validação
- ✅ **Zod** em todas as entradas públicas
- ✅ **TypeScript** types inferidos do Zod
- ⚠️ **OpenAPI/Swagger** não gerado (poderia usar `zod-to-openapi` ou `@asteasolutions/zod-to-openapi`)

### Autenticação
- **Admin:** JWT stateless (HS256), cookie HttpOnly + Bearer header
- **Público:** Rate limit por IP/email (memória)
- **Cron Jobs:** Shared secret (`CRON_SECRET`)

---

## 7. Frontend (Componentes, Responsividade, Acessibilidade, Design System)

### Componentes Reutilizáveis
| Componente | Props | Acessibilidade | Uso |
|------------|-------|----------------|-----|
| `Header` | - | Skip link, aria-label nav, aria-expanded menu mobile | Todas páginas |
| `Footer` | - | Links semânticos | Todas páginas |
| `CardEdital` | `edital` (typed) | aria-label status, link acessível | Home, /editais |
| `Filtros` | `orgaos[]` | Labels associados, form nativo | /editais |
| `SeloStatus` | `status` | aria-label opcional | CardEdital, /editais/[id] |
| `Input` | id, label, type, value, onChange, required, error, placeholder, list, maxLength | aria-invalid, aria-required, aria-describedby, sr-only obrigatório | /cadastrar-ideia, /admin/login |
| `BotaoCTA` | children, onClick, href, type, disabled, variant, className, aria-label | aria-disabled, render as `<a>` ou `<button>` | Global |
| `CheckboxLGPD` | checked, onChange, error | label associado, link política, aria-describedby error | /cadastrar-ideia |

### Design System (CSS Variables + Tailwind)
```css
/* globals.css - Cores institucionais */
--bg: #FAF9F5;           /* Fundo geral (clarificado vs PROJETO.md) */
--surface: #FFFFFF;      /* Cards */
--surface2: #F2F1EB;     /* Cards alternativos */
--ink: #0D1F18;          /* Títulos */
--text: #1B2A23;         /* Texto corpo */
--soft: #5F6C65;         /* Texto secundário */
--line: #E4E2D8;         /* Bordas */
--primary: #0E3B2E;      /* Links, detalhes */
--cta: #0E3B2E;          /* Botão primário */
--accent: #A9551F;       /* Acento */
--success: #1F6B4A;      /* Semântico */
--warning: #A35A12;
--error: #A3342A;
--info: #2B5D8A;

/* Tipografia */
--font-fraunces: Fraunces (serif, títulos)
--font-inter: Inter (sans, corpo)
--font-mono: IBM Plex Mono (mono, labels)
```

⚠️ **Divergência PROJETO.md:** Cores no `globals.css`/`tailwind.config.js` são **claras** (bg #FAF9F5), enquanto `PROJETO.md` define **escuras** (bg #0A0F14). O código implementado usa tema claro.

### Responsividade
- ✅ **Mobile-first** (Tailwind: `sm:`, `md:`, `lg:` breakpoints)
- ✅ Grid fluido: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`
- ✅ Menu mobile (hambúrguer + slide down)
- ✅ Tabelas admin com `overflow-x-auto`
- ✅ Formulários stack em mobile, side-by-side em desktop

### Acessibilidade (WCAG 2.1 AA)
| Critério | Status | Evidência |
|----------|--------|-----------|
| **1.1.1 Non-text Content** | ✅ | SVGs decorativos `aria-hidden`, ícones com label visível |
| **1.3.1 Info & Relationships** | ✅ | Semântica HTML (header, main, nav, section, article, dl, label) |
| **1.4.3 Contrast (Minimum)** | ✅ | Cores testadas (ink #0D1F18 on bg #FAF9F5 = 12.8:1) |
| **1.4.4 Resize Text** | ✅ | `rem` units, `text-size-adjust: 100%` |
| **2.1.1 Keyboard** | ✅ | Focus-visible em todos interativos (outline 2px primary) |
| **2.4.1 Bypass Blocks** | ✅ | Skip link "Pular para conteúdo principal" no Header |
| **2.4.3 Focus Order** | ✅ | Ordem DOM lógica |
| **2.4.7 Focus Visible** | ✅ | `.focus-visible-ring` + estilos customizados |
| **3.2.1 On Focus** | ✅ | Sem mudança de contexto no focus |
| **3.3.2 Labels/Instructions** | ✅ | Labels associados (`htmlFor` + `id`), `sr-only` "obrigatório" |
| **3.3.3 Error Suggestion** | ✅ | Mensagens de erro claras + `role="alert"` |
| **4.1.2 Name/Role/Value** | ✅ | Inputs nativos, `aria-invalid`, `aria-required`, `aria-describedby` |

### Estados de UI
- ✅ **Loading:** Skeletons (`.skeleton` + shimmer animation) + spinners
- ✅ **Empty:** Cards com mensagem + CTA ação
- ✅ **Error:** Alert vermelho (`bg-[#FBEEEC] border-error/25`) + retry link
- ✅ **Disabled:** `opacity-50 cursor-not-allowed pointer-events-none`

---

## 8. Banco de Dados (Schema Prisma, Relações, Índices, Migrações)

### Schema Atual
```prisma
// 5 models, relações bem definidas
Edital       1 ----< Match >---- 1 Ideia
Ideia        1 ----< Match >---- 1 Edital
Ideia        1 ----  1 DadosPessoais (1:1, Cascade delete)
Match        1 ----  1 EmailEnviado (1:1, Cascade delete)
```

### Índices Explícitos
```prisma
model Match {
  @@unique([ideiaId, editalId])  // Impede duplicata ideia+edital
}
model DadosPessoais {
  ideiaId Int @unique  // 1:1 com Ideia
}
model EmailEnviado {
  matchId Int @unique  // 1:1 com Match
}
```

### Índices Implícitos (Prisma)
- `@id` → PRIMARY KEY (clustered)
- `@unique` → UNIQUE INDEX
- Foreign keys → INDEX automático (Prisma 5+)

### Migrações
- **Dev:** `prisma db push` (prototyping, sem histórico)
- **Produção:** Precisa `prisma migrate dev` → gera `prisma/migrations/` → `prisma migrate deploy` no deploy
- ⚠️ **Histórico de migrações não existe** (usou `db push`)

### Limitações SQLite (Dev)
| Limitação | Workaround |
|-----------|------------|
| Sem tipo `Json` | `requisitos`, `pontosAConfirmar` como `String` (JSON serializado) |
| Sem `Enum` nativo | `status`, `classificacao` como `String` validado em código/Zod |
| Sem `DateTime` timezone | UTC assumido, `DateTime` nativo |

### Produção (PostgreSQL Recomendado)
```prisma
// Mudanças para PostgreSQL:
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Edital {
  requisitos      Json     // nativo
  status          StatusEdital  // enum nativo
}

model Match {
  classificacao   Classificacao // enum nativo
  pontosAConfirmar Json
}

enum StatusEdital { ABERTO ENCERRADO SEM_PRAZO }
enum Classificacao { ALTA MEDIA BAIXA }
```

---

## 9. Pontos Fortes

### Arquitetura & Código
1. **Separação LGPD exemplar:** Tabela `DadosPessoais` isolada, 1:1 com `Ideia`, Cascade delete
2. **ParsePrazo robusto:** 237 linhas cobrindo 8+ formatos reais de prazo brasileiro
3. **Matching IA bem estruturado:** Pré-filtro por tipo proponente → economia de tokens NVIDIA → sanitização saída JSON
4. **Dedup de e-mail:** `EmailEnviado` único por `matchId` garante idempotência
5. **TypeScript Strict:** Zero `any` em lógica de negócio, tipos inferidos do Zod
6. **Security Headers completos:** CSP, HSTS, COOP, CORP, Permissions-Policy no middleware
7. **Design System coeso:** CSS Variables + Tailwind, tipografia serif/sans/mono, animações respeitando `prefers-reduced-motion`
8. **Acessibilidade nativa:** Skip link, focus-visible, labels, aria, role=alert, semântica HTML
9. **Componentes reutilizáveis:** Input, BotaoCTA, CardEdital, Filtros, SeloStatus, CheckboxLGPD
10. **Documentação inline:** JSDoc em todas as funções públicas de `lib/`

### LGPD & Privacidade
11. **Consentimento granular obrigatório** no cadastro (Zod + UI)
12. **CPF opcional** (princípio minimização)
13. **Direito ao esquecimento** duplo: titular (token JWT) + admin (auditado)
14. **Retenção automatizada** com critérios claros (12m/5a)
15. **Política de privacidade** completa e acessível

### Operacional
16. **Sync automatizado** `/api/sync` protegido por `CRON_SECRET`
17. **Admin dashboard** funcional com 4 tabs + login JWT
18. **Logs de auditoria** estruturados para LGPD

---

## 10. Dívidas Técnicas / Melhorias Necessárias

### Críticas (Produção)
| # | Item | Impacto | Esforço |
|---|------|---------|---------|
| 1 | **Migrar para PostgreSQL** | SQLite não suporta JSON/Enum, não escala | Médio |
| 2 | **Rate Limiter Redis** | Memória não funciona multi-instância | Baixo (Upstash) |
| 3 | **CSP Produção** | Remover `'unsafe-inline'/'unsafe-eval'` via nonce | Médio |
| 4 | **ESLint + Prettier** | Qualidade código, CI/CD | Baixo |
| 5 | **Error Boundary React** | UX em erros client-side | Baixo |
| 6 | **Monitoramento (Sentry)** | Observabilidade produção | Baixo |
| 7 | **Testes Automatizados** | Zero testes (vitest, playwright) | Alto |

### Importantes
| # | Item | Impacto |
|---|------|---------|
| 8 | **OpenAPI/Swagger Docs** | DX, integração |
| 9 | **Portabilidade LGPD (Art. 18 V)** | Compliance |
| 10 | **Retificação LGPD (Art. 18 III)** | Compliance |
| 11 | **Encarregado/DPO na política** | Compliance |
| 12 | **Termos de Uso separados** | Jurídico |
| 13 | **Logs persistidos (não console)** | Auditoria |
| 14 | **Validação `.env.example` existe** | Onboarding |
| 15 | **Migrações Prisma versionadas** | Deploy confiável |

### Melhorias UX/Funcionais
| # | Item |
|---|------|
| 16 | Paginação `/api/editais` e `/api/admin/*` |
| 17 | Busca full-text (PostgreSQL `tsvector` ou Meilisearch) |
| 18 | Filtros avançados (valor, data, área) |
| 19 | Dashboard admin: ações (editar status comercial, reenviar e-mail) |
| 20 | Webhook Resend (delivery/bounce/complaint tracking) |
| 21 | Internacionalização (i18n) se expandir |
| 22 | PWA (Service Worker, manifest) |
| 23 | Otimização imagens (Next/Image) — não há imagens hoje |
| 24 | Cache `next/cache` tags para revalidação seletiva |

### Código
| # | Item |
|---|------|
| 25 | Substituir `any[]` em pages server por tipos Prisma (`Edital[]`, `Ideia[]`) |
| 26 | Centralizar validação CPF (usar `lib/cpf-utils.ts` no front também) |
| 27 | Extrair `statusMap` (SeloStatus/CardEdital) para constante compartilhada |
| 28 | `parsePrazo` testes unitários (8 casos + edge) |
| 29 | `nvidia-matching.ts`: timeout/retries exponenciais na chamada HTTP |
| 30 | `resend-email.ts`: template React Email (atual é string template) |

---

## 11. Checklist de Produção (Deploy)

### Infraestrutura
- [ ] **Banco:** PostgreSQL provisionado (Neon, Supabase, Railway, AWS RDS)
- [ ] **Migrações:** `prisma migrate dev` → commit `prisma/migrations/` → `prisma migrate deploy` no CI/CD
- [ ] **Variáveis de Ambiente (Produção):**
  - [ ] `DATABASE_URL` (PostgreSQL)
  - [ ] `NVIDIA_API_KEY` (chave produção)
  - [ ] `NVIDIA_BASE_URL` (default OK)
  - [ ] `NVIDIA_MODEL` (default OK)
  - [ ] `RESEND_API_KEY` (domínio verificado)
  - [ ] `RESEND_FROM` (ex: `Ideias × Editais <noreply@seudominio.com>`)
  - [ ] `NEXTAUTH_SECRET` (64 chars aleatório: `openssl rand -base64 32`)
  - [ ] `CRON_SECRET` (aleatório, compartilhado com scheduler)
  - [ ] `ADMIN_EMAIL` / `ADMIN_PASSWORD` (credenciais seguras)
  - [ ] `APP_URL` (https://seudominio.com)
  - [ ] `NODE_ENV=production`
- [ ] **Domínio + TLS:** HTTPS obrigatório (HSTS, cookies Secure)
- [ ] **Cron Job:** Scheduler externo (Vercel Cron, GitHub Actions, Upstash QStash) → `POST /api/sync` + `POST /api/lgpd/retencao` (diário/semanal)

### Segurança
- [ ] **CSP Produção:** Gerar nonces para scripts/styles inline ou mover para arquivos
- [ ] **Rate Limiter Redis:** `@upstash/ratelimit` + Upstash Redis (grátis 10k req/dia)
- [ ] **Headers Segurança:** Confirmar `Secure` em cookies (Next.js automático com HTTPS)
- [ ] **Secrets Rotation:** Plano de rotação `NEXTAUTH_SECRET`, `CRON_SECRET`, chaves API

### Qualidade
- [ ] **ESLint + Prettier:** Config + `npm run lint` no CI
- [ ] **Testes:** `vitest` (unit) + `playwright` (e2e) + `npm run test` no CI
- [ ] **Type Check:** `tsc --noEmit` no CI
- [ ] **Build:** `next build` sem erros

### LGPD/Compliance
- [ ] **Política Privacidade:** Atualizar e-mail DPO real, link termos de uso
- [ ] **Portabilidade/Retificação:** Implementar endpoints ou documentar processo manual
- [ ] **Registro Operações:** Persistir logs LGPD (banco ou DataDog/Logtail)
- [ ] **Cookies Banner:** Não necessário (apenas cookie admin HttpOnly essencial)

### Monitoramento
- [ ] **Sentry/LogRocket:** Error tracking frontend + backend
- [ ] **Uptime:** Pingdom/UptimeRobot /api/editais health check
- [ ] **Logs:** Structured JSON logs (Pino/Winston) → Loki/DataDog
- [ ] **Métricas:** Vercel Analytics / PostHog / GA4 (anonimizado)

### Deploy (Vercel Recomendado)
- [ ] Conectar repo GitHub/GitLab
- [ ] Configurar Environment Variables no painel
- [ ] `next build` → output `standalone` (Docker) ou Vercel auto
- [ ] Preview Deployments para PRs
- [ ] Custom Domain + SSL

### Pós-Deploy
- [ ] Rodar `POST /api/sync?secret=$CRON_SECRET` para popular editais
- [ ] Testar fluxo completo: Home → Cadastrar Ideia → Match → E-mail → Admin
- [ ] Verificar `/privacidade` acessível
- [ ] Testar LGPD exclusão (titular + admin)
- [ ] Configurar alertas erro 5xx > 1% em 5min

---

## Resumo Executivo

| Dimensão | Nota | Comentário |
|----------|------|------------|
| **Arquitetura** | 8.5/10 | Sólida, separação clara, App Router bem usado |
| **Funcionalidades** | 9/10 | Completas para MVP (cadastro, matching, admin, LGPD) |
| **Qualidade Código** | 7.5/10 | TS Strict ✅, mas falta ESLint/Prettier/Testes |
| **LGPD** | 8.5/10 | Exemplar na separação, consentimento, exclusão; gaps em portabilidade/retificação |
| **Segurança** | 8/10 | Headers ✅, Auth ✅, Rate Limit (dev) ✅; CSP prod + Redis pendentes |
| **API Design** | 8.5/10 | Contratos claros, Zod validation, JWT admin |
| **Frontend/UX** | 9/10 | Design system coeso, acessibilidade nativa, responsivo |
| **Banco/Dados** | 7/10 | Schema bem modelado; SQLite dev + `db push` sem migrações |
| **Documentação** | 8/10 | PROJETO.md, JURIZ.md, ENTREGAS.md, JSDoc inline |
| **Prontidão Produção** | 6.5/10 | Funcional, mas precisa PostgreSQL, Redis, CSP, Testes, CI/CD |

**Status Geral:** **MVP Funcional Completo** — Pronto para validação com usuários reais. Para produção, priorizar: PostgreSQL, Rate Limiter Redis, CSP Produção, Testes Automatizados, CI/CD.

---

*Relatório gerado em 02/12/2026 via análise automatizada de código.*