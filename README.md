# Pomerelle Mountain Resort website

The new public website for Pomerelle Mountain Resort, a family-owned ski and snowboard mountain in the Albion Mountains of southern Idaho. Visitors get the snow report, forecast, lift and run status, events, news, prices, and ways to get in touch. Tickets, passes, lessons, rentals, and guest accounts stay in the separate online store at `estore.pomerelle.com`; this site links to it and never handles payments.

- **Live URL:** not launched yet. It will replace `www.pomerelle.com`.
- **Tier:** a business application. Staff will sign in with Owner, Admin, and Editor roles to update the snow report, events, and news.
- **Status:** the public site is complete. The staff admin area isn't built yet, so for now content comes from the database seed (`scripts/seed.ts`).

## Setup

You need Node.js 22 or later and pnpm 10.28 (`corepack enable` picks up the version in `package.json`).

```bash
pnpm install
cp .env.example .env.local
pnpm db:local        # local Postgres (PGlite) on 127.0.0.1:5432; leave it running
pnpm db:migrate      # in a second terminal
pnpm db:seed         # starter content: settings, lifts, runs, a snow report, events, news
pnpm dev             # http://localhost:3000
```

Locally, no outside accounts are needed: emails (including form notifications) print to the terminal, and uploads save to `public/uploads`.

Before you push: `pnpm check` runs lint, typecheck, and the unit tests, and `pnpm build` makes a production build.

## Environment variables

Every variable is listed in `.env.example` with a comment. Real values live in `.env.local` locally and in the Vercel project settings for deployments. None is ever committed.

| Variable | Required | What it does | Where the value comes from |
|---|---|---|---|
| `DATABASE_URL` | Yes | Postgres connection | Local: the default in `.env.example`. Vercel: the Neon integration, a different branch per environment |
| `DATABASE_URL_UNPOOLED` | Production | Direct connection, used only for migrations | Neon integration |
| `NEXT_PUBLIC_SITE_URL` | Yes | Absolute URLs in the sitemap, share images, and emails | The site's domain, e.g. `https://www.pomerelle.com` |
| `BETTER_AUTH_SECRET` | Yes | Signs staff sessions | `openssl rand -base64 32`, a different value per environment |
| `ADMIN_EMAILS` | Production | Addresses created as Owner accounts on each production release | Pomerelle |
| `RESEND_API_KEY` | Production | Sends form notifications and replies | Resend, a sending-only key restricted to the domain |
| `EMAIL_FROM` | Yes | The sender name and address | A verified Resend domain |
| `LEAD_NOTIFY_EMAIL` | Yes | Where form messages go until Settings has an address | Pomerelle |
| `SPAM_MODE` | No | `label` (default) saves suspected spam with a label; `block` rejects it | Leave as `label` unless spam becomes a problem |
| `BLOB_READ_WRITE_TOKEN` | Production | Image uploads | Vercel Blob store |
| `CRON_SECRET` | Production | Lets Vercel Cron call `/api/cron/daily` | Random string; Vercel sends it automatically |
| `BOTID_DEV_VERDICT` | No | Local testing only: forces the bot check to `HUMAN` or `BAD-BOT` | Not set in deployments |

## How it's built

- Next.js 16 (App Router, cache components), React 19, Tailwind 4, TypeScript.
- Postgres on Neon through Drizzle. Better Auth for staff sign-in by emailed code. Resend for email. Vercel BotID for form spam. Vercel Blob for uploads.

```
src/app/(site)/        public pages: home, conditions, events, news, tickets, lessons, contact, ...
src/app/api/           page-view beacon (/api/track) and the daily cron job
src/components/site/   header, footer, snow stake, forecast, page parts, the lead form
src/content/           prices, photos, and online-store links from the current site
src/lib/               data access (every read and write), validation schemas, settings, weather
src/proxy.ts           old-site redirects, admin redirects, and real 404s for missing slugs
scripts/               local database, migrations, seed, Vercel build
drizzle/               SQL migrations
```

Main features:

- **Snow report** (`/conditions`): today's report, a season snowfall chart, lift and run status, and road notes. The 7-day forecast comes from the National Weather Service gridpoint for the mountain (PIH 64,28) and refreshes every 30 minutes.
- **Events and news:** each has its own page; events offer an "Add to calendar" file. Slugs that change keep redirecting, and old-site `/post/...` links redirect to `/news/...`.
- **Contact and job forms:** each submission is validated on the server, rate limited, checked for bots, and saved before any email goes out, so none are lost if email fails.
- **Traffic counting** without cookies: a daily-rotating hash, and visits are deleted after 13 months.

Prices live in `src/content/prices.ts` and store links in `src/content/store.ts`; update them there each season. Business details and hours live in the database settings.

## Deployment

Vercel builds every push with `scripts/vercel-build.sh`. Every build, preview and production, starts with lint, typecheck and the unit tests, so a pull request shows a failing check before it is merged. Production then:

1. applies migrations (`pnpm db:migrate`);
2. seeds owners from `ADMIN_EMAILS` and the starter content, once;
3. builds.

Preview deployments use their own Neon branch and never touch the production database. Each preview build migrates its branch and loads the starter content into it once, so a preview shows real lifts, trails and the snow report. In Vercel, the Neon integration creates that branch when "Preview" is ticked under its deployment branching settings.

- **Database changes:** edit `src/db/schema.ts`, run `pnpm db:generate`, commit the new file in `drizzle/`, and it applies on the next production build.
- **Rolling back:** promote the previous deployment in Vercel (Deployments, then "Promote to Production"). Migrations don't roll back automatically, so write them to be backward compatible.
- **Scheduled job:** `/api/cron/daily` runs every day at 10:17 UTC. It deletes old visit records and the previous day's visitor salt, clears rate-limit counters, and publishes scheduled news.

## Troubleshooting

- **Form messages aren't arriving.** The message is still saved in the `leads` table. Check `notify_error` on the row, then check that `RESEND_API_KEY` is set and the sending domain is verified in Resend.
- **The forecast looks old or is missing.** The National Weather Service API is sometimes slow or down. The site then shows the last good forecast, marked as not current, and tries again within 30 minutes. With no saved forecast, the page shows the snow report without one.
- **A page shows old content.** Pages are cached and refresh within 5 minutes; edits made through the site's own data functions refresh them right away.
- **The build fails on Vercel.** Every build runs lint, typecheck and the unit tests first, and the build log names each one that failed with the file and line. Run `pnpm check && pnpm build` locally to see the same error.
- **Spam is getting through.** Suspected spam is labeled, not blocked. If real spam becomes a problem, set `SPAM_MODE=block`.

## Accounts and transfer

Pomerelle's project lives in the developer's accounts by default. Everything account-specific comes from environment variables, so it can move.

| Service | Used for | Account | Status | How to hand it over |
|---|---|---|---|---|
| GitHub | Code | `gocougs2020/pomerelle` | Active | Transfer the repository (Settings, Transfer ownership), or add the new owner as an admin |
| Vercel | Hosting, cron, BotID, Blob | Developer's team | Not created yet | Transfer the project to the client's Vercel team ([Vercel docs](https://vercel.com/docs/projects/overview#transferring-a-project)); then re-create environment variables and the Blob store if Vercel doesn't move them |
| Domain and DNS | `pomerelle.com` | Pomerelle's current registrar | Pointing to the old site | At launch, point DNS at Vercel; the registrar doesn't change |
| Neon | Database | Developer's Neon account, via Vercel | Not created yet | Neon supports project transfer between organizations; or `pg_dump` and restore into the new database and update `DATABASE_URL` |
| Resend | Email | Developer's Resend account | Not set up | Add and verify the sending domain in the new account (needs DNS records), create a new key, update `RESEND_API_KEY` |
| Online store | Tickets, passes, guest accounts | Pomerelle's existing store provider | Active, unchanged | Not part of this project |

**Order for a transfer:**

1. Repository.
2. Database: dump and restore, or transfer.
3. Vercel project, with new environment variables.
4. Resend domain and key.
5. DNS last.

**Check afterward:**

- the home page and `/conditions` load;
- a contact form message arrives by email and appears in the `leads` table;
- the daily cron job runs (Vercel, Cron Jobs);
- staff can sign in, once the admin exists.

**New values needed after a move:**

- `DATABASE_URL` and `DATABASE_URL_UNPOOLED`;
- `BETTER_AUTH_SECRET` (staff sign in again);
- `RESEND_API_KEY` and `EMAIL_FROM`;
- `BLOB_READ_WRITE_TOKEN`;
- `CRON_SECRET`.
