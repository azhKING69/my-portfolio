# Portfolio CMS · Azizul Hoque

Full-stack developer portfolio and private CMS built with Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS v4, Drizzle ORM, and SQLite / Turso (libSQL).

## Local Development

```bash
cp .env.example .env.local
npm install
npm run db:push
npm run db:seed
npm run dev
```

Sign in at `/login` using `ADMIN_PASSWORD` from `.env.local` to access `/admin`.

## Deploying to Vercel + Turso

1. Create a free database on [Turso](https://turso.tech) and generate an auth token (`libsql://...` URL + token).
2. Push this repository to GitHub (`azhKING69`).
3. Import the repository in Vercel and configure the following Environment Variables:
   - `DATABASE_URL`: Your Turso `libsql://...` database URL
   - `DATABASE_AUTH_TOKEN`: Your Turso database auth token
   - `ADMIN_PASSWORD`: Strong password for `/login`
   - `SESSION_SECRET`: Long random hex secret (e.g. `openssl rand -hex 32`)
4. Deploy. `vercel.json` runs `npm run vercel-build` (`drizzle-kit push --force`, `tsx src/db/seed-cli.ts`, and `next build`) automatically on every deployment.
