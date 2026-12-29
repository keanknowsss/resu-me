import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import Achievement from "@/components/form_section/Achievement";
import { renderWithResume } from "@/test/render";

describe("Achievement", () => {
  it("adds an entry and changes the add button label", async () => {
    const user = userEvent.setup();
    renderWithResume(<Achievement />, { achievements: [] });

    expect(
      screen.getByRole("button", { name: "Add Achievement" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add Achievement" }));

    expect(
      screen.getByRole("heading", { name: "Achievement 1" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Another Achievement" })
    ).toBeInTheDocument();
  });

  it("removes an entry and returns the add button label after the last one", async () => {
    const user = userEvent.setup();
    renderWithResume(<Achievement />, {
      achievements: [
        { award: "PRWeek Awards Finalist, 2022" },
        { award: "Account Growth Leader" },
      ],
    });

    await user.click(screen.getAllByRole("button", { name: /^Remove / })[0]);

    expect(screen.getAllByLabelText("Award")).toHaveLength(1);
    expect(
      screen.getByDisplayValue("Account Growth Leader")
    ).toBeInTheDocument();
    expect(
      screen.queryByDisplayValue("PRWeek Awards Finalist, 2022")
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Remove / }));

    expect(
      screen.queryByRole("heading", { name: "Achievement 1" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Achievement" })
    ).toBeInTheDocument();
  });

  it("updates Award and Description when fields change", async () => {
    const user = userEvent.setup();
    renderWithResume(<Achievement />, { achievements: [{}] });

    const award = screen.getByRole("textbox", { name: "Award" });
    const description = screen.getByRole("textbox", { name: "Description" });

    expect(description.tagName).toBe("TEXTAREA");

    await user.clear(award);
    await user.type(award, "Mentor of the Year, Edelman");
    await user.clear(description);
    await user.type(
      description,
      "Built a mentorship program that supported 20 junior practitioners."
    );

    expect(award).toHaveValue("Mentor of the Year, Edelman");
    expect(description).toHaveValue(
      "Built a mentorship program that supported 20 junior practitioners."
    );
  });

  it("keeps adding beyond three entries", async () => {
    const user = userEvent.setup();
    renderWithResume(<Achievement />, {
      achievements: [{}, {}, {}],
    });

    const addButton = screen.getByRole("button", {
      name: "Add Another Achievement",
    });
    expect(addButton).toBeEnabled();

    await user.click(addButton);

    expect(screen.getAllByLabelText("Award")).toHaveLength(4);
    expect(addButton).toBeEnabled();
  });
});
