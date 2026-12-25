import { expect, test } from "@playwright/test";
import { jumpTo, LOCALES, isDesktop, settle, skipIntro } from "./helpers";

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
      h1Shown: [...document.querySelectorAll<HTMLElement>("[data-tagline-text] span span")].some((c) => c.style.visibility === "visible"),
    }));
    expect(state.running).toBe("running");
    expect(Number(state.bg), "background visible before the agents build the heading").toBeGreaterThan(0);
    expect(state.h1Shown, "heading not typed yet while the background fades in").toBe(false);
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.intro ?? null), { timeout: 3000 }).toBeNull();
  });

  for (const locale of LOCALES) {
    test(`intro builds the sound toggle and language switcher on ${locale || "/"}`, async ({ page }) => {
      await page.goto(`${locale || "/"}?intro`);
      const bar = page.locator("[data-build]", { has: page.locator("button[aria-pressed]") });
      await expect(bar).toHaveCount(1);
      await expect(bar.locator("a[hreflang]")).toHaveCount(3);
      expect(await bar.evaluate((el) => getComputedStyle(el).opacity), "hidden until an agent builds it").toBe("0");
      await expect(bar.locator(".build-caret"), "typed by an agent").toBeAttached({ timeout: 10000 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.dataset.intro ?? null), { timeout: 20000 })
        .toBeNull();
      await expect(bar).toHaveCSS("opacity", "1");
      const toggle = bar.locator("button[aria-pressed]");
      const before = await toggle.innerText();
      await toggle.click();
      await expect(toggle, "label still updates after the typing spans are removed").not.toHaveText(before);
    });
  }

  test("intro has no idle agents", async ({ page }) => {
    await page.goto("/?intro");
    const agents = page.locator(".build-intro").getByText(/^agent-\d+$/);
    await expect(agents.first()).toBeAttached();
    const targets = page.locator("[data-build]:not([data-build-instant])");
    expect(await agents.count(), "no more agents than elements to build").toBeLessThanOrEqual(await targets.count());
  });

  test("intro caret sits on the text baseline", async ({ page }) => {
    await page.goto("/?intro");
    const handle = await page.waitForFunction(
      () => {
        const c = document.querySelector("[data-tagline] .build-caret");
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
    await expect(page.locator("[data-tagline]")).toBeVisible();
    await ctx.close();
  });
  test("hero tagline waits for the intro, then scrambles without moving the layout", async ({ page }) => {
    await page.goto("/?intro");
    const tagline = page.locator("[data-tagline-text]");
    const first = await tagline.textContent();
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => document.documentElement.dataset.intro ?? null)).toBe("running");
    expect(await tagline.textContent(), "no scramble while the intro runs").toBe(first);

    await page.locator(".build-intro button").click();
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.intro ?? null), { timeout: 3000 }).toBeNull();

    const result = await page.evaluate(async (initial) => {
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const snap = () => ({ tagline: box("[data-tagline]"), grid: box('[data-build="3"]') });
      const base = snap();
      const texts = new Set<string>();
      let worst = 0;
      const end = performance.now() + 7000;
      while (performance.now() < end) {
        await new Promise((r) => setTimeout(r, 100));
        const now = snap();
        for (const k of ["tagline", "grid"] as const) {
          worst = Math.max(worst, Math.abs(now[k].top - base[k].top), Math.abs(now[k].height - base[k].height));
        }
        texts.add(document.querySelector("[data-tagline-text]")!.textContent ?? "");
      }
      return { worst, changed: [...texts].some((t) => t !== initial) };
    }, first);
    expect(result.changed, "tagline rotates after the intro").toBe(true);
    expect(result.worst, "rotating tagline never shifts the hero layout (px)").toBeLessThanOrEqual(1);
  });

  test("reduced motion keeps one static tagline", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    const tagline = page.locator("[data-tagline-text]");
    const first = await tagline.textContent();
    await page.waitForTimeout(5500);
    expect(await tagline.textContent()).toBe(first);
    await ctx.close();
  });

  test("back to top: the button's own arrow is the hook, the winch stays put, everything cleans up", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/");
    await jumpTo(page, "bottom");
    await page.waitForTimeout(800);
    const button = page.locator("footer [data-hook]");
    const before = (await button.boundingBox())!;
    const startY = await page.evaluate(() => window.scrollY);
    await button.click();

    await page.waitForTimeout(1600);
    const winch = (await page.locator("[data-hook-winch]").boundingBox())!;
    expect(Math.abs(winch.x - before.x), "winch keeps the button's screen position (x)").toBeLessThanOrEqual(2);
    expect(Math.abs(winch.y - before.y), "winch keeps the button's screen position (y)").toBeLessThanOrEqual(2);
    expect(await page.evaluate(() => window.scrollY), "page is being reeled up").toBeLessThan(startY);
    const flight = await page.evaluate(() => ({
      hooks: document.querySelectorAll("[data-hook-icon]").length,
      hookSvgs: document.querySelectorAll("[data-hook-icon] svg").length,
      iconLeftWinch: !document.querySelector("[data-hook-winch] svg"),
      hookTop: document.querySelector("[data-hook-icon]")?.getBoundingClientRect().top ?? Infinity,
    }));
    expect(flight.hooks, "exactly one hook, no second one").toBe(1);
    expect(flight.hookSvgs, "the hook is the moved arrow icon").toBe(1);
    expect(flight.iconLeftWinch, "the arrow has left its slot in the winch").toBe(true);
    expect(flight.hookTop, "the hook is caught on the top edge").toBeLessThan(24);

    await expect
      .poll(
        () =>
          page.evaluate(() => ({
            top: Math.round(window.scrollY),
            overlays: document.querySelectorAll("body > canvas, [data-hook-winch], [data-hook-icon]").length,
          })),
        { timeout: 8000 },
      )
      .toEqual({ top: 0, overlays: 0 });
    await expect(button).toHaveCSS("visibility", "visible");
  });

  test("reduced motion: back to top jumps with no rope", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await jumpTo(page, "bottom");
    await page.waitForTimeout(500);
    await page.locator("footer [data-hook]").click();
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY)), { timeout: 3000 }).toBe(0);
    expect(await page.evaluate(() => document.querySelectorAll("body > canvas, [data-hook-winch]").length)).toBe(0);
    await ctx.close();
  });

  test("cursor: tilted at rest, upright on links, a tall caret with dimmed chevrons over text", async ({ page }, info) => {
    test.skip(!isDesktop(info), "the custom cursor only runs with a fine pointer");
    await skipIntro(page);
    await page.goto("/");
    await settle(page);
    const read = () =>
      page.evaluate(() => {
        const el = document.querySelector<HTMLElement>("[data-cursor-state]")!;
        const m = new DOMMatrix(getComputedStyle(el).transform);
        const bar = el.querySelector("line")!.transform.baseVal.consolidate()?.matrix;
        const chev = el.querySelector("path")!;
        const cm = chev.transform.baseVal.consolidate()?.matrix;
        return {
          state: el.dataset.cursorState,
          rotate: Math.round((Math.atan2(m.b, m.a) * 180) / Math.PI),
          barAngle: bar ? Math.round((Math.atan2(bar.b, bar.a) * 180) / Math.PI) : 0,
          barScale: bar ? Math.round(Math.hypot(bar.a, bar.b) * 100) / 100 : 1,
          chevScale: cm ? Math.round(Math.hypot(cm.a, cm.b) * 100) / 100 : 1,
          chevOpacity: Math.round(Number(getComputedStyle(chev).opacity) * 100) / 100,
        };
      });

    await page.locator("p:visible").first().hover();
    await page.waitForTimeout(500);
    expect(await read(), "over text: upright, tall caret, chevrons smaller and dimmed").toEqual({ state: "text", rotate: 0, barAngle: -90, barScale: 0.95, chevScale: 0.7, chevOpacity: 0.5 });

    await page.locator("nav a").first().hover();
    await page.waitForTimeout(500);
    expect(await read(), "over a link: upright </>").toEqual({ state: "link", rotate: 0, barAngle: -68, barScale: 0.57, chevScale: 1, chevOpacity: 1 });

    const img = page.locator("img[data-shot]").first();
    await img.scrollIntoViewIfNeeded();
    await img.hover({ force: true });
    await page.waitForTimeout(500);
    expect(await read(), "elsewhere: tilted </>").toMatchObject({ state: "default", rotate: 45, barAngle: -68 });
  });

  test("subdomain mini PC switches apps, types the host and keeps its size", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/playground");
    await settle(page);
    const section = page.locator("[data-subdomains]");
    await section.scrollIntoViewIfNeeded();
    const chips = section.locator('[role="toolbar"] button');
    const count = await chips.count();
    expect(count, "one taskbar chip per subdomain").toBeGreaterThan(1);
    const screen = section.locator("[data-screen]");
    const before = (await screen.boundingBox())!;
    for (let i = count - 1; i >= 0; i--) {
      await chips.nth(i).click();
      await expect(chips.nth(i)).toHaveAttribute("aria-pressed", "true");
      const host = (await section.locator("ul button").nth(i).textContent())!.trim();
      await expect(section.locator("[data-address]")).toHaveText(host, { timeout: 3000 });
      await expect(section.locator(`a[href="https://${host}"]`)).toBeVisible();
      const now = (await screen.boundingBox())!;
      expect(Math.abs(now.height - before.height), "monitor height stays fixed (px)").toBeLessThanOrEqual(1);
    }
  });

  test("reduced motion: subdomain mini PC shows the full host at once", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/playground");
    const section = page.locator("[data-subdomains]");
    await section.scrollIntoViewIfNeeded();
    const chips = section.locator('[role="toolbar"] button');
    await chips.nth(1).click();
    const host = (await section.locator("ul button").nth(1).textContent())!.trim();
    await expect(section.locator("[data-address]")).toHaveText(host, { timeout: 200 });
    await ctx.close();
  });

  for (const reducedMotion of ["reduce", "no-preference"] as const) {
    const reduced = reducedMotion === "reduce";

    test(`${reducedMotion}: a programmatic scrollTo ${reduced ? "lands at once" : "stays smooth"}`, async ({ browser }) => {
      const ctx = await browser.newContext({ reducedMotion });
      const page = await ctx.newPage();
      await skipIntro(page);
      await page.goto("/");
      await jumpTo(page, "top");
      const { behavior, target, right } = await page.evaluate(() => {
        const target = Math.min(1200, document.documentElement.scrollHeight - innerHeight);
        window.scrollTo(0, target);
        return { behavior: getComputedStyle(document.documentElement).scrollBehavior, target, right: Math.round(scrollY) };
      });
      expect(target).toBeGreaterThan(300);
      expect(behavior).toBe(reduced ? "auto" : "smooth");
      if (reduced) expect(right).toBe(target);
      else expect(right).toBeLessThan(target);
      await expect.poll(() => page.evaluate(() => Math.round(scrollY)), { timeout: 3000 }).toBe(target);
      await ctx.close();
    });

    test(`${reducedMotion}: a click on the scrollbar track ${reduced ? "jumps" : "scrolls smoothly"}`, async ({ browser }) => {
      const ctx = await browser.newContext({ reducedMotion, viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await skipIntro(page);
      await page.goto("/");
      await jumpTo(page, "top");
      await page.evaluate(() => {
        const w = window as Window & { firstScroll?: number };
        addEventListener("scroll", () => (w.firstScroll ??= Math.round(scrollY)), { once: true });
      });
      await page.mouse.click(1440 - 4, 900 - 4);
      const max = await page.evaluate(() => Math.round(document.documentElement.scrollHeight - innerHeight));
      await expect.poll(() => page.evaluate(() => Math.round(scrollY)), { timeout: 3000 }).toBeGreaterThan(max - 2);
      const first = await page.evaluate(() => (window as Window & { firstScroll?: number }).firstScroll ?? -1);
      if (reduced) expect(first).toBeGreaterThan(max - 2);
      else expect(first).toBeLessThan(max / 2);
      await ctx.close();
    });
  }
});
