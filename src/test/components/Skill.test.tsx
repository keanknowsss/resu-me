import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { fireEvent, screen, within } from "@testing-library/react";
import Skill from "@/components/form_section/Skill";
import { slate } from "@/document/slate";
import { renderWithResume } from "@/test/render";

function getSkillInput() {
  return screen.getByRole("textbox", { name: "Skill" });
}

const chipsIn = (element: HTMLElement) =>
  within(element)
    .queryAllByRole("listitem")
    .map(chip => chip.textContent);

describe("Skill", () => {
  it("adds a Skill on Enter and clears the input", async () => {
    const user = userEvent.setup();
    renderWithResume(<Skill />, { skills: [] });

    const input = getSkillInput();
    await user.type(input, "Media Relations{Enter}");

    expect(screen.getByText("Media Relations")).toBeInTheDocument();
    expect(input).toHaveValue("");
  });

  it("adds a Skill from the Add button", async () => {
    const user = userEvent.setup();
    renderWithResume(<Skill />, { skills: [] });

    await user.type(getSkillInput(), "Crisis Communications");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByText("Crisis Communications")).toBeInTheDocument();
    expect(getSkillInput()).toHaveValue("");
  });

  it("adds nothing for blank input", async () => {
    const user = userEvent.setup();
    renderWithResume(<Skill />, { skills: [] });

    await user.click(screen.getByRole("button", { name: "Add" }));
    await user.type(getSkillInput(), "   {Enter}");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(
      screen.queryByRole("button", { name: /^Remove / })
    ).not.toBeInTheDocument();
  });

  it("trims a Skill before adding it", async () => {
    const user = userEvent.setup();
    renderWithResume(<Skill />, { skills: [] });

    await user.type(getSkillInput(), "  Analyst Relations  {Enter}");

    expect(screen.getByText("Analyst Relations")).toBeInTheDocument();
  });

  it("removes a Skill when its chip is removed", async () => {
    const user = userEvent.setup();
    renderWithResume(<Skill />, {
      skills: [{ label: "Media Relations" }, { label: "Content Strategy" }],
    });

    await user.click(
      screen.getByRole("button", { name: "Remove Media Relations" })
    );

    expect(screen.queryByText("Media Relations")).not.toBeInTheDocument();
    expect(screen.getByText("Content Strategy")).toBeInTheDocument();
  });

  it("shows one list and no categories in Classic", () => {
    renderWithResume(<Skill />, {
      skills: [{ label: "PHP", category: "Backend" }, { label: "Git" }],
    });

    expect(chipsIn(document.body)).toEqual(["PHP", "Git"]);
    expect(screen.queryByLabelText("New category")).not.toBeInTheDocument();
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });
});

describe("Skill, in a Template with categories", () => {
  const skills = [
    { label: "PHP", category: "Backend" },
    { label: "Git" },
    { label: "Vue.js", category: "Frontend" },
    { label: "Laravel", category: "Backend" },
  ];
  function setUp(content = skills as Array<{ label: string; category?: string }>) {
    const user = userEvent.setup();
    renderWithResume(<Skill />, { template: slate, skills: content });

    return user;
  }

  const card = (name: string) => screen.getByRole("group", { name });
  const cards = () => screen.getAllByRole("group").map(group => group.getAttribute("aria-label"));
  const skillField = (name: string) => within(card(name)).getByLabelText("Skill");
  const nameField = (name: string) => within(card(name)).getByLabelText("Category");

  it("has a card for each category, in order of first use, and one for the rest", () => {
    setUp();

    expect(cards()).toEqual(["Backend", "Frontend", "No category"]);
    expect(chipsIn(card("Backend"))).toEqual(["PHP", "Laravel"]);
    expect(chipsIn(card("Frontend"))).toEqual(["Vue.js"]);
    expect(chipsIn(card("No category"))).toEqual(["Git"]);
  });

  it("adds a Skill to the card it is typed in, and stays there for the next", async () => {
    const user = setUp();

    await user.type(skillField("Frontend"), " React {Enter}");
    expect(skillField("Frontend")).toHaveFocus();
    expect(skillField("Frontend")).toHaveValue("");
    await user.keyboard("Pinia{Enter}");
    await user.type(skillField("No category"), "Jira{Enter}");

    expect(chipsIn(card("Frontend"))).toEqual(["Vue.js", "React", "Pinia"]);
    expect(chipsIn(card("No category"))).toEqual(["Git", "Jira"]);
  });

  it("adds a category and moves to its Skill field", async () => {
    const user = setUp([]);

    await user.type(screen.getByLabelText("New category"), " Mobile {Enter}");
    expect(cards()).toEqual(["Mobile", "No category"]);
    expect(skillField("Mobile")).toHaveFocus();
    expect(screen.getByText("Add a Skill to keep this category.")).toBeInTheDocument();

    await user.keyboard("Dart{Enter}Flutter{Enter}");
    expect(chipsIn(card("Mobile"))).toEqual(["Dart", "Flutter"]);
    expect(screen.queryByText("Add a Skill to keep this category.")).not.toBeInTheDocument();
  });

  it("keeps two new categories apart when the second gets a Skill first", async () => {
    const user = setUp([]);
    await user.type(screen.getByLabelText("New category"), "One{Enter}");
    await user.type(screen.getByLabelText("New category"), "Two{Enter}");

    await user.keyboard("Second{Enter}");
    expect(skillField("Two")).toHaveFocus();
    await user.type(skillField("One"), "First{Enter}");

    expect(chipsIn(card("One"))).toEqual(["First"]);
    expect(chipsIn(card("Two"))).toEqual(["Second"]);
  });

  it("goes to the card of a category that is already there, however it is capitalised", async () => {
    const user = setUp();

    await user.type(screen.getByLabelText("New category"), "backend{Enter}");

    expect(cards()).toEqual(["Backend", "Frontend", "No category"]);
    expect(skillField("Backend")).toHaveFocus();
  });

  it("renames a category for all its Skills on leaving the field, keeping the focus", async () => {
    const user = setUp();

    await user.clear(nameField("Backend"));
    await user.keyboard("Server");
    expect(cards()).toContain("Backend");
    await user.click(skillField("Backend"));

    expect(cards()).toEqual(["Server", "Frontend", "No category"]);
    expect(chipsIn(card("Server"))).toEqual(["PHP", "Laravel"]);
    expect(skillField("Server")).toHaveFocus();
  });

  it("goes back to the old name when the new one is blank", async () => {
    const user = setUp();

    await user.clear(nameField("Backend"));
    await user.tab();

    expect(nameField("Backend")).toHaveValue("Backend");
  });

  it("doesn't take a half-typed name when the window loses the focus", async () => {
    const user = setUp();

    await user.clear(nameField("Backend"));
    await user.keyboard("Front");
    // Leaving the window blurs the field, which stays the active element.
    fireEvent.blur(nameField("Backend"));

    expect(cards()).toContain("Backend");
    expect(nameField("Backend")).toHaveValue("Front");
  });

  it("joins two categories only once the name is finished", async () => {
    const user = setUp([...skills, { label: "Figma", category: "Front" }]);

    await user.type(nameField("Front"), "end");
    expect(cards()).toContain("Front");
    await user.keyboard("{Enter}");

    expect(cards()).toEqual(["Backend", "Frontend", "No category"]);
    expect(chipsIn(card("Frontend"))).toEqual(["Vue.js", "Figma"]);
  });

  it("moves the Skills of a removed category to No category", async () => {
    const user = setUp();

    await user.click(screen.getByRole("button", { name: "Remove category Backend" }));

    expect(cards()).toEqual(["Frontend", "No category"]);
    expect(chipsIn(card("No category"))).toEqual(["PHP", "Git", "Laravel"]);
    expect(skillField("No category")).toHaveFocus();
  });

  it("keeps the card of a category whose last Skill is removed", async () => {
    const user = setUp();

    await user.click(screen.getByRole("button", { name: "Remove Vue.js" }));

    expect(chipsIn(card("Frontend"))).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Remove category Frontend" }));
    expect(cards()).toEqual(["Backend", "No category"]);
  });
});
