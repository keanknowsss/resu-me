import { test as base } from "@playwright/test";
import type { Page } from "@playwright/test";

// The app loads Montserrat and Rubik from Google Fonts. Blocking those
// requests keeps the suite offline and removes font downloads as a source of
// flakiness.
const FONT_HOSTS = /^https?:\/\/(?:fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    await page.route(FONT_HOSTS, route => route.abort());
    await page.goto("/");
    await use(page);
  },
});

export { expect } from "@playwright/test";
