import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import {
  boxOf,
  changeTemplateButton,
  menuButton,
  overlap,
  previewPages,
  templateChoice,
  templatePicker,
  undoButton,
  viewButton,
  waitForPreview,
} from "./helpers";
import type { TemplateName } from "./helpers";
import { testPersonalInfo } from "./test-resume";

const PHONE = { width: 390, height: 844 };
const TABLET = { width: 820, height: 1180 };

const openMenu = (page: Page) => page.getByRole("button", { name: "Menu", exact: true });

/** How far the app, the Form and the Preview would scroll sideways. */
const sideways = (page: Page) =>
  page.evaluate(() =>
    [document.documentElement, ...document.querySelectorAll(".sidebar-scroll ul, .sidebar-foot, .fields-container, .preview-scroll")]
      .map(element => element.scrollWidth - element.clientWidth)
      .filter(extra => extra > 0)
  );

const controls = (page: Page) =>
  page.locator("button:visible, input:visible, textarea:visible, [contenteditable]:visible");

/** Scrolls to each control in turn and checks that a press would reach it, not
 * something over it. */
async function expectNothingCovered(page: Page) {
  for (const control of await controls(page).all()) {
    if (await control.isDisabled()) continue;
    await control.click({ trial: true, timeout: 5000 });
  }
}

/** The names of the controls smaller than a finger. A checkbox is pressed by its label too. */
const tooSmall = (page: Page) =>
  controls(page).evaluateAll(elements =>
    (elements as Element[])
      .filter(element => !element.matches("[type=checkbox], [data-sonner-toast] *"))
      .concat([...document.querySelectorAll(".check label")])
      // Rounded: a browser can report 43.99.
      .filter(element => Math.round(element.getBoundingClientRect().height) < 44)
      .map(element => element.getAttribute("aria-label") ?? element.textContent ?? element.id)
  );

/** Makes every Export fail, as a full device would. */
const failExports = (page: Page) =>
  page.evaluate(() => {
    URL.createObjectURL = () => {
      throw new Error("no room on the device");
    };
  });

/** Adds something to the open Section, if it can, and types in its first field. */
async function useForm(page: Page) {
  const form = page.locator(".fields-container");
  const add = form.getByRole("button", {
    name: /^Add (?:Another )?(?:Work|Education|Project|Strength|Certification|Language|Achievement)/,
  });

  if ((await add.count()) > 0 && (await add.first().isEnabled())) await add.first().click();

  const field = form.locator("input[type=text], textarea").first();
  await field.fill("Typed here");
  await expect(field).toHaveValue("Typed here");
}

const sectionsOf: Record<Exclude<TemplateName, "Accent">, string[]> = {
  Classic: [
    "Personal Information",
    "Work Experience",
    "Educational Background",
    "Projects",
    "Strengths",
    "Certifications",
    "Skills",
    "Achievements",
  ],
  Slate: [
    "Personal Information",
    "Work Experience",
    "Educational Background",
    "Projects",
    "Skills",
    "Languages",
  ],
};

for (const [size, viewport] of [["phone", PHONE], ["tablet", TABLET]] as const) {
  test.describe(`On a ${size}`, () => {
    test.use({ viewport });

    const choose = async (page: Page, section: string) => {
      if (size === "phone") await openMenu(page).click();
      await menuButton(page, section).click();
    };

    for (const template of ["Classic", "Slate"] as const) {
      test(`every Section of ${template} can be reached, used and read`, async ({ page }) => {
        test.slow();
        if (template !== "Classic") {
          if (size === "phone") await viewButton(page, "Preview").click();
          await changeTemplateButton(page).click();
          await templateChoice(page, template).click();
          if (size === "phone") await viewButton(page, "Edit").click();
        }

        for (const section of sectionsOf[template]) {
          await choose(page, section);
          await expect(page.getByRole("heading", { level: 1, name: section })).toBeAttached();
          await useForm(page);
          await expectNothingCovered(page);
          if (size === "phone") expect(await tooSmall(page)).toEqual([]);
          expect(await sideways(page)).toEqual([]);
        }

        await viewButton(page, "Preview").click();
        await waitForPreview(page);
        await expect(page.locator(".fields-container")).toBeHidden();
        const picture = await boxOf(previewPages(page).first());
        // The Page fills a phone's width, inside a small margin.
        if (size === "phone") expect(picture.width).toBeGreaterThan(viewport.width - 30);
        expect(picture.x + picture.width).toBeLessThanOrEqual(viewport.width);
        await expectNothingCovered(page);
        expect(await sideways(page)).toEqual([]);
      });
    }

    test("comes back to the same place in the Form, and Undo goes to its field", async ({
      page,
    }) => {
      // Short enough that the Form has somewhere to scroll.
      await page.setViewportSize({ width: viewport.width, height: 600 });
      const form = page.locator(".fields-container");
      const firstName = page.getByLabel("First Name");
      await firstName.fill(testPersonalInfo.firstName);
      await firstName.blur();
      await firstName.fill("Changed");
      await firstName.blur();
      await form.evaluate(element => (element.scrollTop = 200));
      const place = await form.evaluate(element => element.scrollTop);
      expect(place).toBeGreaterThan(0);

      await viewButton(page, "Preview").click();
      await expect(firstName).toBeHidden();
      await viewButton(page, "Edit").click();
      expect(await form.evaluate(element => element.scrollTop)).toBe(place);

      await viewButton(page, "Preview").click();
      await undoButton(page).click();

      await expect(firstName).toBeFocused();
      await expect(firstName).toHaveValue(testPersonalInfo.firstName);
      await expect(viewButton(page, "Edit")).toHaveAttribute("aria-pressed", "true");
    });

    test("Undo from the Preview goes back to the Form, whatever it takes back", async ({
      page,
    }) => {
      const editing = () => expect(viewButton(page, "Edit")).toHaveAttribute("aria-pressed", "true");
      await choose(page, "Work Experience");

      await page.getByRole("button", { name: "Add Another Work Experience" }).click();
      await viewButton(page, "Preview").click();
      await undoButton(page).click();
      await editing();

      await page.getByRole("button", { name: /^Remove Work Experience 1/ }).click();
      await viewButton(page, "Preview").click();
      await undoButton(page).click();
      await editing();

      // With nothing left to undo, the Preview stays.
      await viewButton(page, "Preview").click();
      await expect(undoButton(page)).toBeDisabled();
      await page.keyboard.press("ControlOrMeta+z");
      await expect(viewButton(page, "Preview")).toHaveAttribute("aria-pressed", "true");
    });

    test("gives a failed Export its own space", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await failExports(page);
      await choose(page, "Work Experience");
      await page.getByRole("button", { name: "Export PDF" }).click();
      const failed = page.getByRole("alert");
      await expect(failed).toContainText("Export failed: no room on the device");
      await page.getByRole("button", { name: /^Remove Work Experience 1/ }).click();
      const toast = page.locator("[data-sonner-toast]");
      await expect(toast).toHaveAttribute("data-mounted", "true");

      const bar = page.getByRole("toolbar", { name: "Resume actions" });
      for (const [name, content] of [
        ["Edit", page.locator(".fields-container")],
        ["Preview", page.locator(".preview-scroll")],
      ] as const) {
        await viewButton(page, name).click();
        await expect(failed).toBeVisible();
        for (const other of [bar, content, viewButton(page, "Edit")]) {
          expect(await overlap(failed, other)).toBe(false);
        }
        await expect.poll(() => overlap(failed, toast)).toBe(false);
        await expect.poll(() => overlap(toast, viewButton(page, "Edit"))).toBe(false);
      }
    });

    test("keeps a failed Export's message through a change of layout", async ({ page }) => {
      await failExports(page);
      await page.getByRole("button", { name: "Export PDF" }).click();
      await expect(page.getByRole("alert")).toBeVisible();

      await page.setViewportSize({ width: 1440, height: 900 });
      // Once the narrow window's switch is gone, the new layout is in place.
      await expect(viewButton(page, "Edit")).toBeHidden();

      await expect(page.getByRole("alert")).toContainText("no room on the device");
    });

    if (size === "phone") {
      test("comes back to the very bottom of a Form", async ({ page }) => {
        const form = page.locator(".fields-container");
        const place = await form.evaluate(element => {
          element.scrollTop = element.scrollHeight;
          return element.scrollTop;
        });
        expect(place).toBeGreaterThan(0);

        await viewButton(page, "Preview").click();
        // Read while away, which lays the hidden Form out as a longer look would.
        await form.evaluate(element => element.scrollTop);
        await viewButton(page, "Edit").click();

        expect(await form.evaluate(element => element.scrollTop)).toBe(place);
      });

      test("closes the Menu list on an Undo, so that what came back shows", async ({ page }) => {
        await openMenu(page).click();
        await page.getByRole("button", { name: "Clear", exact: true }).click();
        await page.getByRole("button", { name: "Clear resume" }).click();

        await undoButton(page).click();

        await expect(menuButton(page, "Skills")).toBeHidden();
        await expect(page.getByLabel("First Name")).toBeVisible();
      });

      test("opens the Menu as a list, and closes it without a change", async ({ page }) => {
        await page.getByLabel("First Name").fill(testPersonalInfo.firstName);
        await openMenu(page).click();
        await expect(menuButton(page, "Personal Information")).toBeFocused();
        await expect(page.getByLabel("First Name")).toBeHidden();
        await expectNothingCovered(page);
        expect(await tooSmall(page)).toEqual([]);

        await page.keyboard.press("Escape");
        await expect(openMenu(page)).toBeFocused();
        await openMenu(page).click();
        await page.getByRole("button", { name: "Close" }).click();
        await expect(openMenu(page)).toBeFocused();
        await expect(page.getByLabel("First Name")).toHaveValue(testPersonalInfo.firstName);
      });

      test("has Clear and Change Template at the foot of the Menu", async ({ page }) => {
        await openMenu(page).click();
        await page.getByRole("button", { name: "Clear", exact: true }).click();
        // Escape answers the dialog, and leaves the list open.
        await page.keyboard.press("Escape");
        await expect(page.getByRole("alertdialog")).toBeHidden();
        await expect(menuButton(page, "Skills")).toBeVisible();

        await changeTemplateButton(page).click();
        await expect(templatePicker(page)).toBeVisible();
        await templateChoice(page, "Classic").click();
        await expect(changeTemplateButton(page)).toBeFocused();
      });

      test("fits the picker in one column", async ({ page }) => {
        await openMenu(page).click();
        await changeTemplateButton(page).click();

        for (const name of ["Classic", "Slate", "Accent"] as const) {
          await templateChoice(page, name).scrollIntoViewIfNeeded();
          await expect(templateChoice(page, name)).toBeInViewport({ ratio: 0.99 });
        }
        expect(
          await templatePicker(page).evaluate(el => el.scrollWidth - el.clientWidth)
        ).toBe(0);
      });
    } else {
      test("keeps the Menu beside the Preview, and a Section goes back to Edit", async ({
        page,
      }) => {
        await viewButton(page, "Preview").click();
        await menuButton(page, "Skills").click();

        await expect(page.getByRole("heading", { level: 1, name: "Skills" })).toBeVisible();
        await expect(viewButton(page, "Edit")).toHaveAttribute("aria-pressed", "true");
      });
    }
  });
}

// The narrowest widths the app is drawn for, and both sides of each change of layout.
for (const width of [360, 639, 640, 1023, 1024]) {
  test(`scrolls nothing sideways and covers nothing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });

    for (const section of ["Personal Information", "Work Experience", "Skills"]) {
      if (width < 640) await openMenu(page).click();
      await menuButton(page, section).click();
      await expectNothingCovered(page);
      expect(await sideways(page)).toEqual([]);
    }
  });
}
