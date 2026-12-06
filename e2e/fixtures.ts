import { test as base } from "@playwright/test";
import type { Page } from "@playwright/test";

// The app loads Montserrat and Rubik from Google Fonts. Blocking those
// requests keeps the suite offline and removes font downloads as a source of
// flakiness.
const FONT_HOSTS = /^https?:\/\/(?:fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

const clearStorage = () => {
  try {
    window.localStorage.clear();
    window.sessionStorage.clear();
  } catch {
    // Storage can be unavailable in a hardened browser context. The app does
    // not depend on it, so there is nothing else to reset.
  }
};

export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    await page.route(FONT_HOSTS, route => route.abort());
    await page.addInitScript(clearStorage);
    await page.goto("/");
    await use(page);
  },
});

export { expect } from "@playwright/test";
