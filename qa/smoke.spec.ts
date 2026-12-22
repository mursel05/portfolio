import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { KNOWN_AXE_EXCEPTIONS, LOCALES, ROUTES, collectErrors, settle, skipIntro, stubAnalytics } from "./helpers";

for (const route of ROUTES) {
  test.describe(`page ${route}`, () => {
    test.beforeEach(async ({ page }) => {
      await stubAnalytics(page);
      await skipIntro(page);
    });

    test("loads without errors, overflow or broken basics", async ({ page, baseURL }) => {
      const errors = collectErrors(page, baseURL!);
      const res = await page.goto(route);
      expect(res?.status(), "HTTP status").toBeLessThan(400);
      await settle(page);

      const dom = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        return {
          overflow: document.documentElement.scrollWidth - vw,
          h1: document.querySelectorAll("h1").length,
          noAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).map((i) => i.src),
          broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
          title: document.title,
          description: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
        };
      });

      expect(errors, "console/runtime/network errors").toEqual([]);
      expect(dom.overflow, "horizontal overflow (px)").toBeLessThanOrEqual(1);
      expect(dom.h1, "exactly one h1").toBe(1);
      expect(dom.noAlt, "images without alt").toEqual([]);
      expect(dom.broken, "broken images").toEqual([]);
      expect(dom.title.length, "title length").toBeLessThanOrEqual(60);
      expect.soft(dom.description.length, "meta description 140-160 chars").toBeGreaterThanOrEqual(140);
      expect.soft(dom.description.length, "meta description 140-160 chars").toBeLessThanOrEqual(160);
    });

    test("has no axe accessibility violations", async ({ page }) => {
      await page.goto(route);
      await settle(page);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .disableRules(KNOWN_AXE_EXCEPTIONS)
        .analyze();
      const summary = results.violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes[0]?.target.join(" ")}`);
      expect(summary).toEqual([]);
    });
  });
}

test("every internal link resolves", async ({ page, request }) => {
  const hrefs = new Set<string>();
  for (const route of ROUTES) {
    await page.goto(route);
    const found = await page.$$eval("a[href^='/']", (as) => as.map((a) => a.getAttribute("href")!));
    found.forEach((h) => hrefs.add(h));
  }
  const bad: string[] = [];
  for (const href of hrefs) {
    const res = await request.get(href);
    if (res.status() >= 400) bad.push(`${href} -> ${res.status()}`);
  }
  expect(bad).toEqual([]);
});

test("unknown routes render the 404 page", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveCount(1);
});

test("tab title: away message while hidden, greeting on return, then the page title again", async ({ page }) => {
  await skipIntro(page);
  const expected = { "": ["// TODO: come back", "200 OK, welcome back"], "/az": ["// TODO: geri qayıt", "200 OK, yenidən xoş gəldin"] };
  for (const [locale, [away, back]] of Object.entries(expected)) {
    await page.goto(`${locale}/work`);
    await settle(page);
    const title = await page.title();
    const setVisibility = (state: "hidden" | "visible") =>
      page.evaluate((s) => {
        Object.defineProperty(document, "visibilityState", { value: s, configurable: true });
        document.dispatchEvent(new Event("visibilitychange"));
      }, state);

    await setVisibility("hidden");
    expect(await page.title()).toBe(away);
    await setVisibility("visible");
    expect(await page.title()).toBe(back);
    await expect.poll(() => page.title(), { timeout: 4000 }).toBe(title);
  }
});

test("footer bottom row stays clickable under the CTA's descenders in every locale", async ({ page }, info) => {
  await skipIntro(page);
  // The failure was width-dependent (the CTA font scales to the footer width), so the desktop project sweeps widths.
  const widths = info.project.name === "desktop" ? [480, 640, 768, 1024, 1280, 1366, 1440, 1920] : [page.viewportSize()!.width];
  const height = page.viewportSize()!.height;
  const blocked: string[] = [];
  for (const locale of LOCALES) {
    await page.goto(locale || "/");
    await settle(page);
    for (const width of widths) {
      await page.setViewportSize({ width, height });
      await page.locator("footer [data-hook]").scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      const hits = await page.evaluate(() => {
        const row = document.querySelector("footer [data-hook]")!.parentElement!;
        return [...row.children]
          .filter((el) => el.getClientRects().length)
          .flatMap((el) => {
            const r = el.getBoundingClientRect();
            return [0.1, 0.5, 0.9].map((fx) => {
              const top = document.elementFromPoint(r.left + r.width * fx, r.top + r.height / 2);
              return top === el || el.contains(top) ? null : `${el.textContent?.trim()} covered by ${top?.className}`;
            });
          })
          .filter(Boolean);
      });
      blocked.push(...hits.map((h) => `${locale || "/en"} @${width}px: ${h}`));
    }
  }
  expect(blocked, "footer items must be the topmost element where they are drawn").toEqual([]);
});
