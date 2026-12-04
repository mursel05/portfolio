import { expect, test } from "@playwright/test";
import { LOCALES, isDesktop, settle, skipIntro } from "./helpers";

test.describe("motion", () => {
  test("hover scramble never changes layout", async ({ page }, info) => {
    test.skip(!isDesktop(info), "hover effects only run with a fine pointer");
    await skipIntro(page);
    const problems: string[] = [];
    for (const locale of LOCALES) {
      await page.goto(locale || "/");
      await settle(page);
      const found = await page.evaluate(async () => {
        const out: string[] = [];
        const els = [...document.querySelectorAll<HTMLElement>("[data-scramble]")].filter((e) => e.getClientRects().length);
        for (const el of els) {
          el.scrollIntoView({ block: "center" });
          await new Promise((r) => setTimeout(r, 120));
          const before = el.getBoundingClientRect();
          const parent = el.parentElement!.getBoundingClientRect();
          const text = el.textContent;
          el.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
          let worst = 0;
          for (let i = 0; i < 8; i++) {
            await new Promise((r) => setTimeout(r, 40));
            const r = el.getBoundingClientRect();
            const p = el.parentElement!.getBoundingClientRect();
            worst = Math.max(worst, Math.abs(r.width - before.width), Math.abs(r.height - before.height), Math.abs(p.height - parent.height));
          }
          const deadline = performance.now() + 2000;
          while (el.textContent !== text && performance.now() < deadline) await new Promise((r) => setTimeout(r, 50));
          if (worst > 1) out.push(`"${text?.trim()}" moved ${worst.toFixed(1)}px`);
          if (el.textContent !== text) out.push(`"${text?.trim()}" did not restore its text`);
        }
        return { count: els.length, out };
      });
      expect(found.count, `scramble targets on ${locale || "/"}`).toBeGreaterThan(0);
      problems.push(...found.out.map((p) => `${locale || "/"}: ${p}`));
    }
    expect(problems).toEqual([]);
  });

  test("intro plays on first visit, background first, and a scroll skips it", async ({ page }) => {
    await page.goto("/?intro");
    await page.waitForTimeout(500);
    const state = await page.evaluate(() => ({
      running: document.documentElement.dataset.intro,
      bg: getComputedStyle(document.querySelector<HTMLElement>("[data-build-instant]")!).opacity,
      h1Shown: [...document.querySelectorAll<HTMLElement>("h1 .letter-rise-char")].some((c) => c.style.visibility === "visible"),
    }));
    expect(state.running).toBe("running");
    expect(Number(state.bg), "background visible before the agents build the heading").toBeGreaterThan(0);
    expect(state.h1Shown, "heading not typed yet while the background fades in").toBe(false);
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.intro ?? null), { timeout: 3000 }).toBeNull();
  });

  test("intro caret sits on the text baseline", async ({ page }) => {
    await page.goto("/?intro");
    const handle = await page.waitForFunction(
      () => {
        const c = document.querySelector("h1 .build-caret");
        if (!c) return null;
        const after = getComputedStyle(c, "::after");
        return { bottom: after.bottom, height: parseFloat(after.height), font: parseFloat(getComputedStyle(c).fontSize) };
      },
      undefined,
      { polling: 30, timeout: 20000 },
    );
    const m = (await handle.jsonValue())!;
    expect(m.bottom, "caret bottom on the baseline").toBe("0px");
    expect(m.height / m.font, "caret no taller than the capitals").toBeLessThanOrEqual(0.95);
  });

  test("reduced motion disables the intro and keeps content visible", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => document.documentElement.dataset.intro ?? null)).toBeNull();
    await expect(page.locator("h1")).toBeVisible();
    await ctx.close();
  });
});
