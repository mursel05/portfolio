---
name: qa
description: Use before any push to test or production, after any visual, motion, layout or copy change, or when asked to "test", "QA" or "check" the portfolio. Runs the Playwright QA suite (smoke, accessibility, motion, visual regression) across en/az/ru and mobile/tablet/desktop, then reports findings by severity.
---

# Portfolio QA

The suite lives in `qa/` and runs against a production build (`next start` on port 3100). Never report a change as done until it has passed.

## Run it

| Command | When |
|---|---|
| `npm run qa` | Before every push to `test` or `production`. Builds, then runs every project (mobile 390, tablet 768, desktop 1440). |
| `npm run qa:fast` | While iterating. Desktop + mobile only, reuses the last build (run `npm run build` after code changes). |
| `npm run qa:visual:update` | Only after a visual change that is intended and reviewed. Rewrites the reference screenshots. |
| `npx playwright show-report qa/report` | Open the HTML report with diffs, traces and failure screenshots. |

Against a deployed URL: `QA_BASE_URL=https://test.mursal.dev npx playwright test -c qa/playwright.config.ts --grep-invert visual` (test.mursal.dev is behind Vercel auth for fresh browsers, so prefer local).

If the device's Next.js dev server is running on 3000, leave it; the suite uses its own server on 3100.

## What it checks

- `smoke.spec.ts`: every route in en/az/ru returns < 400, no console errors, page errors, failed requests or missing i18n messages, no horizontal overflow, exactly one `h1`, every image has `alt` and loads, title ≤ 60 chars, meta description 140–160 chars (soft), axe WCAG 2 A/AA, all internal links resolve, 404 route works.
- `motion.spec.ts`: hover scramble changes no element or parent size by more than 1px and restores its text; the intro runs on `?intro` with the background visible first and a scroll skips it; the intro caret sits on the baseline at cap height; reduced motion disables the intro.
- `visual.spec.ts`: full-page screenshots of every route per project with reduced motion, canvases masked, 1% pixel tolerance. References live in `qa/__screenshots__/<project>/`.

## Rules

1. **Every new animation or interaction gets its own check in `qa/motion.spec.ts`** in the same commit: what must stay true (layout does not shift, text restores, works with reduced motion, no errors on touch). A feature without a check is not done.
2. **Prove a new check can fail.** Run it once against the old code or a deliberately broken version before trusting it.
3. **Test what users see first**: intro, first viewport, hover states, mobile 375–390 px, all three locales. Do not skip the intro by scrolling when the change touches the intro.
4. **Visual diffs are reviewed, not rubber-stamped.** On a failing visual test, open the diff in the report. Update references only if the change was intended; say which screenshots changed and why.
5. **Known exceptions** are listed in `qa/helpers.ts` (`KNOWN_AXE_EXCEPTIONS`). Currently `color-contrast`: the light grey `#ADADAD` text is a design decision pending Mursal's answer. Do not add exceptions without telling him.
6. **Distrust your own harness.** If a check reports something surprising, verify it by hand (a screenshot or DOM measurement) before fixing or dismissing it; report false positives and fix the check.

## Report format

Start with the verdict (ship / don't ship), then findings ranked high → medium → low, each with: what, where (route @ project), evidence (number, screenshot or error text), status (fixed / needs decision / not fixed). End with what was not tested.
