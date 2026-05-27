# LeIA · Sprint 0

Monorepo del producto **LeIA — Lead Intelligence Platform**. Este es el resultado de Sprint 0 del [Handoff Técnico](./LeIA-Handoff-Tecnico.md): monorepo + auth + schema en DB.

## Stack

- **Monorepo:** pnpm workspaces + Turborepo
- **Frontend (`apps/web`):** Next.js 14 (App Router) + Auth.js v5 + TanStack Query + Zustand
- **Backend (`apps/api`):** NestJS 10 + passport-jwt + argon2
- **DB (`packages/database`):** PostgreSQL + Prisma 5
- **Shared (`packages/shared`):** tipos TS + Zod schemas reusados FE/BE
- **Hosting (recomendado):** Vercel + Railway/Fly.io + Supabase (Postgres) + Upstash (Redis)

## Estructura

```
leia/
├── apps/
│   ├── web/          # Next.js 14 (frontend)
│   └── api/          # NestJS 10 (backend REST)
├── packages/
│   ├── database/     # Prisma schema + client singleton
│   └── shared/       # Tipos + Zod schemas
├── docker-compose.yml  # Postgres + Redis local
├── turbo.json
└── pnpm-workspace.yaml
```

## Setup desde cero

### 0. Si estás en Windows (importante)

- **Usá Git Bash o WSL2**, no PowerShell. Todos los comandos del README son bash: `sed`, `openssl`, `$(...)`, `curl -d '{...}'` no funcionan limpio en PowerShell.
  - Git Bash viene incluido en [Git for Windows](https://git-scm.com/download/win) y es lo más rápido.
  - WSL2 + Ubuntu es más prolijo pero requiere setup inicial. Si vas por ahí, asegurate de tener Docker Desktop con backend WSL2 activado.
- **Docker Desktop** tiene que estar corriendo antes de `docker compose up -d`.
- **No instales `argon2` (el de C++)**. Ya está reemplazado por `@node-rs/argon2` que trae binarios prebuilt para Windows — no necesitás Visual Studio Build Tools.
- **Git ya está configurado con `.gitattributes`** para forzar LF en el repo. No toques `core.autocrlf`.

### 1. Requisitos

- Node.js ≥ 20 (recomendado: usar `nvm use` — ya hay `.nvmrc`)
- pnpm 9+ (`npm i -g pnpm`)
- Docker + Docker Compose

### 2. Instalar dependencias

```bash
pnpm install
```

### 3. Levantar Postgres + Redis

```bash
docker compose up -d
```

Verificá: `docker compose ps` (ambos deben estar `healthy`).

### 4. Variables de entorno

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# Generá secretos (deben coincidir entre ambos)
SECRET=$(openssl rand -base64 32)
sed -i.bak "s|replace-me-with-32+-bytes-of-randomness|${SECRET}|" apps/api/.env apps/web/.env.local
sed -i.bak "s|replace-me-with-64-hex-chars|$(openssl rand -hex 32)|" apps/api/.env
rm apps/api/.env.bak apps/web/.env.local.bak
```

> ⚠️ `JWT_SECRET` (api) y `AUTH_SECRET` (web) **deben** ser iguales para que los tokens emitidos por Auth.js validen contra NestJS.

### 5. Migrar la DB

```bash
pnpm db:generate                # genera el cliente de Prisma
pnpm --filter @leia/database prisma migrate dev --name init
pnpm --filter @leia/database prisma:seed   # crea workspace + admin demo
```

### 6. Crear un usuario con contraseña

El seed deja un admin sin password. Creá uno con el endpoint de signup:

```bash
curl -X POST http://localhost:4000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"tu@email.com","password":"unaPasswordSegura","name":"Tu Nombre","workspaceName":"Mi Workspace"}'
```

> Este endpoint se mantiene público sólo durante Sprint 0. Sprint 1 lo protege detrás de invites.

### 7. Levantar todo

```bash
pnpm dev
```

Levanta en paralelo:
- `apps/web` en http://localhost:3000
- `apps/api` en http://localhost:4000

Probá:
- `curl http://localhost:4000/api/v1/health` → `{"status":"ok","db":"up",...}`
- Abrí http://localhost:3000 → te redirige a `/login`
- Logueate con el usuario que creaste → llegás al dashboard que muestra el JSON de `/health`

## Scripts útiles

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Levanta web + api en watch mode |
| `pnpm build` | Build de todos los paquetes |
| `pnpm typecheck` | TypeScript en todo el monorepo |
| `pnpm db:studio` | Abre Prisma Studio (GUI de la DB) |
| `pnpm db:migrate` | Crea una nueva migración (interactivo) |
| `pnpm format` | Prettier en todo el repo |

## Auth — cómo funciona

```
┌─────────────┐         ┌─────────────┐         ┌──────────────┐
│  Browser    │         │  Next.js    │         │   NestJS     │
│             │         │  (Auth.js)  │         │  (passport)  │
│             │  POST   │             │         │              │
│  /login     │────────▶│ Credentials │         │              │
│             │         │   verify    │         │              │
│             │         │   argon2    │         │              │
│             │         │             │         │              │
│             │   JWT   │             │   JWT   │              │
│             │◀────────│  sign w/    │  Bearer │              │
│             │  cookie │  AUTH_SECRET│────────▶│  validate w/ │
│             │         │             │         │  JWT_SECRET  │
└─────────────┘         └─────────────┘         └──────────────┘
                          (server-side                ↓
                           fetch al API)         request.user
```

Los dos secretos (`AUTH_SECRET` y `JWT_SECRET`) son el **mismo valor**, así NestJS valida directamente los JWTs que Auth.js firma. No hay re-emisión ni intercambio extra.

## Próximos pasos (Sprint 1)

Según el handoff, el Sprint 1-2 son **4 semanas** de:

1. **Portar el prototipo** (`LeIA-standalone.html`) a componentes Next.js. Empezar por:
   - `Shell` (Sidebar + Topbar) → `src/app/(workspace)/layout.tsx`
   - `LeadsList` → `src/app/(workspace)/leads/page.tsx`
   - `LeadDetail` → `src/app/(workspace)/leads/[id]/page.tsx`
   - `Pipeline` (Kanban) → `src/app/(workspace)/pipeline/page.tsx`
   - `MissionWizard` → `src/app/(workspace)/missions/new/page.tsx`
2. **CRUD endpoints** en NestJS para `leads`, `companies`, `missions` (ver sección 4 del handoff).
3. **BORME parser** básico como primer scraper.
4. **Claude proxy** en `/api/v1/ai/*` con `claude-haiku-4-5-20251001` y `claude-sonnet-4-6`.

## Decisiones tomadas (vs handoff)

| Tema | Handoff | Implementado | Por qué |
|---|---|---|---|
| Package manager | no especificado | **pnpm** | Mejor para monorepos (links rápidos, store global) |
| Auth | "Clerk/Auth.js" | **Auth.js v5** | Gratis, self-hosted, control total |
| ORM | no especificado | **Prisma** | Mainstream, migraciones limpias, gran DX |
| API style | "REST + tRPC" | **REST** (Sprint 0) | tRPC lo agregamos en Sprint 1 si lo querés |
| Claude models | `claude-haiku-4-5`, `claude-sonnet-4-5` | `claude-haiku-4-5-20251001`, `claude-sonnet-4-6` | El typo del handoff corregido contra docs oficiales |

Todo es reversible — cambiar cualquier pieza en este punto es barato.
