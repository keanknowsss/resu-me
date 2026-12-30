import type { Page } from "@playwright/test";
import { extractPdfText } from "../src/test/pdfText";
import { expect, test } from "./fixtures";
import {
  boxOf,
  changeTemplateButton,
  expectPreviewToChange,
  exportPdfBytes,
  menuButton,
  overlap,
  previewPages,
  previewRevision,
  templateChoice,
  undoButton,
  viewButton,
  waitForPreview,
} from "./helpers";

const PHONE = { width: 390, height: 844 };
const TABLET = { width: 820, height: 1180 };
const WIDE = { width: 1440, height: 900 };

const zoomIn = (page: Page) => page.getByRole("button", { name: "Zoom in" });
const zoomOut = (page: Page) => page.getByRole("button", { name: "Zoom out" });
const level = (page: Page) => page.getByRole("button", { name: /reset Zoom to 100%/ });
/** What scrolls when a Page is larger than its room. */
const scroller = (page: Page) => page.getByRole("region", { name: "Preview Pages" });
const pageWidth = async (page: Page) => (await boxOf(previewPages(page).first())).width;

/** The first Page's width as a percentage of `fitted`. */
const sizeAgainst = (page: Page, fitted: number) => async () =>
  Math.round(((await pageWidth(page)) / fitted) * 100);

const scrollPlace = (page: Page) =>
  scroller(page).evaluate(el => [el.scrollLeft, el.scrollTop]);

/** Which point of a Page is at the centre of the view, as fractions of its size. */
const atCentre = (page: Page, index: number) =>
  scroller(page).evaluate((el, index) => {
    const box = el.getBoundingClientRect();
    const shown = el.querySelectorAll("canvas")[index].getBoundingClientRect();

    return {
      across: (box.left + el.clientWidth / 2 - shown.left) / shown.width,
      down: (box.top + el.clientHeight / 2 - shown.top) / shown.height,
      width: shown.width,
      height: shown.height,
    };
  }, index);

/** Checks that the Pages are drawn at 150% of the size that fits here, and leaves them so. */
async function expectDrawnAt150(page: Page) {
  const zoomed = await pageWidth(page);
  await zoomTo(page, 100);
  expect(Math.round((zoomed / (await pageWidth(page))) * 100)).toBe(150);
  await zoomTo(page, 150);
}

/** Does `change`, and waits for the Pages to be redrawn after it. */
async function redrawnAfter(page: Page, change: () => Promise<unknown>) {
  const revision = await previewRevision(page);
  await change();
  await expectPreviewToChange(page, revision);
}

/** Presses until the Zoom is `percent`, and waits for the Pages to be drawn at it. */
async function zoomTo(page: Page, percent: number) {
  const from = parseInt(await level(page).innerText(), 10);
  const button = percent > from ? zoomIn(page) : zoomOut(page);
  const revision = await previewRevision(page);

  for (let press = 0; press < Math.abs(percent - from) / 25; press += 1) await button.click();
  await expect(level(page)).toHaveText(`${percent}%`);
  await expectPreviewToChange(page, revision);
}

/** Every side of the Pages can be scrolled into the view, and the app doesn't scroll sideways. */
async function expectEveryEdgeInReach(page: Page) {
  const edges = await scroller(page).evaluate(el => {
    const pages = el.querySelectorAll("canvas");
    const first = pages[0];
    const last = pages[pages.length - 1];
    const box = () => el.getBoundingClientRect();

    el.scrollTo(0, 0);
    const start = {
      left: first.getBoundingClientRect().left - box().left,
      top: first.getBoundingClientRect().top - box().top,
    };
    el.scrollTo(el.scrollWidth, el.scrollHeight);

    return {
      ...start,
      right: box().left + el.clientWidth - last.getBoundingClientRect().right,
      bottom: box().top + el.clientHeight - last.getBoundingClientRect().bottom,
    };
  });

  for (const space of Object.values(edges)) expect(space).toBeGreaterThanOrEqual(-1);
  expect(
    await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth - root.clientWidth;
    })
  ).toBe(0);
}

/** Removes an Entry, which shows a toast, and checks that it leaves the controls alone. */
async function expectToastClearOfControls(page: Page, choose: () => Promise<void>) {
  await choose();
  await page.getByRole("button", { name: /^Remove Work Experience 1/ }).click();
  const toast = page.locator("[data-sonner-toast]");
  await expect(toast).toHaveAttribute("data-mounted", "true");

  const preview = viewButton(page, "Preview");
  if (await preview.isVisible()) await preview.click();
  for (const control of [zoomOut(page), level(page), zoomIn(page)]) {
    await expect(control).toBeVisible();
    await expect.poll(() => overlap(toast, control)).toBe(false);
  }
}

test.describe("Zoom", () => {
  test.beforeEach(async ({ page }) => {
    await waitForPreview(page);
  });

  test("changes the size of every Page by steps of 25, and resets", async ({ page }) => {
    const fitted = await pageWidth(page);

    await expect(level(page)).toHaveText("100%");
    await zoomIn(page).click();
    await expect(level(page)).toHaveText("125%");
    await expect.poll(sizeAgainst(page, fitted)).toBe(125);
    const second = await boxOf(previewPages(page).nth(1));
    expect(Math.round((second.width / fitted) * 100)).toBe(125);

    await level(page).click();
    await expect(level(page)).toHaveText("100%");
    await expect.poll(sizeAgainst(page, fitted)).toBe(100);
  });

  test("stops at 50% and 200%, keeping the keyboard's focus", async ({ page }) => {
    const fitted = await pageWidth(page);

    for (const [button, limit, size] of [
      [zoomOut(page), "50%", 50],
      [zoomIn(page), "200%", 200],
    ] as const) {
      await button.focus();
      for (let press = 0; press < 7; press += 1) await page.keyboard.press("Enter");

      await expect(level(page)).toHaveText(limit);
      await expect(button).toHaveAttribute("aria-disabled", "true");
      await expect(button).toHaveCSS("color", "rgb(116, 137, 124)");
      await expect(button).toBeFocused();
      await expect.poll(sizeAgainst(page, fitted)).toBe(size);
    }
  });

  test("fits a Page under which the controls stay put", async ({ page }) => {
    const firstPage = await boxOf(previewPages(page).first());
    const room = await boxOf(scroller(page));
    const out = await boxOf(zoomOut(page));
    const last = await boxOf(zoomIn(page));

    expect(firstPage.height).toBeCloseTo(room.height - 48, 0);
    expect(out.y).toBeGreaterThanOrEqual(room.y + room.height);
    expect(Math.abs((out.x + last.x + last.width) / 2 - (room.x + room.width / 2))).toBeLessThan(1);

    await zoomTo(page, 200);
    await scroller(page).evaluate(el => el.scrollTo(el.scrollWidth, el.scrollHeight));
    expect(await boxOf(zoomOut(page))).toEqual(out);
    // A digit fewer.
    await zoomTo(page, 75);
    expect(await boxOf(zoomOut(page))).toEqual(out);
  });

  test("resizes the Pages at once, then sharpens them", async ({ page }) => {
    const firstPage = previewPages(page).first();
    const read = () =>
      firstPage.evaluate(el => ({
        shown: el.getBoundingClientRect().width,
        drawn: (el as HTMLCanvasElement).width,
      }));
    const before = await read();
    const revision = await previewRevision(page);

    await zoomIn(page).click();
    const resized = await read();
    expect(resized.shown).toBeCloseTo(before.shown * 1.25, 0);
    expect(resized.drawn).toBe(before.drawn);

    await expectPreviewToChange(page, revision);
    const redrawn = await read();
    expect(redrawn.shown).toBeCloseTo(resized.shown, 0);
    expect(redrawn.drawn / before.drawn).toBeCloseTo(1.25, 1);
  });

  for (const [name, index] of [["first", 0], ["second", 1]] as const) {
    test(`keeps what is at the centre of the view there, on the ${name} Page`, async ({ page }) => {
      await zoomTo(page, 150);
      await scroller(page).evaluate((el, index) => {
        const shown = el.querySelectorAll("canvas")[index].getBoundingClientRect();
        const middle = el.getBoundingClientRect().top + el.clientHeight / 2;

        el.scrollTo(
          (el.scrollWidth - el.clientWidth) * 0.7,
          el.scrollTop + shown.top + shown.height * 0.4 - middle
        );
      }, index);
      const before = await atCentre(page, index);
      // Within 3px: the padding and gaps, which don't scale, would add up to more.
      const expectSamePlace = async () => {
        const after = await atCentre(page, index);
        expect(Math.abs(after.across - before.across) * after.width).toBeLessThan(3);
        expect(Math.abs(after.down - before.down) * after.height).toBeLessThan(3);
      };

      await redrawnAfter(page, async () => {
        await zoomIn(page).click();
        await expectSamePlace();
      });
      await expectSamePlace();

      // Twice before a redraw.
      await redrawnAfter(page, async () => {
        await zoomOut(page).click();
        await zoomOut(page).click();
        await expectSamePlace();
      });
      await expectSamePlace();
    });
  }

  test("reaches every edge of a zoomed Page, with the mouse or the keyboard", async ({ page }) => {
    await zoomTo(page, 200);
    await expectEveryEdgeInReach(page);

    await scroller(page).evaluate(el => el.scrollTo(0, 0));
    await scroller(page).hover();
    await page.mouse.wheel(300, 300);
    await expect.poll(async () => Math.min(...(await scrollPlace(page)))).toBeGreaterThan(0);

    await scroller(page).evaluate(el => el.scrollTo(0, 0));
    await level(page).focus();
    // Back from the controls, past Zoom out.
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(scroller(page)).toBeFocused();
    await expect(scroller(page)).toHaveCSS("outline-style", "solid");
    for (const key of ["ArrowRight", "ArrowDown"]) await page.keyboard.press(key);
    await expect.poll(async () => Math.min(...(await scrollPlace(page)))).toBeGreaterThan(0);
  });

  test("keeps its place when an edit redraws the Pages", async ({ page }) => {
    await zoomTo(page, 200);
    await scroller(page).evaluate(el => el.scrollTo(120, 340));
    const place = await scrollPlace(page);
    const width = await pageWidth(page);
    const revision = await previewRevision(page);

    await page.getByLabel("First Name").fill("Zoomed");
    await expectPreviewToChange(page, revision);

    expect(await scrollPlace(page)).toEqual(place);
    expect(await pageWidth(page)).toBe(width);
    await expect(level(page)).toHaveText("200%");
  });

  test("outlasts Undo, a change of Template and of layout, but not a reload", async ({ page }) => {
    const saved = () => page.evaluate(() => JSON.stringify(localStorage));
    const before = await saved();

    await zoomTo(page, 150);
    await expect(undoButton(page)).toBeDisabled();
    expect(await saved()).toBe(before);

    await redrawnAfter(page, () => page.getByLabel("First Name").fill("Changed"));
    await page.getByLabel("First Name").blur();
    await redrawnAfter(page, () => undoButton(page).click());
    await expect(level(page)).toHaveText("150%");
    await expectDrawnAt150(page);

    await redrawnAfter(page, async () => {
      await changeTemplateButton(page).click();
      await templateChoice(page, "Slate").click();
    });
    await expect(level(page)).toHaveText("150%");
    await expectDrawnAt150(page);

    await redrawnAfter(page, () => page.setViewportSize(TABLET));
    await viewButton(page, "Preview").click();
    await viewButton(page, "Edit").click();
    await viewButton(page, "Preview").click();
    await expect(level(page)).toHaveText("150%");
    await expectDrawnAt150(page);

    await redrawnAfter(page, () => page.setViewportSize(PHONE));
    await expect(level(page)).toHaveText("150%");
    await expectDrawnAt150(page);

    await page.setViewportSize(WIDE);
    await page.reload();
    await expect(level(page)).toHaveText("100%");
  });

  test("leaves the Export as it was", async ({ page }) => {
    // Read at once: pdf.js takes over the bytes it is given.
    const read = async () => {
      const bytes = await exportPdfBytes(page);
      const { length } = bytes;

      return { length, ...(await extractPdfText(bytes)) };
    };
    const fitted = await read();
    await zoomTo(page, 200);

    expect(await read()).toEqual(fitted);
  });

  test("keeps toasts clear of the controls", async ({ page }) => {
    await expectToastClearOfControls(page, () => menuButton(page, "Work Experience").click());
  });
});

for (const [size, viewport] of [["phone", PHONE], ["tablet", TABLET]] as const) {
  test.describe(`Zoom on a ${size}`, () => {
    test.use({ viewport });

    test("has controls a finger can press, and reaches every edge", async ({ page }) => {
      await viewButton(page, "Preview").click();
      await waitForPreview(page);
      const fitted = await pageWidth(page);

      const out = await boxOf(zoomOut(page));
      const last = await boxOf(zoomIn(page));
      const room = await boxOf(scroller(page));
      if (size === "phone") {
        // In Change Template's row, above the Pages.
        const change = await boxOf(changeTemplateButton(page));
        expect(Math.abs(out.y + out.height / 2 - (change.y + change.height / 2))).toBeLessThan(1);
        expect(out.y + out.height).toBeLessThanOrEqual(room.y);
      } else {
        expect(out.y).toBeGreaterThanOrEqual(room.y + room.height);
        const middle = (out.x + last.x + last.width) / 2;
        expect(Math.abs(middle - (room.x + room.width / 2))).toBeLessThan(1);
      }

      for (const control of [zoomOut(page), level(page), zoomIn(page)]) {
        const box = await boxOf(control);
        expect(Math.round(box.height)).toBeGreaterThanOrEqual(44);
        expect(Math.round(box.width)).toBeGreaterThanOrEqual(44);
      }

      await zoomTo(page, 200);
      await expect.poll(sizeAgainst(page, fitted)).toBe(200);
      await expectEveryEdgeInReach(page);

      await viewButton(page, "Edit").click();
      await viewButton(page, "Preview").click();
      await expect(level(page)).toHaveText("200%");
      expect(await sizeAgainst(page, fitted)()).toBe(200);
    });

    test("keeps toasts clear of the controls", async ({ page }) => {
      await expectToastClearOfControls(page, async () => {
        if (size === "phone") await page.getByRole("button", { name: "Menu", exact: true }).click();
        await menuButton(page, "Work Experience").click();
      });
    });
  });
}

test.describe("Zoom by touch", () => {
  test.use({ viewport: PHONE, hasTouch: true });
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "Only Chromium can be sent a touch scroll, through its DevTools protocol"
  );

  test("scrolls a zoomed Page sideways and down", async ({ page }) => {
    await viewButton(page, "Preview").click();
    await waitForPreview(page);
    await zoomTo(page, 200);
    await scroller(page).evaluate(el => el.scrollTo(0, 0));
    const box = await boxOf(scroller(page));
    const devTools = await page.context().newCDPSession(page);
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", touchPoints: object[]) =>
      devTools.send("Input.dispatchTouchEvent", { type, touchPoints } as never);
    /** Drags a finger from the middle of the Preview; the Page follows it. */
    const drag = async (across: number, down: number) => {
      await touch("touchStart", [{ x, y }]);
      for (let step = 1; step <= 10; step += 1) {
        await touch("touchMove", [{ x: x + (across * step) / 10, y: y + (down * step) / 10 }]);
      }
      await touch("touchEnd", []);
    };

    await drag(-150, 0);
    await expect.poll(async () => (await scrollPlace(page))[0]).toBeGreaterThan(100);
    await drag(0, -200);
    await expect.poll(async () => (await scrollPlace(page))[1]).toBeGreaterThan(150);
  });
});

// The narrowest phones, and each side of where Change Template is shortened.
for (const [width, shown] of [
  [320, "Template"],
  [359, "Template"],
  [360, "Change Template"],
] as const) {
  test(`fits the controls and Change Template at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await viewButton(page, "Preview").click();

    const change = changeTemplateButton(page);
    await expect(change).toHaveText("Change Template");
    expect(await change.innerText()).toBe(shown);

    const [first, last, button] = [
      await boxOf(zoomOut(page)),
      await boxOf(zoomIn(page)),
      await boxOf(change),
    ];
    expect(first.x).toBeGreaterThanOrEqual(0);
    expect(last.x + last.width).toBeLessThanOrEqual(button.x);
    expect(button.x + button.width).toBeLessThanOrEqual(width);
    // Not squeezed onto two lines.
    expect(button.height).toBe(44);
  });
}
