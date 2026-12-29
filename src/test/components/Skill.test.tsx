import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { fireEvent, screen, within } from "@testing-library/react";
import Skill from "@/components/form_section/Skill";
import { classic } from "@/document/classic";
import { useResumeContext } from "@/ResumeContext";
import { slate } from "@/document/slate";
import { renderWithResume } from "@/test/render";

function getSkillInput() {
  return screen.getByRole("textbox", { name: "Skill" });
}

const chipsIn = (element: HTMLElement) =>
  within(element)
    .queryAllByRole("listitem")
    // The chip's name, not the menu it may have open.
    .map(chip => chip.querySelector("button")?.textContent);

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

function Undo() {
  const { undo, notice } = useResumeContext();

  return (
    <>
      <button onClick={undo}>Undo</button>
      <p data-testid="notice">{notice?.message}</p>
    </>
  );
}

describe("moving a Skill", () => {
  const skills = [
    { label: "PHP", category: "Backend" },
    { label: "Git" },
    { label: "Vue.js", category: "Frontend" },
    { label: "Laravel", category: "Backend" },
  ];
  const all = ["PHP", "Git", "Vue.js", "Laravel"];

  function setUp(template = slate, content = skills as Array<{ label: string; category?: string }>) {
    const user = userEvent.setup();
    renderWithResume(
      <>
        <Skill />
        <Undo />
      </>,
      { template, skills: content }
    );

    return user;
  }

  const card = (name: string) => screen.getByRole("group", { name });
  const name = (label: string) => screen.getByRole("button", { name: `Move ${label}` });
  const row = (label: string) => screen.getByRole("menuitem", { name: label });
  const rows = () => screen.queryAllByRole("menuitem").map(item => item.textContent);
  const undo = () => screen.getByRole("button", { name: "Undo" });
  const notice = () => screen.getByTestId("notice");

  it("moves earlier and later by pointer, with the menu following, and each move undone", async () => {
    const user = setUp(classic);

    await user.click(name("Vue.js"));
    expect(rows()).toEqual(["Move earlier", "Move later"]);
    await user.click(row("Move earlier"));
    expect(chipsIn(document.querySelector("ul")!)).toEqual(["PHP", "Vue.js", "Git", "Laravel"]);
    await user.click(row("Move earlier"));
    expect(chipsIn(document.querySelector("ul")!)[0]).toContain("Vue.js");
    expect(row("Move earlier")).toHaveAttribute("aria-disabled", "true");
    expect(row("Move earlier")).toHaveFocus();
    expect(notice()).toBeEmptyDOMElement();

    await user.click(undo());
    await user.click(undo());
    expect(chipsIn(document.querySelector("ul")!)).toEqual(all);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("moves by keyboard, and Escape gives the focus back", async () => {
    const user = setUp(classic);

    name("PHP").focus();
    await user.keyboard("{Enter}");
    // The first Skill can't move earlier, so the menu starts on the next row.
    expect(row("Move later")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(chipsIn(document.querySelector("ul")!).slice(0, 2)).toEqual(["Git", "PHP"]);
    expect(row("Move later")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(row("Move earlier")).toHaveFocus();
    await user.keyboard("{End}");
    expect(row("Move later")).toHaveFocus();
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(name("PHP")).toHaveFocus();
  });

  it("closes on a press outside and on Tab", async () => {
    const user = setUp(classic);

    await user.click(name("Git"));
    await user.click(screen.getByRole("heading", { name: "Skills" }));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    await user.click(name("Git"));
    await user.tab();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Git" })).toHaveFocus();
  });

  it("closes on an Undo, from the keyboard too, and stays closed", async () => {
    const user = setUp(classic);
    await user.click(name("PHP"));
    await user.click(row("Move later"));

    // Ctrl+Z presses nothing outside the menu.
    fireEvent.click(undo());

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("Skill"), "Jira{Enter}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes when its Skill is removed", async () => {
    const user = setUp(classic);

    await user.click(name("PHP"));
    await user.click(screen.getByRole("button", { name: "Remove PHP" }));

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("counts earlier and later within the Skill's own category", async () => {
    const user = setUp();

    await user.click(name("Laravel"));
    expect(row("Move later")).toHaveAttribute("aria-disabled", "true");
    await user.click(row("Move earlier"));

    expect(chipsIn(card("Backend"))).toEqual(["Laravel", "PHP"]);
    expect(row("Move earlier")).toHaveAttribute("aria-disabled", "true");
  });

  it("moves to another category, says so, and is undone", async () => {
    const user = setUp();

    await user.click(name("PHP"));
    expect(rows()).toEqual(["Move earlier", "Move later", "Frontend", "No category"]);
    await user.click(row("Frontend"));

    expect(chipsIn(card("Frontend"))).toEqual(["Vue.js", "PHP"]);
    expect(name("PHP")).toHaveFocus();
    expect(notice()).toHaveTextContent("Skill moved to Frontend");
    await user.click(undo());
    expect(chipsIn(card("Backend"))).toEqual(["PHP", "Laravel"]);
    expect(chipsIn(card("Frontend"))).toEqual(["Vue.js"]);
  });

  it("moves to No category by keyboard, keeping the card it empties", async () => {
    const user = setUp();

    name("Vue.js").focus();
    await user.keyboard("{Enter}{End}{Enter}");

    expect(chipsIn(card("No category"))).toEqual(["Git", "Vue.js"]);
    expect(within(card("Frontend")).getByText("Add a Skill to keep this category.")).toBeInTheDocument();
    expect(notice()).toHaveTextContent("Skill moved to No category");
  });
});
