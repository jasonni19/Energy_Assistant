# Energy App MVP

Production-minded MVP SaaS for small businesses to monitor electricity costs, spot bill anomalies, and understand demand charge risk.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS + shadcn-style components
- Prisma ORM + PostgreSQL
- Auth.js credentials auth
- Recharts
- React Hook Form + Zod
- Vitest for core domain tests

  In more detail:
  Next.js = app framework

  TypeScript = safer JavaScript

  Tailwind + shadcn = UI styling and components

  PostgreSQL = database

  Prisma = database access layer

  Auth.js = login system

  React Hook Form + Zod = forms + validation

  Recharts = charts

  Vitest = automated tests

## Phase 1 scope

- Public marketing pages
- Auth flow with organization creation on signup
- Dashboard shell
- Prisma schema for bills, interval data, alerts, and subscriptions
- Seeded demo data for two organizations and three locations
- Core analysis utilities and tests

## Local setup

1. Copy `.env.example` to `.env`.
2. Ensure PostgreSQL is running and update `DATABASE_URL`.
3. Install dependencies:

```bash
npm install
```

4. Generate Prisma client and apply schema:

```bash
npm run prisma:generate
npm run prisma:migrate -- --name init
```

5. Seed demo data:

```bash
npm run prisma:seed
```

6. Start the app:

```bash
npm run dev
```

## Demo credentials

After seeding:

- `owner@northstarbakes.com` / `Password123!`
- `ops@harborcold.com` / `Password123!`

## Architecture summary

- `app/` holds route groups for marketing, auth, and dashboard screens.
- `components/` contains reusable UI primitives and dashboard widgets.
- `server/` contains auth, Prisma, and server-side query helpers.
- `lib/analysis` contains deterministic anomaly and peak-demand logic.
- `lib/importers` contains CSV normalization and parser helpers.
- `lib/storage` and `lib/bills` define abstractions for future file/OCR integrations.
- `prisma/` defines the schema and seed script.

## MVP assumptions

- Manual review is required after bill upload.
- Bill parsing is stubbed behind an interface in Phase 1.
- Alerts are modeled now and provider abstractions are present, but actual delivery is implemented in later phases.
- Interval uploads are batch imports, not live feeds.

## Next phases

- Phase 2: locations, bill CRUD, upload review flow, anomaly UX
- Phase 3: interval upload mapping, peak demand warnings, recommendations
- Phase 4: alerts delivery, settings, subscription hooks
