# EditalxIdeia

Plataforma de matching entre ideias e editais de fomento.

## Banco de Dados

### Desenvolvimento (SQLite)

```bash
# O .env local aponta para SQLite por padrão
DATABASE_URL="file:./dev.db"

npx prisma generate
npx prisma db push
```

### Produção / Local com PostgreSQL

O schema Prisma foi migrado para PostgreSQL. Campos que antes eram `String` com JSON serializado agora usam `Json` nativo, e campos de status/classificação usam `Enum` nativo.

#### 1. Configurar variáveis de ambiente

Copie `.env.example` para `.env` e ajuste a `DATABASE_URL`:

```bash
cp .env.example .env
```

Exemplo de `.env` para PostgreSQL local via Docker:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/editaisxideia?schema=public"
```

#### 2. Subir PostgreSQL com Docker

```bash
docker run -d --name postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=editaisxideia \
  -p 5432:5432 \
  postgres:16
```

#### 3. Gerar Prisma Client e aplicar migrações

```bash
npm run prisma:generate
npm run prisma:migrate:deploy
```

- `prisma:generate` — gera o Prisma Client baseado no schema atualizado
- `prisma:migrate:deploy` — aplica as migrações versionadas (`prisma/migrations/`)

> Em desenvolvimento, `prisma migrate dev` pode ser usado para criar novas migrações, mas requer um banco PostgreSQL rodando.

#### 4. Popular editais

```bash
npm run sync
```

#### 5. Rodar a aplicação

```bash
npm run dev
```

---

## O que mudou no schema (`prisma/schema.prisma`)

| Campo | Antes (SQLite) | Depois (PostgreSQL) |
|-------|---------------|---------------------|
| `Edital.requisitos` | `String` (JSON serializado) | `Json` nativo |
| `Match.pontosAConfirmar` | `String` (JSON serializado) | `Json` nativo |
| `Edital.status` | `String` (ABERTO/ENCERRADO/SEM_PRAZO) | Enum `StatusEdital` |
| `Match.classificacao` | `String` (ALTA/MEDIA/BAIXA) | Enum `Classificacao` |
| Datasource | `sqlite` | `postgresql` |

## Migração versionada

A migração inicial está em:
- `prisma/migrations/init_postgresql/migration.sql`

Ela cria os enums `StatusEdital` e `Classificacao` e todas as tabelas com os tipos corretos (`JSONB` para campos `Json`, tipos enum nativos).

## Código de aplicação

Os camadas que faziam `JSON.parse()` / `JSON.stringify()` nos campos `requisitos` e `pontosAConfirmar` foram simplificadas: como Prisma Client retorna objetos JS para colunas `Json`, essas chamadas foram removidas e os valores são passados diretamente.

## Scripts disponíveis

| Script | Comando | Uso |
|--------|---------|-----|
| `prisma:generate` | `prisma generate` | Gera o Prisma Client |
| `prisma:migrate` | `prisma migrate dev` | Cria/aplica migração em dev (requer banco) |
| `prisma:migrate:deploy` | `prisma migrate deploy` | Aplica migrações versionadas (produção) |
| `prisma:push` | `prisma db push` | Push do schema sem migrações (dev apenas) |
| `prisma:studio` | `prisma studio` | Abre o Prisma Studio |
| `sync` | `node -e ...` | Popula editais da fonte externa |

---

## Rate Limiter (Redis / Upstash)

Em produção o rate limiter usa **Redis via Upstash** (`@upstash/ratelimit` + `@upstash/redis`, API REST — funciona no Vercel/Edge). Em desenvolvimento local, sem as variáveis Upstash, cai automaticamente para store em memória.

### 1. Criar banco Upstash (gratuito)

- Acesse https://console.upstash.com/redis
- Crie um banco (plano free: até 10.000 req/dia)
- Copie **REST URL** e **REST Token**

### 2. Configurar variáveis de ambiente

Copie `.env.example` para `.env` e preencha:

```env
UPSTASH_REDIS_REST_URL="https://xxx.upstash.io"
UPSTASH_REDIS_REST_TOKEN="xxx"
```

### 3. Endpoints protegidos

| Endpoint | Limite | Identificador |
|----------|--------|---------------|
| `POST /api/ideias` | 5 req/hora | IP |
| `POST /api/lgpd/exclusao` | 3 req/hora | E-mail |
| `GET /api/editais` | 60 req/min | IP |
| `GET /api/editais/[id]` | 120 req/min | IP |
| `POST /api/admin/login` | 10 req/hora | IP |

### 4. Headers de resposta

Todas as respostas das APIs protegidas incluem:

```
X-RateLimit-Limit: <total>
X-RateLimit-Remaining: <restante>
X-RateLimit-Reset: <timestamp Unix em segundos>
```

Quando o limite é excedido, a API retorna `429 Too Many Requests` com esses headers e um corpo:
```json
{ "error": "Muitas tentativas. Tente novamente mais tarde." }
```

### 5. Instalar dependências

```bash
npm install @upstash/ratelimit @upstash/redis
```

Implementação: `src/lib/rate-limiter.ts` (Redis com fallback automático para memória).

---

## Content Security Policy (CSP) com nonces

O middleware (`src/middleware.ts`) gera um **nonce criptográfico único por request** e o aplica ao header `Content-Security-Policy` e às tags `<script>` / `<style>` injetadas no HTML.

### Como funciona

1. **Middleware** gera `crypto.randomUUID()` (sem hifens) a cada request.
2. Define o header `Content-Security-Policy` com:
   - `script-src 'self' 'nonce-<nonce>'`
   - `style-src 'self' 'nonce-<nonce>'`
3. Define o header `x-csp-nonce` (lido pelo layout em `src/app/layout.tsx`).
4. Transforma o stream HTML injetando `nonce="..."` nas tags `<script>` e `<style>` que ainda não tenham nonce.
5. O layout disponibiliza o nonce via `<CSPNonceProvider>` / `useCSPNonce()` (`src/components/CSPNonceProvider.tsx`).

### Configuração por ambiente

| Ambiente | `CSP_STRICT` | Comportamento |
|----------|-------------|---------------|
| Desenvolvimento | `false` (ou ausente) | Mantém `'unsafe-inline'` e `'unsafe-eval'` (HMR, React DevTools) |
| Produção | `true` | Apenas nonces + `'self'`; remove `unsafe-inline`/`unsafe-eval` |

### Variável de ambiente

Adicione ao `.env` (produção):

```env
CSP_STRICT="true"
```

Copie de `.env.example` e ajuste:

```bash
cp .env.example .env
```

### Testando

**Produção:**
```bash
npm run build
npm run start
```
Abra o DevTools → Network, selecione a requisição da página e verifique o header `Content-Security-Policy`. Não deve conter `'unsafe-inline'` nem `'unsafe-eval'`. O console não deve exibir erros de CSP.

**Desenvolvimento:**
```bash
npm run dev
```
O CSP continua com `unsafe-inline`/`unsafe-eval` para que HMR e React DevTools funcionam.

### Implementação

- `src/middleware.ts` — geração de nonce, CSP por ambiente, transformação de stream HTML.
- `src/app/layout.tsx` — lê `x-csp-nonce` via `headers()` e envolve a árvore com `CSPNonceProvider`.
- `src/components/CSPNonceProvider.tsx` — contexto React com o nonce (`useCSPNonce()`).
- `.env.example` — variável `CSP_STRICT`.
