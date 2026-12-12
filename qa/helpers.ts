import type { Page, TestInfo } from "@playwright/test";

export const LOCALES = ["", "/az", "/ru"] as const;
export const PAGES = ["", "/work", "/playground", "/info", "/contact"] as const;

export const ROUTES = LOCALES.flatMap((locale) => PAGES.map((page) => `${locale}${page}` || "/"));

export const KNOWN_AXE_EXCEPTIONS = ["color-contrast"];

export const isDesktop = (info: TestInfo) => info.project.name === "desktop";

export const slug = (route: string) => (route === "/" ? "home" : route.slice(1).replace(/\//g, "-"));

export async function skipIntro(page: Page) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("intro-seen", "1");
    } catch {}
  });
}

export async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  await page.evaluate(async () => {
    const step = Math.max(300, innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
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
