import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { boxOf, menuButton } from "./helpers";

const sections = [
  { sidebar: "Personal Information", heading: "Personal Information" },
  { sidebar: "Work Experience", heading: "Work Experience" },
  { sidebar: "Educational Background", heading: "Educational Background" },
  { sidebar: "Projects", heading: "Projects" },
  { sidebar: "Strengths", heading: "Strengths" },
  { sidebar: "Certifications", heading: "Certification" },
  { sidebar: "Skills", heading: "Skills" },
  { sidebar: "Achievements", heading: "Achievements" },
];

// The Menu's stack of buttons is about 500px tall, so a window 480px tall cuts it
// off and 1080 fits it whole.
const SHORT_WINDOW = { width: 1440, height: 480 };
const TALL_WINDOW = { width: 1440, height: 1080 };

// An arrow sits at least this far (px) from the Menu's edge, and the last
// button keeps at least this share of the space the first one has above it.
const ARROW_EDGE_GAP = 14;
const BREATHING_ROOM_SHARE = 0.9;

const menuList = (page: Page) => page.getByRole("list", { name: "Menu" });
const sectionButton = menuButton;
const moreButton = (page: Page) =>
  page.getByRole("button", { name: "Scroll down for more sections" });
const earlierButton = (page: Page) =>
  page.getByRole("button", { name: "Scroll up for earlier sections" });

// A button is reachable when it sits wholly inside the part of the Menu's
// list that the user can see.
async function isInMenuView(page: Page, button: Locator) {
  const list = await menuList(page).boundingBox();
  const box = await button.boundingBox();

  if (!list || !box) return false;

  return (
    box.y >= list.y - 1 &&
    box.y + box.height <= list.y + list.height + 1 &&
    box.y + box.height <= (page.viewportSize()?.height ?? 0)
  );
}

test.describe("Navigation", () => {
  test("opens on Personal Information with the Preview visible", async ({ page }) => {
    await expect(
      page.getByRole("heading", { level: 1, name: "Personal Information" })
    ).toBeVisible();
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("lists the Sections in resume order", async ({ page }) => {
    await expect(menuList(page).getByRole("button")).toHaveText(
      sections.map(section => section.sidebar)
    );
  });

  test("switches every Section and keeps the Preview visible", async ({ page }) => {
    const preview = page.getByRole("main");

    for (const section of sections) {
      await sectionButton(page, section.sidebar).click();

      await expect(
        page.getByRole("heading", { level: 1, name: section.heading })
      ).toBeVisible();
      await expect(preview).toBeVisible();
    }
  });
});

test.describe("Menu on a short window", () => {
  test.use({ viewport: SHORT_WINDOW });

  test("offers More when buttons are hidden below, and nothing above", async ({ page }) => {
    await expect(moreButton(page)).toBeVisible();
    await expect(moreButton(page)).toContainText("More");
    await expect(earlierButton(page)).toBeHidden();

    expect(await isInMenuView(page, sectionButton(page, "Achievements"))).toBe(false);
  });

  test("More reveals the hidden buttons and then goes away", async ({ page }) => {
    await moreButton(page).click();

    await expect
      .poll(() => isInMenuView(page, sectionButton(page, "Achievements")))
      .toBe(true);
    await expect(moreButton(page)).toBeHidden();
    await expect(earlierButton(page)).toBeVisible();
  });

  test("lands the first hidden button just below the top arrow", async ({ page }) => {
    // Strengths is the first button the pill was covering.
    const strengths = sectionButton(page, "Strengths");

    await moreButton(page).click();
    await expect(earlierButton(page)).toBeVisible();

    await expect
      .poll(async () => {
        const arrow = await boxOf(earlierButton(page));
        const button = await boxOf(strengths);

        return Math.round(button.y - (arrow.y + arrow.height));
      })
      .toBeGreaterThanOrEqual(0);
  });

  test("leaves breathing room below the last button, like above the first", async ({
    page,
  }) => {
    const list = menuList(page);
    const spaceAbove =
      (await boxOf(sectionButton(page, "Personal Information"))).y -
      (await boxOf(list)).y;

    await moreButton(page).click();
    await expect(moreButton(page)).toBeHidden();

    // Let the smooth scroll settle before measuring.
    await expect
      .poll(async () => {
        const listBox = await boxOf(list);
        const last = await boxOf(sectionButton(page, "Achievements"));

        return Math.round(listBox.y + listBox.height - (last.y + last.height));
      })
      .toBeGreaterThanOrEqual(Math.floor(spaceAbove * BREATHING_ROOM_SHARE));
  });

  test("keeps the arrows off the Menu's edges", async ({ page }) => {
    const list = await boxOf(menuList(page));

    await moreButton(page).click();
    await expect(earlierButton(page)).toBeVisible();

    const up = await boxOf(earlierButton(page));

    expect(up.y - list.y).toBeGreaterThanOrEqual(ARROW_EDGE_GAP);

    await earlierButton(page).click();
    await expect(moreButton(page)).toBeVisible();

    const more = await boxOf(moreButton(page));

    expect(list.y + list.height - (more.y + more.height)).toBeGreaterThanOrEqual(
      ARROW_EDGE_GAP
    );
  });

  test("a revealed button still opens its Form", async ({ page }) => {
    await moreButton(page).click();
    await sectionButton(page, "Achievements").click();

    await expect(
      page.getByRole("heading", { level: 1, name: "Achievements" })
    ).toBeVisible();
  });

  test("the top arrow brings the first buttons back", async ({ page }) => {
    await moreButton(page).click();
    await expect(earlierButton(page)).toBeVisible();
    await earlierButton(page).click();

    await expect
      .poll(() => isInMenuView(page, sectionButton(page, "Personal Information")))
      .toBe(true);
    await expect(earlierButton(page)).toBeHidden();
    await expect(moreButton(page)).toBeVisible();
  });

  test("scrolling the Menu directly updates the arrows", async ({ page }) => {
    await menuList(page).hover();
    await page.mouse.wheel(0, 2000);

    await expect(moreButton(page)).toBeHidden();
    await expect(earlierButton(page)).toBeVisible();
  });

  test("hands keyboard focus to the last button when More disappears", async ({ page }) => {
    await moreButton(page).focus();
    await page.keyboard.press("Enter");

    await expect(moreButton(page)).toBeHidden();
    await expect(sectionButton(page, "Achievements")).toBeFocused();
  });

  test("hands keyboard focus to the first button when the top arrow disappears", async ({
    page,
  }) => {
    await moreButton(page).click();
    await expect(earlierButton(page)).toBeVisible();

    await earlierButton(page).focus();
    await page.keyboard.press("Enter");

    await expect(earlierButton(page)).toBeHidden();
    await expect(sectionButton(page, "Personal Information")).toBeFocused();
  });

  test("Tab reaches the top arrow after the last button", async ({ page }) => {
    await moreButton(page).click();
    await expect(earlierButton(page)).toBeVisible();

    await sectionButton(page, "Achievements").focus();
    await page.keyboard.press("Tab");

    await expect(earlierButton(page)).toBeFocused();
  });

  test("jumps instead of animating when the system asks for reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await moreButton(page).click();

    // No polling: with an animation the list would still be on its way.
    const atBottom = await menuList(page).evaluate(
      element => element.scrollTop + element.clientHeight >= element.scrollHeight - 1
    );

    expect(atBottom).toBe(true);
  });
});

test.describe("Menu on an ordinary laptop", () => {
  test.use({ viewport: { width: 1366, height: 768 } });

  test("shows every Section by name, with no arrows", async ({ page }) => {
    await expect(moreButton(page)).toBeHidden();
    for (const { sidebar } of sections) {
      await expect(sectionButton(page, sidebar)).toBeInViewport({ ratio: 1 });
    }
  });
});

test.describe("Menu on a tall window", () => {
  test.use({ viewport: TALL_WINDOW });

  test("shows every button and no arrows", async ({ page }) => {
    await expect(moreButton(page)).toBeHidden();
    await expect(earlierButton(page)).toBeHidden();

    expect(await isInMenuView(page, sectionButton(page, "Achievements"))).toBe(true);
  });

  test("grows and shrinks the arrows with the window", async ({ page }) => {
    await page.setViewportSize(SHORT_WINDOW);
    await expect(moreButton(page)).toBeVisible();

    await page.setViewportSize(TALL_WINDOW);
    await expect(moreButton(page)).toBeHidden();
  });
});
