# CBC Membership

Membership system for **Cyber Buffet Club (CBC)**: an admin dashboard, a database of members, and a personalized public page for each member that opens when they tap their NFC card.

Built with Next.js (App Router, TypeScript, Tailwind CSS) and Supabase, hosted on Vercel.

## What it does

- Admin login, protected by Supabase Auth and an `admins` table
- Add, edit, search, archive and restore members
- Dashboard with live statistics
- Public member page at `/m/<token>`, rendered on the server. Status is worked out from the expiry date, so an expired member never shows as active
- The public page never shows email, mobile number or admin notes
- Dark and light mode plus a choice of accent colors on the member page
- Privacy, cookie and terms pages

## Project layout

```
src/
  proxy.ts            sends logged-out visitors from /admin to /login
  lib/                Supabase clients, admin check, status logic, validation
  components/         shared components
  app/
    admin/            dashboard and member management
    login/            admin login
    m/[token]/        public member page
    privacy/ cookies/ terms/
```

## Run it locally

1. Install Node.js (LTS) and Git.
2. Install the packages:

```bash
   npm install
```

3. Copy `.env.example` to `.env.local` and fill in your own values. Find them in your Supabase project under **Project Settings → API Keys**.

4. Start the app:

```bash
   npm run dev
```

Open http://localhost:3000.

## Environment variables

| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public key, safe for the browser |
| `SUPABASE_SECRET_KEY` | Server-only key that bypasses security rules. Never expose it |
| `NEXT_PUBLIC_SITE_URL` | Base URL used to build member links |

Never commit `.env.local`.

## Security notes

- Row Level Security is on for every table with no public policies. Only the server, using the secret key, reads and writes data.
- Every admin action calls `requireAdmin()` before doing anything.
- A member link is an identifier, not a password. The page shows membership status only and is not proof of identity.

## Deployment

The site deploys to Vercel on every push to `main`. Set the four environment variables in the Vercel project, tick **Production**, and redeploy without the build cache after changing any variable that starts with `NEXT_PUBLIC_`.

## Database

The tables and functions are created with SQL in the Supabase SQL Editor. Keep a copy of every SQL change you run, so the database can be rebuilt from scratch.

## Roadmap

- [x] Admin login and route protection
- [x] Add, edit, search, archive and restore members
- [x] Dashboard statistics
- [x] Public member page with dark/light mode and accent colors
- [x] Privacy, cookie and terms pages
- [x] Custom 404 pages
- [x] Security headers
- [ ] Join page with UPI payment and admin approval (database done, pages next)
- [ ] Renew button for existing members
- [ ] Delete member, for data deletion requests
- [ ] Partners and benefits shown on the member page
- [ ] Member photo uploads
- [ ] Social links on the member page
- [ ] Page style options (minimal and maximal)
- [ ] Automated tests
- [ ] Payment gateway with automatic confirmation
okay dont know jsut for the sake of streak
## Changelog

- **Oct 2026:** Public launch of the member system. Added the redesigned member page, theme picker, legal pages, 404 pages, security headers, and the database tables for the join and payment flow.