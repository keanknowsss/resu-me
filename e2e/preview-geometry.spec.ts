import { expect, test } from "./fixtures";
import {
  previewPages,
  previewPane,
  previewRevision,
  waitForPreview,
} from "./helpers";

const PRINTED_PAGE_RATIO = 8.5 / 11;
const TOLERANCE = 0.01;

const viewports = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
];

test.describe("Preview geometry", () => {
  test("draws a printed Page that fits inside its pane", async ({ page }) => {
    await waitForPreview(page);

    const preview = previewPane(page);
    const canvas = previewPages(page).first();

    const previewBox = await preview.boundingBox();
    const pageBox = await canvas.boundingBox();

    if (!previewBox || !pageBox) throw new Error("The Preview pane was not laid out.");

    const ratio = pageBox.width / pageBox.height;
    expect(Math.abs(ratio - PRINTED_PAGE_RATIO)).toBeLessThan(TOLERANCE);

    expect(pageBox.x).toBeGreaterThanOrEqual(previewBox.x - TOLERANCE);
    expect(pageBox.y).toBeGreaterThanOrEqual(previewBox.y - TOLERANCE);
    expect(pageBox.x + pageBox.width).toBeLessThanOrEqual(
      previewBox.x + previewBox.width + TOLERANCE
    );
    expect(pageBox.y + pageBox.height).toBeLessThanOrEqual(
      previewBox.y + previewBox.height + TOLERANCE
    );
  });

  test("shows two canvas Pages for the Sample resume", async ({ page }) => {
    await waitForPreview(page);

    await expect(previewPages(page)).toHaveCount(2);
    await expect(previewPane(page)).toHaveAttribute("data-page-count", "2");
  });

  test("keeps its width however long a word in a Form is", async ({ page }) => {
    const paneWidth = () => previewPane(page).evaluate(el => el.clientWidth);
    const word = "segment".repeat(40);

    await waitForPreview(page);
    const width = await paneWidth();
    await page.getByLabel("Summary").fill(word);
    expect(await paneWidth()).toBe(width);

    await page.getByRole("button", { name: "Skills" }).click();
    await page.locator("#skill").fill(word);
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await expect(page.getByRole("button", { name: `Remove ${word}` })).toBeVisible();
    expect(await paneWidth()).toBe(width);

    await page.getByRole("button", { name: "Projects" }).click();
    await page.getByRole("button", { name: "Add Another Project" }).click();
    const description = page.getByRole("textbox", { name: "Description" }).last();
    await expect(description).toBeVisible();
    // The date fields make this Form wider than the others.
    const besideProjects = await paneWidth();
    await description.fill(word);
    await expect(description).toHaveText(word);
    expect(await paneWidth()).toBe(besideProjects);
  });

  test("scales the Page with the pane", async ({ page }) => {
    const pageWidth = () => previewPages(page).first().evaluate(el => el.clientWidth);

    await waitForPreview(page);

    const widths: number[] = [await pageWidth()];
    const revision = await previewRevision(page);

    await page.setViewportSize(viewports[1]);
    await expect
      .poll(() => previewRevision(page), { timeout: 15_000 })
      .toBeGreaterThan(revision);
    await expect.poll(pageWidth, { timeout: 15_000 }).toBeGreaterThan(0);
    widths.push(await pageWidth());

    expect(widths[1]).toBeLessThan(widths[0]);
  });

  test("does not scroll horizontally at normal or small window sizes", async ({ page }) => {
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);

      await expect
        .poll(async () =>
          page.evaluate(() => {
            const root = document.documentElement;
            const preview = document.querySelector("main");

            return {
              app: Math.max(0, root.scrollWidth - root.clientWidth),
              preview: preview
                ? Math.max(0, preview.scrollWidth - preview.clientWidth)
                : 0,
            };
          })
        )
        .toEqual({ app: 0, preview: 0 });
    }
  });
});
