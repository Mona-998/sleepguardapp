# Sleep Guard — Patient Portal

The patient-facing companion app sleep guard web
where a customer lands after scanning the QR code on their device box to
create an account, pair their device, and view their nightly breathing data.
Built as a graduation project to demonstrate a secure, multi-step onboarding
flow backed by a real database and authentication system.

**Live demo:** https://sleepguardapp.vercel.app/
**Tech stack:** Next.js 14 · TypeScript · Tailwind CSS · PostgreSQL · Prisma · NextAuth.js

---

## What this project demonstrates

- **A complete auth flow**: sign up, sign in, and password reset — bcrypt
  password hashing, NextAuth.js sessions, and route middleware that blocks
  unauthenticated access to protected pages
- **Device pairing validated against real inventory, not just format** — a
  serial number must exist in a pre-seeded pool of 500 valid device IDs and
  not already be paired; a correctly-formatted but made-up serial is
  rejected just like a real duplicate-use attempt would be
- **An honest "no data yet" state** — rather than faking a breathing-rate
  chart the moment a device is paired, the dashboard clearly shows the
  device is connected and waiting for the first night's real data
- **A REST API** for registration, password reset, and device pairing
  (`app/api/`), each independently validated server-side
- **A installable PWA** — proper manifest + icon set so "Add to Home
  Screen" shows the actual app icon, not a generic browser placeholder

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend | Next.js Route Handlers (Node.js) |
| Database | PostgreSQL, via Prisma ORM |
| Auth | NextAuth.js (Credentials provider) + bcrypt |
| Validation | Zod — shared schemas between client and API routes |
| Deployment | Vercel |

## The user flow

| Route | What happens |
|---|---|
| `/` | Splash screen — Start Now / Sign in |
| `/signup`, `/signin` | Account creation and login |
| `/forgot-password`, `/reset-password?token=...` | Password reset via a time-limited token |
| `/pair` | Enter device serial number — **protected** |
| `/welcome` | Confirmation screen shown right after successful pairing — **protected** |
| `/dashboard` | Device status + "no readings yet" state — **protected**, redirects to `/pair` first if no device is linked |

"Protected" means `middleware.ts` checks for a valid session and redirects
to `/signin` otherwise — visiting `/dashboard` directly in the URL bar
without logging in doesn't work.

## Notable implementation details

**Device pairing checks against real inventory.** `prisma/seed.ts` loads
500 valid serials (`SPG-001`–`SPG-500`) into the database, all initially
unpaired. `/api/pair-device` looks up the submitted serial against this
exact list — not found, or already paired to someone else, both fail with a
specific error. This is a meaningfully different (and more realistic) check
than validating the string's shape alone.

**No fake chart data.** Early versions of this dashboard pre-filled a
breathing-rate graph immediately after pairing — which doesn't make sense,
since no real device has sent any readings yet. The current dashboard
(`DashboardEmptyState.tsx`) shows the device's connection status and an
honest "no readings yet" message instead.

**Password reset uses a real time-limited token**, not just an email
placeholder: `/forgot-password` generates a random token with a 30-minute
expiry stored on the `User` record; `/reset-password` validates it hasn't
expired before allowing a new password, then clears it so it can't be reused.

**Every form validates twice** — Zod schemas in `lib/validation.ts` run in
the browser for instant feedback, and again inside each API route, since
client-side checks can always be bypassed.

## Running it locally

### 1. Install PostgreSQL

- Local install: https://www.postgresql.org/download/
- Docker: `docker run --name sleepguard-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=sleepguard_portal -p 5432:5432 -d postgres`
- Or a free hosted option: [Neon](https://neon.tech) / [Supabase](https://supabase.com)

### 2. Configure environment variables

```bash
cp .env.example .env.local
```
Fill in `DATABASE_URL` and `NEXTAUTH_SECRET` (generate with
`openssl rand -base64 32`).

### 3. Install, migrate, seed, run

```bash
npm install --legacy-peer-deps
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```
The seed step loads the 500 valid device serials — try pairing with
`SPG-001` once the app is running.

Open http://localhost:3000.

## Honest scope notes

| Piece | Current state |
|---|---|
| Accounts, sessions, password reset | Real — Postgres + bcrypt + NextAuth |
| Device pairing | Real — checked against a seeded pool, not just format |
| Breathing-rate data | Not yet collected from a real device — the dashboard reflects this honestly rather than faking it |
| Password reset email | Logs the reset link to the server console rather than sending a real email (no email provider wired up yet) |

## Author

Built by [Your Name] — [Linked
