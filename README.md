# Sleep Guard — Patient Portal

This is a **separate project** from the sales website (`sleepguard-web`) — it's
the private, logged-in app patients land on after scanning the QR code on
their device box. Built with **Next.js 14**, **TypeScript**, **Tailwind CSS**,
**NextAuth.js**, and **Prisma + PostgreSQL**.

## Why a separate project?

We discussed this earlier: the sales site is public and needs to be fast/SEO
friendly. This portal handles real account data and health readings, so it's
kept isolated — a bug in the marketing site's code can never touch this data,
and vice versa. In production you'd deploy this to something like
`app.sleepguard.com` while the sales site stays on `sleepguard.com`.

## Setup

⚠️ **If you're updating an existing copy of this project** (not starting
fresh), the database schema changed — run this before anything else:
```bash
npm install
npx prisma migrate dev --name add_reset_token_and_spg_serials
npx prisma db seed
```
This applies the new `resetToken`/`resetTokenExpiry` fields on `User`, and
re-seeds device serials using the new `SPG-` prefix. Existing `GFV-` serials
from a previous seed will still exist in the database but won't match the
new validation format — you can safely delete them via `npx prisma studio`
if you want a clean slate.

### 1. Install PostgreSQL

Unlike the sales site (which used SQLite for simplicity), this project uses
**real PostgreSQL**, since you specifically asked for it. You need a Postgres
server running somewhere — the easiest options:

- **Local install**: https://www.postgresql.org/download/
- **Docker** (if you have Docker installed): 
  ```bash
  docker run --name sleepguard-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=sleepguard_portal -p 5432:5432 -d postgres
  ```
- **A free hosted instance** (no local install at all): [Neon](https://neon.tech) or [Supabase](https://supabase.com) both offer free PostgreSQL databases — sign up, create a project, and copy the connection string they give you into `DATABASE_URL`.

### 2. Configure environment variables

```bash
cp .env.example .env.local
```
Fill in:
- `DATABASE_URL` — your Postgres connection string
- `NEXTAUTH_SECRET` — generate with `openssl rand -base64 32`, or use https://generate-secret.vercel.app/32

### 3. Install dependencies and set up the database

```bash
npm install
npx prisma migrate dev --name init
```
This creates the `User` and `Device` tables in your Postgres database.

### 4. Run it

```bash
npm run dev
```
Open http://localhost:3000

### 4. Load the 500 valid device serial numbers

```bash
npx prisma db seed
```
This runs `prisma/seed.ts`, which creates 500 device records
(`SPG-001` through `SPG-500`), all initially unpaired. This is your "list
of real devices we shipped" — when a customer enters a serial number on the
`/pair` page, the API checks it against this exact list:

- **Serial found, not yet paired** → pairing succeeds
- **Serial not found in this list at all** → rejected ("not recognized")
- **Serial found, but already paired to someone** → rejected ("already paired")

This is different from just checking the serial's *format* (e.g. "starts
with SPG- and has 3 digits") — a correctly-formatted but made-up serial like
`SPG-999` will be rejected unless it's one of the 500 you actually seeded.

You can re-run `npx prisma db seed` safely any time — it skips any serials
that already exist, so it won't create duplicates or reset already-paired
devices.

## The flow

| Route | What happens |
|---|---|
| `/` | Splash screen — Start Now / Sign in |
| `/signup` | Create account (validated, password hashed with bcrypt) |
| `/signin` | Sign in (NextAuth credentials provider) |
| `/forgot-password` | Request a password reset link (public, not protected) |
| `/reset-password?token=...` | Set a new password using a valid reset link (public, not protected) |
| `/pair` | Enter device serial number (format `SPG-001`) — **protected**, comes right after signup/signin |
| `/welcome` | Welcome screen shown right after successful pairing — **protected** |
| `/dashboard` | Shows device status; empty state until real readings exist — **protected**, redirects to `/pair` if no device is paired yet |

"Protected" means `middleware.ts` blocks access and redirects to `/signin` if
there's no valid session — so someone can't just type `/dashboard` in the URL
bar and skip signing in.

## Forgot password, explained

- `/forgot-password` generates a random token, stores it on the `User` record
  with a 30-minute expiry, and logs a reset link to your terminal (since no
  email provider is wired up by default — same pattern as the sales site's
  order confirmation email).
- `/reset-password?token=...` checks the token is valid and not expired,
  then updates the password hash and clears the token so it can't be reused.
- To actually send real reset emails instead of just logging the link, wire
  up Resend the same way the sales site's order confirmation does.

## Authentication, explained

- **Passwords are never stored in plain text.** `bcryptjs` hashes the password
  with a random salt before it's saved (`app/api/auth/register/route.ts`).
  Even if the database were somehow exposed, the actual passwords aren't
  directly recoverable from the hashes.
- **NextAuth.js** handles sessions using a signed JWT stored in a cookie —
  this is what `middleware.ts` checks on every request to a protected route.
- **Server-side re-validation**: pairing a device (`/api/pair-device`) checks
  `getServerSession` again on the server — it doesn't just trust that the
  frontend "looks" logged in, since that could be spoofed.

## The "Add to Home Screen" icon

`public/manifest.json` + the icons in `public/icons/` (generated from your
logo, in the sizes iOS/Android expect) are what make "Add to Home Screen"
show the Sleep Guard logo instead of a generic browser icon. This works
automatically once the site is deployed over HTTPS — try it from your phone's
browser after deploying (Vercel gives you HTTPS by default).

## What's simulated vs real

| Piece | Current state |
|---|---|
| Accounts, passwords, sessions | **Real** — actual PostgreSQL + bcrypt + NextAuth |
| Device pairing | **Real** — checked against 500 pre-loaded valid serial numbers, and a serial can only be paired once |
| Breathing-rate chart data | **Simulated** — there's no real device yet, so `BreathingChart.tsx` generates a realistic overnight pattern with one apnea dip, exactly like the standalone chart demo from earlier in this project |
