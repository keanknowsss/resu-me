import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import Strength from "@/components/form_section/Strength";
import { MAX_STRENGTHS } from "@/lib/strength";
import { renderWithResume } from "@/test/render";

describe("Strength", () => {
  it("adds an entry and changes the add button label", async () => {
    const user = userEvent.setup();
    renderWithResume(<Strength />, { strengths: [] });

    expect(
      screen.getByRole("button", { name: "Add Strength" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add Strength" }));

    expect(
      screen.getByRole("heading", { name: "Strength 1" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Another Strength" })
    ).toBeInTheDocument();
  });

  it("removes an entry and returns the add button label after the last one", async () => {
    const user = userEvent.setup();
    renderWithResume(<Strength />, {
      strengths: [
        { title: "Strategic Communications" },
        { title: "Media & Analyst Relations" },
      ],
    });

    await user.click(screen.getAllByRole("button", { name: /^Remove / })[0]);

    expect(screen.getAllByLabelText("Title")).toHaveLength(1);
    expect(
      screen.getByDisplayValue("Media & Analyst Relations")
    ).toBeInTheDocument();
    expect(
      screen.queryByDisplayValue("Strategic Communications")
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Remove / }));

    expect(
      screen.queryByRole("heading", { name: "Strength 1" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Strength" })
    ).toBeInTheDocument();
  });

  it("updates Title and Description when fields change", async () => {
    const user = userEvent.setup();
    renderWithResume(<Strength />, { strengths: [{}] });

    const title = screen.getByRole("textbox", { name: "Title" });
    const description = screen.getByRole("textbox", { name: "Description" });

    expect(description.tagName).toBe("TEXTAREA");

    await user.clear(title);
    await user.type(title, "Crisis & Issues Management");
    await user.clear(description);
    await user.type(description, "Calm, fast response planning.");

    expect(title).toHaveValue("Crisis & Issues Management");
    expect(description).toHaveValue("Calm, fast response planning.");
  });

  it("disables Add at three strengths and re-enables it when one is removed", async () => {
    const user = userEvent.setup();
    renderWithResume(<Strength />, {
      strengths: [{}, {}],
    });

    const addButton = screen.getByRole("button", {
      name: "Add Another Strength",
    });
    expect(addButton).toBeEnabled();

    await user.click(addButton);

    expect(screen.getAllByLabelText("Title")).toHaveLength(MAX_STRENGTHS);
    expect(addButton).toBeDisabled();

    await user.click(screen.getAllByRole("button", { name: /^Remove / })[0]);

    expect(screen.getAllByLabelText("Title")).toHaveLength(MAX_STRENGTHS - 1);
    expect(addButton).toBeEnabled();
  });
});
