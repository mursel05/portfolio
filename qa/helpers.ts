import type { Page, TestInfo } from "@playwright/test";

export const LOCALES = ["", "/az", "/ru"] as const;
export const PAGES = ["", "/work", "/playground", "/info", "/contact"] as const;

export const ROUTES = LOCALES.flatMap((locale) => PAGES.map((page) => `${locale}${page}` || "/"));

export const KNOWN_AXE_EXCEPTIONS = ["color-contrast"];

export const isDesktop = (info: TestInfo) => info.project.name === "desktop";

export const slug = (route: string) => (route === "/" ? "home" : route.slice(1).replace(/\//g, "-"));

/** Answer Google Tag Manager with an empty script: QA must not depend on (or report to) third-party analytics. */
export async function stubAnalytics(page: Page) {
  await page.route(/googletagmanager\.com|google-analytics\.com/, (r) => r.fulfill({ status: 204, body: "" }));
}

export async function skipIntro(page: Page) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("intro-seen", "1");
    } catch {}
  });
}

/*
 * Jump to the very top or bottom and stay there.
 * - globals.css sets `scroll-behavior: smooth !important` on <html> (auto under reduced motion), so a plain window.scrollTo(0, y) animates and a
 *   test would measure the page mid-scroll: always jump with behavior "instant" (Lenis writes scroll the same way).
 * - The page keeps growing for a moment after load (ScrollTrigger pin spacing), so one jump lands short of the real
 *   bottom. Repeat until the target is reached and the page height has stopped changing.
 */
export async function jumpTo(page: Page, where: "top" | "bottom") {
  await page.evaluate(async (w) => {
    const target = () => (w === "top" ? 0 : document.documentElement.scrollHeight - innerHeight);
    let lastHeight = -1;
    for (let i = 0; i < 40; i++) {
      window.scrollTo({ top: target(), behavior: "instant" });
      await new Promise((r) => setTimeout(r, 150));
      const height = document.documentElement.scrollHeight;
      if (Math.abs(scrollY - target()) < 1 && height === lastHeight) return;
      lastHeight = height;
    }
    throw new Error(`jumpTo(${w}) never settled: scrollY ${scrollY}, target ${target()}`);
  }, where);
}

export async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  await page.evaluate(async () => {
    const step = Math.max(300, innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForTimeout(500);
}

export function collectErrors(page: Page, baseURL: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    const text = m.text();
    if (m.type() === "error") errors.push(`console.error: ${text.slice(0, 200)}`);
    if (/MISSING_MESSAGE/i.test(text)) errors.push(`missing i18n message: ${text.slice(0, 200)}`);
  });
  page.on("response", (r) => {
    if (r.status() >= 400 && r.url().startsWith(baseURL)) errors.push(`HTTP ${r.status()} ${r.url().replace(baseURL, "")}`);
  });
  return errors;
}
