import { expect, test } from "./fixtures";
import { testPersonalInfo } from "./test-resume";

test.describe("Autosave", () => {
  test("keeps an edit across a reload after Saved", async ({ page }) => {
    const status = page.getByRole("status");

    await expect(status).toHaveCSS("opacity", "0");
    await page.getByLabel("First Name").fill(testPersonalInfo.firstName);
    await expect(status).toHaveText("Saved");
    await expect(status).toHaveCSS("opacity", "1");
    await page.reload();

    await expect(page.getByLabel("First Name")).toHaveValue(
      testPersonalInfo.firstName
    );
    await expect(status).toHaveText("Saved");
  });

  test("keeps an edit when reloading straight after typing", async ({ page }) => {
    await page.getByLabel("First Name").fill(testPersonalInfo.firstName);
    await page.reload();

    await expect(page.getByLabel("First Name")).toHaveValue(
      testPersonalInfo.firstName
    );
  });
});
