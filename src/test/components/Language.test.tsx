import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import Language from "@/components/form_section/Language";
import { slate } from "@/document/slate";
import { renderWithResume } from "@/test/render";

const render = (languages: Array<{ name?: string; proficiency?: string }>) =>
  renderWithResume(<Language />, { languages, template: slate });

describe("Language", () => {
  it("adds an entry and changes the add button label", async () => {
    const user = userEvent.setup();
    render([]);

    await user.click(screen.getByRole("button", { name: "Add Language" }));

    expect(screen.getByRole("heading", { name: "Language 1" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Another Language" })
    ).toBeInTheDocument();
  });

  it("removes an entry and returns the add button label after the last one", async () => {
    const user = userEvent.setup();
    render([{ name: "Tagalog" }, { name: "Spanish" }]);

    await user.click(screen.getAllByRole("button", { name: /^Remove / })[0]);

    expect(screen.getByLabelText("Language")).toHaveValue("Spanish");

    await user.click(screen.getByRole("button", { name: /^Remove / }));

    expect(screen.queryByLabelText("Language")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add Language" })).toBeInTheDocument();
  });

  it("updates the Language and takes a Proficiency of the user's own", async () => {
    const user = userEvent.setup();
    render([{ name: "", proficiency: "" }]);

    await user.type(screen.getByLabelText("Language"), "German");
    await user.type(screen.getByLabelText("Proficiency"), "B2");

    expect(screen.getByLabelText("Language")).toHaveValue("German");
    expect(screen.getByLabelText("Proficiency")).toHaveValue("B2");
  });

  it("suggests proficiency levels", () => {
    render([{}]);
    // A field with a datalist is a combobox, whose options are the datalist's.
    const list = (screen.getByLabelText("Proficiency") as HTMLInputElement).list!;

    expect([...list.options].map(option => option.value)).toEqual([
      "Native or Bilingual Proficiency",
      "Full Professional Proficiency",
      "Professional Working Proficiency",
      "Limited Working Proficiency",
      "Elementary Proficiency",
    ]);
  });
});
