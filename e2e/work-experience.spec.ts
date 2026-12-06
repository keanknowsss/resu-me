import { expect, test } from "./fixtures";
import { fillWorkExperienceEntry, yearRange } from "./helpers";
import { testWorkExperience } from "./test-resume";

test.describe("Work Experience", () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole("button", { name: "Work Experience" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Work Experience" })
    ).toBeVisible();
  });

  test("shows an Entry's title, Employer, dates and Highlights in the Preview", async ({
    page,
  }) => {
    const entry = testWorkExperience[0];
    await fillWorkExperienceEntry(page, 0, entry);

    const preview = page.getByRole("main");
    await expect(preview.getByText(entry.jobTitle)).toBeVisible();
    await expect(preview.getByText(entry.employer)).toBeVisible();
    await expect(preview.getByText(yearRange(entry))).toBeVisible();
    await expect(preview.getByText(entry.highlights ?? "")).toBeVisible();
  });

  test("adds a Responsibility and shows it in the Preview", async ({ page }) => {
    const responsibility = testWorkExperience[0].responsibilities?.[0] ?? "";

    await page.getByRole("button", { name: "Add Responsibility" }).click();
    await page.getByLabel("Responsibility 1").fill(responsibility);

    await expect(
      page.getByRole("main").getByRole("listitem").filter({ hasText: responsibility })
    ).toBeVisible();
  });

  test("shows Present and no end date for the Current role", async ({ page }) => {
    const entry = testWorkExperience[0];

    await page.locator("#start-date-0").fill(entry.startDate);
    await page.locator("#end-date-0").fill(entry.endDate);
    await page.locator("#is-current-0").check();

    await expect(page.locator("#end-date-0")).toHaveCount(0);

    const preview = page.getByRole("main");
    await expect(preview.getByText(yearRange({ ...entry, isCurrent: true }))).toBeVisible();
    await expect(preview.getByText(yearRange(entry))).toHaveCount(0);
  });

  test("adds a second Entry and addresses each Entry independently", async ({ page }) => {
    const [first, second] = testWorkExperience;

    await page.getByRole("button", { name: "Add Another Work Experience" }).click();
    await fillWorkExperienceEntry(page, 0, first);
    await fillWorkExperienceEntry(page, 1, second);

    const preview = page.getByRole("main");
    await expect(preview.getByText(first.jobTitle)).toHaveCount(1);
    await expect(preview.getByText(first.employer)).toHaveCount(1);
    await expect(preview.getByText(second.jobTitle)).toHaveCount(1);
    await expect(preview.getByText(second.employer)).toHaveCount(1);
  });

  test("removes every Entry down to the empty Experience Section", async ({ page }) => {
    const remove = page.getByRole("button", { name: "Remove" });

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const count = await remove.count();
      if (count === 0) break;

      await remove.first().click();
      await expect(remove).toHaveCount(count - 1);
    }

    await expect(remove).toHaveCount(0);
    await expect(
      page.getByRole("main").getByRole("heading", { level: 3, name: "Experience" })
    ).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Add Work Experience" })).toBeVisible();
  });
});
