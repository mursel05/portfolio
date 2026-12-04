import { expect, test } from "@playwright/test";
import { ROUTES, settle, skipIntro, slug } from "./helpers";

test.use({ reducedMotion: "reduce" });

for (const route of ROUTES) {
  test(`visual ${route}`, async ({ page }) => {
    await skipIntro(page);
    await page.goto(route);
    await settle(page);
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => undefined))));
    await expect(page).toHaveScreenshot(`${slug(route)}.png`, {
      fullPage: true,
      mask: [page.locator("canvas")],
      timeout: 30_000,
    });
  });
}
