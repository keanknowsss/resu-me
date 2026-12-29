import { test as base } from "@playwright/test";
import type { Page } from "@playwright/test";

// The app loads Commissioner from Google Fonts. Blocking those
// requests keeps the suite offline and removes font downloads as a source of
// flakiness.
const FONT_HOSTS = /^https?:\/\/(?:fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    await page.route(FONT_HOSTS, route => route.abort());
    await page.goto("/");
    // A first visit opens in the Template picker.
    await page.getByRole("button", { name: "Classic" }).click();
    await use(page);
  },
});

export { expect } from "@playwright/test";
