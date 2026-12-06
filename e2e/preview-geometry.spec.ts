import { expect, test } from "./fixtures";

const PRINTED_PAGE_RATIO = 8.5 / 11;
const TOLERANCE = 0.01;

const viewports = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
];

test.describe("Preview geometry", () => {
  test("keeps the proportions of a printed Resume inside its pane", async ({ page }) => {
    const preview = page.getByRole("main");
    const paper = preview.locator(".paper");

    await expect(paper).toBeVisible();

    const previewBox = await preview.boundingBox();
    const paperBox = await paper.boundingBox();

    if (!previewBox || !paperBox) throw new Error("The Preview pane was not laid out.");

    const ratio = paperBox.width / paperBox.height;
    expect(Math.abs(ratio - PRINTED_PAGE_RATIO)).toBeLessThan(TOLERANCE);

    expect(paperBox.x).toBeGreaterThanOrEqual(previewBox.x - TOLERANCE);
    expect(paperBox.y).toBeGreaterThanOrEqual(previewBox.y - TOLERANCE);
    expect(paperBox.x + paperBox.width).toBeLessThanOrEqual(
      previewBox.x + previewBox.width + TOLERANCE
    );
    expect(paperBox.y + paperBox.height).toBeLessThanOrEqual(
      previewBox.y + previewBox.height + TOLERANCE
    );
  });

  test("scales Preview text with the viewport height", async ({ page }) => {
    const paperFontSize = () =>
      page.locator(".paper").evaluate(el => parseFloat(getComputedStyle(el).fontSize));

    const sizes: number[] = [];

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);

      await expect.poll(paperFontSize).toBeCloseTo(viewport.height / 100, 1);
      sizes.push(await paperFontSize());
    }

    expect(sizes[1]).toBeLessThan(sizes[0]);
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
