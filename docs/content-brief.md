# Content brief — mursal.dev (EN · AZ · RU)

Source of truth for every text rewrite. Read with `CLAUDE.md`. Status: **applied** (copy rewrite shipped on `feat/copy-and-motion`); keep this file as the rulebook for future edits.

## 1. Goal

Get Mursal hired or contracted. In priority order:
1. **International remote full-stack roles** (recruiters, hiring managers, founders): mostly EN.
2. **Local roles and freelance clients in Azerbaijan**: AZ, some RU.
3. **Russian-speaking clients/employers** (Baku companies, CIS remote): RU.

Every page should answer within 5 seconds: *who is this, what does he build, is it real (proof), how do I reach him.*

## 2. Positioning

**One line (EN):** Full-stack developer who builds production web apps end to end: NestJS/Node.js backends, PostgreSQL, and fast Next.js interfaces.

Differentiators to lean on (all real):
- Ships complete products alone or leading a small team, from DB schema and APIs to UI, payments and deployment.
- Backend depth, not only frontend: NestJS, Prisma/PostgreSQL, Redis, WebSockets, JWT auth, Docker, CI/CD.
- Real shipped products with live domains: Storo, 3ssay, Jeff, Hiri, Morninx (+ FastChat, see decisions).
- Strong UI/motion craft (GSAP, Three.js) as a bonus, not the headline.
- AI integration in a real product (3ssay: LLM-based essay scoring).

Avoid: "passionate", "ninja", "rockstar", "pixel-perfect", "cutting-edge", vague "solutions". No buzzword lists in prose; stacks go in stack fields.

## 3. Voice

Direct, concrete, confident, short sentences. First person ("I build…"). Show proof over adjectives: name the product, the stack, the result.
- **EN:** plain international English, no idioms that don't translate.
- **AZ:** natural modern Azerbaijani; keep tech terms in English (API, backend, Next.js), don't force translations like "arxa tərəf". Use "Mürsəl".
- **RU:** neutral business Russian; "full-stack разработчик", "бэкенд", "фронтенд" are fine. Avoid word-for-word calques from English.

## 4. Keywords (hypotheses, validate in Search Console after 4–6 weeks)

| | Primary | Secondary |
|---|---|---|
| EN | Mursal Haxverdiyev · full-stack developer Azerbaijan · Next.js NestJS developer | remote full-stack developer · Node.js developer Baku · React Next.js developer · TypeScript developer |
| AZ | Mürsəl Haxverdiyev · full-stack developer Bakı · proqramçı | veb sayt hazırlanması · Next.js developer Azərbaycan · backend developer · veb tətbiq hazırlanması |
| RU | Мурсал Хахвердиев (spelling: see decisions) · full-stack разработчик Баку | разработчик Next.js · NestJS разработчик · создание сайтов Баку · веб-приложения под ключ |

Rules: name + primary keyword in each locale's home title/description and H1 area; one primary keyword per page; no stuffing.

## 5. Page-by-page plan

**Home (`/`)**
- H1 is currently "Hi, I'm Mursal". Keep the style, but make the role part of the H1 (e.g. visually-same H1 containing name + "Full-Stack Developer"), or a visible role line right under it.
- Hero intro: what I build + for whom + availability ("open to remote roles and projects", since Microsol ended Nov 2026).
- Projects: each = what it is (1 line) → what I built (1–2 lines, my role) → stack → **live link**.
- Services: "What I do", 4 items (Full-stack products · Backend & APIs · Frontend & motion · DevOps & deployment). Done.
- Stats line: keep only verifiable numbers.

**Work (`/work`)**
- Projects with links + case-study-style summaries (problem → my build → stack).
- Experience: 2 short lines per role, start with the strongest verb + concrete scope. Microsol summary must be past tense.

**Info (`/info`)**
- About: 3–4 sentences: who, what, how I work, what I'm looking for. Mention the Master's (Digital Government, started 2026) and the GPA.
- Languages section: must match reality (see decisions).

**Contact (`/contact`)**
- Clear CTA: what to send me (role, project, timeline). Response-time promise only if true.

**Meta (all locales):** rewrite every `meta.*` title/description per the SEO rules in `CLAUDE.md`.

## 6. Fact sheet (only these facts may appear)

- Name: Mursal Haxverdiyev (AZ: Mürsəl Haxverdiyev). Based in Baku, Azerbaijan (UTC+4); overlaps EU working hours. Open to remote full-stack roles and freelance.
- Titles: Software Engineer (CV/role), Full-Stack Developer (SEO).
- Experience: Microsol, Software Engineer (Feb 2026 – Nov 2026) · TogeTech, Software Engineer, freelance, led a team (Sep 2025 – Feb 2026) · SHI Studio, freelance (Apr 2025 – Dec 2025) · Prepare.sh, Software Engineer (Jul 2024 – Apr 2025) · Sabah.Hub, Frontend Developer (Apr 2023 – Nov 2024). Total: 3+ years.
- Education: Bachelor of Computer Science, The Academy of Public Administration under the President of the Republic of Azerbaijan (2022–2026, GPA 95.3/100) · Master of Digital Government, same academy (from Sep 2026).
- Projects: Storo (storo.az, multi-tenant commerce: buyers/sellers/wholesalers/admin; Next.js, NestJS, Prisma, PostgreSQL, Redis, WebSockets) · 3ssay (3ssay.tech, AI essay evaluation with Gemini, scores + feedback, Paddle payments) · Jeff (jeff.az, company site, Next.js + NestJS + PostgreSQL, payments) · Hiri (hiri.az, job posting + applications) · Morninx (morninx.az, 3D/Three.js + GSAP) · FastChat (fastchat.mursal.dev, real-time chat: messaging, voice messages, video calls, file sharing; Next.js, Node.js + WebSockets, MongoDB, Docker, Nginx, Northflank). Not yet on site.
- Certificates: as listed in `src/lib/work.ts`.
- Languages: Azerbaijani (native), English (upper-intermediate), Russian (elementary). RU copy must not imply working in Russian.
- No metrics (users, revenue, performance %). Mursal chose not to publish numbers (Nov 2026): don't add any.
- Featured project repos are private/client code: no GitHub links for them. The site's own repo (mursel05/portfolio) is linked in the footer as a code sample.
- FastChat: deliberately NOT featured (decision, Nov 2026).

## 7. Technical SEO checklist for the rewrite

- [ ] Add `url` to each project in `work.ts` and render it as a real link (`rel="noopener"`, external).
- [ ] Role keyword inside or right next to the home H1.
- [ ] Add RU (and confirmed) spelling to `ALTERNATE_NAMES`; update `knowsLanguage` to real languages.
- [ ] Per-locale `meta.*` titles ≤ 60 chars, descriptions 140–160 chars.
- [ ] Consider `CreativeWork`/`SoftwareApplication` JSON-LD for projects (only after links exist).
- [ ] Verify sitemap + hreflang in Google Search Console and Yandex Webmaster (RU traffic).
- [ ] After deploy: check `/`, `/az`, `/ru` rich results + OG preview.

## 8. Open decisions (need Mursal)

1. ~~Russian level~~: **resolved, elementary.** List as "Russian, Elementary"; add `ru` to `knowsLanguage`; RU page stays neutral (no "write to me in Russian").
2. **Russian name spelling:** "Мурсал Хахвердиев" or another form you use in documents?
3. **FastChat:** add as a featured project? (Recommended: it's the strongest real-time/backend proof.)
4. **Availability wording:** "open to remote full-time roles", "freelance", or both?
5. **Phone number:** keep it public, or email/LinkedIn only (less spam, common for international roles)?

## 9. Process

1. Resolve section 8 → update this file.
2. Rewrite EN first (source), then write AZ and RU natively from the brief (not from EN word by word).
3. Implement section 7 alongside the copy.
4. Build + lint → push to `test` → review on test.mursal.dev in all 3 locales → after approval, merge to `main`, then to `production`.
