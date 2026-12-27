import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import Skill from "@/components/form_section/Skill";
import { classic } from "@/document/classic";
import { slate } from "@/document/slate";
import { useResumeContext } from "@/ResumeContext";
import { renderWithResume } from "@/test/render";

function getSkillInput() {
  return screen.getByRole("textbox", { name: "Skill" });
}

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

  const getCategoryInput = () => screen.getByLabelText("Category");

  /** The categories the Category field offers. */
  const suggestions = () =>
    Array.from(
      (getCategoryInput() as HTMLInputElement).list?.options ?? [],
      option => option.value
    );

  const chips = () => screen.getAllByRole("listitem").map(chip => chip.textContent);

  it("adds Skills with and without a category, keeping the Category for the next", async () => {
    const user = userEvent.setup();
    renderWithResume(<Skill />, { template: slate });

    await user.type(getSkillInput(), "Git{Enter}");
    await user.type(getCategoryInput(), "  Backend  ");
    await user.type(getSkillInput(), "PHP{Enter}");
    expect(getSkillInput()).toHaveValue("");
    expect(getCategoryInput()).toHaveValue("  Backend  ");
    await user.type(getSkillInput(), "Laravel{Enter}");

    expect(chips()).toEqual(["Git", "PHPBackend", "LaravelBackend"]);
    expect(screen.getByRole("button", { name: "Remove PHP" })).toBeInTheDocument();
  });

  it("suggests each category already used once", () => {
    renderWithResume(<Skill />, {
      template: slate,
      skills: [
        { label: "PHP", category: "Backend" },
        { label: "Git" },
        { label: "Vue.js", category: "Frontend" },
        { label: "Laravel", category: "Backend" },
      ],
    });

    expect(suggestions()).toEqual(["Backend", "Frontend"]);
  });

  it("offers no category in Classic", () => {
    renderWithResume(<Skill />, { skills: [{ label: "PHP", category: "Backend" }] });

    expect(screen.queryByLabelText("Category")).not.toBeInTheDocument();
    expect(chips()).toEqual(["PHP"]);
  });

  it("doesn't give a Skill added in Classic the Category left typed in Slate", async () => {
    const user = userEvent.setup();
    function Switching() {
      const { chooseTemplate } = useResumeContext();

      return (
        <>
          <button onClick={() => chooseTemplate(classic)}>Use Classic</button>
          <button onClick={() => chooseTemplate(slate)}>Use Slate</button>
          <Skill />
        </>
      );
    }
    renderWithResume(<Switching />, { template: slate });

    await user.type(getCategoryInput(), "Backend");
    await user.click(screen.getByRole("button", { name: "Use Classic" }));
    await user.type(getSkillInput(), "PHP{Enter}");
    await user.click(screen.getByRole("button", { name: "Use Slate" }));

    expect(chips()).toEqual(["PHP"]);
  });
});
