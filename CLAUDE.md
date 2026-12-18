# CLAUDE.md — mursal.dev portfolio

Personal portfolio of **Mursal Haxverdiyev** (Software Engineer / Full-Stack Developer, Azerbaijan).
Live: https://mursal.dev · Test: https://test.mursal.dev · Repo: `mursel05/portfolio`

> The separate repo `mursel05/portfolio-pc` (MurselOS, desktop-style UI) is a different project. Don't mix them.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict, no `any`)
- Tailwind CSS v4, GSAP, Lenis (smooth scroll), lucide-react
- next-intl v4: locales `en` (default, no prefix), `az`, `ru` (`localePrefix: "as-needed"`, no auto locale detection)
- Prisma 7 + PostgreSQL (`@prisma/adapter-pg`): only for the self-hosted analytics (`/api/track`, `/stats`)
- Resend: contact form email (`/api/contact`)
- Deployed on Vercel. DNS is on Cloudflare.

## Layout

```
src/app/[locale]/        pages: / (home), /work, /playground (live *.mursal.dev apps), /info, /contact, /stats (password-protected, noindex)
src/app/api/             contact (Resend), track (analytics)
src/app/robots.ts        robots; disallows /api and /stats; previews are noindex
src/app/sitemap.ts       sitemap with hreflang alternates for every locale
src/components/layout/   Navbar, Footer, LocaleSwitcher, CustomCursor, CustomScrollbar, Tracker
src/components/pages/    one folder per page (home/Hero, Projects, Services; work; playground; info; contact)
src/i18n/locales/        en.json, az.json, ru.json: ALL user-facing text
src/lib/seo.ts           SITE_URL, NAME, JOB_TITLE, pageMetadata(), personJsonLd(), hreflang helpers
src/lib/work.ts          locale-independent data: projects, experience, education, certificates
src/lib/info.ts          email, phone, socials
src/proxy.ts             next-intl middleware (Next 16 "proxy")
docs/content-brief.md    positioning, audience, keywords and copy rules: READ before editing any text
```

## Commands

```bash
npm run dev      # localhost:3000
npm run build    # must pass before any push
npm run lint
```

If a build can't run in the cloud sandbox (e.g. Google Fonts blocked), run it on the local machine ("honor") instead of skipping it.

Env vars: see `.env.example` (`NEXT_PUBLIC_APP_URL`, `RESEND_*`, `DATABASE_URL`, `STATS_*`). Never print or commit real values.

## Branches & release

- `main`: integration branch. `production`: what mursal.dev serves. `test`: deploys to test.mursal.dev (same Vercel project).
- Normal flow: work → commit to `main` → (optional) push to `test` to preview → merge `main` into `production`.
- **Never merge into `production` or force-push without explicit approval.**
- Previews are automatically noindex (`INDEXABLE` in `seo.ts` checks `VERCEL_ENV`). Keep it that way.
- Conventional commits: `feat:`, `fix:`, `chore:`, `content:`, `feat(seo):`, `feat(i18n):`.

## Content & i18n rules

- **No hard-coded user-facing strings in components.** Add every key to all three locale files in the same commit; key sets must stay identical.
- Data that doesn't change per language (names, stacks, dates, images, URLs) lives in `src/lib/work.ts`; translated text lives in the messages under the same id.
- Write each locale natively, not as a literal translation of English. Follow `docs/content-brief.md` for tone and per-locale keywords.
- Name spelling: **"Mursal Haxverdiyev"** in en/ru Latin text and metadata; **"Mürsəl"** in the Azerbaijani locale. Never "Hakhverdiyev" in text (the LinkedIn URL slug is the only exception, since it's a real URL).
- Title: "Software Engineer" is the role/CV title; "Full-Stack Developer" is the SEO/meta title. Keep both consistent with the CV (`mursel05/resume`).
- **Never invent facts:** no made-up metrics, clients, years, team sizes, or languages spoken. Use only facts from `docs/content-brief.md` → "Fact sheet". If a claim needs a number that isn't there, ask.
- Azerbaijani: uppercase text uses dotted-İ rules. Keep English brand and tech names (Next.js, NestJS, Microsol…) out of Azerbaijani uppercasing (existing fix; don't regress it).
- Russian: Anton SC has no Cyrillic, so `ru` display text uses Oswald (see `globals.css`). Check headings at `/ru` after any copy change; long Russian words overflow easily.
- Keep line breaks (`\n`) in hero/intro strings deliberate; they are part of the layout.

## SEO rules

- Every page exports `generateMetadata` via `pageMetadata()` with a locale-specific `meta.*` title and description from messages.
- Titles ≤ 60 chars, descriptions 140–160 chars, per locale; include name + role + 1–2 primary keywords.
- One `<h1>` per page. Images need meaningful `alt` text (decorative images: `alt=""`).
- Keep `personJsonLd()` in sync with real facts (jobTitle, knowsAbout, knowsLanguage, sameAs, alternateName).
- New pages: add to `sitemap.ts` `pages` and translate their `meta.*` keys.
- Don't block `/` paths in robots except `/api/` and `/stats`.

## Design rules

- This site has its own design: off-white `#F3F0EC`, near-black `#0A0A0A`, Anton SC / Oswald display, Geist body, big uppercase headings, GSAP motion, custom cursor and scrollbar. **Respect it**; don't apply a generic theme or the "Mursal SaaS Base" design system here.
- Animations must not hurt Core Web Vitals or accessibility (respect `prefers-reduced-motion` when adding motion).
- Test at mobile (375px) and desktop widths in all three locales.

## Done means

1. `npm run build`, `npm run lint` and `npm run qa` pass (see `.claude/skills/qa/SKILL.md`; every new animation ships with its own check in `qa/motion.spec.ts`).
2. All three locales render (check `/`, `/az`, `/ru`) with no missing-key warnings.
3. Changes are previewed on test.mursal.dev when they affect visible content.
4. Say clearly what was verified and what wasn't.
