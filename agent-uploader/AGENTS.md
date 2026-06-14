<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Agent Uploader

## Database

This project uses **PostgreSQL** with Drizzle ORM.

- Schema: `src/db/schema.ts`
- Connection: `src/db/index.ts` (uses `pg` Pool)
- Migrations: Run `pnpm db:generate` then `pnpm db:migrate`
- Dialect: `postgresql` in `drizzle.config.ts`

## Auth

Better Auth with Drizzle adapter (`provider: 'pg'`).

## Docker

Multi-stage Dockerfile with standalone Next.js output. Migrations run automatically at container startup via `scripts/start.sh`.

## CI/CD

GitHub Actions builds and pushes Docker images to `ghcr.io/jsserve-org/agent-uploader` on tag push. Uses Blacksmith runners (`blacksmith-2vcpu-ubuntu-2204`).
