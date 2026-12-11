import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import Skill from "@/components/form_section/Skill";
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
      skills: ["Media Relations", "Content Strategy"],
    });

    await user.click(
      screen.getByRole("button", { name: "Remove Media Relations" })
    );

    expect(screen.queryByText("Media Relations")).not.toBeInTheDocument();
    expect(screen.getByText("Content Strategy")).toBeInTheDocument();
  });
});
