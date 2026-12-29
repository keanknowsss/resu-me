import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import PersonalInformation from "@/components/form_section/PersonalInformation";
import { slate } from "@/document/slate";
import { renderWithResume } from "@/test/render";

describe("PersonalInformation", () => {
  it("adds, edits and removes additional Websites in Slate", async () => {
    const user = userEvent.setup();
    renderWithResume(<PersonalInformation />, { template: slate });
    const add = screen.getByRole("button", { name: "Add Another Website" });
    const field = (number: number) =>
      screen.queryByRole("textbox", { name: `Additional Website ${number}` });

    await user.click(add);
    await user.click(add);
    await user.type(field(1)!, "github.com/ada");
    await user.type(field(2)!, "portfolio.example.com");

    expect(field(1)).toHaveValue("github.com/ada");
    expect(field(2)).toHaveValue("portfolio.example.com");

    // LinkedIn's and Website's come first.
    await user.click(screen.getAllByRole("button", { name: /^Remove / })[2]);

    expect(field(1)).toHaveValue("portfolio.example.com");
    expect(field(2)).not.toBeInTheDocument();
  });

  it("offers no additional Websites in Classic", () => {
    renderWithResume(<PersonalInformation />, {
      personalInfo: { additionalWebsites: ["github.com/ada"] },
    });

    expect(screen.queryByRole("textbox", { name: /Additional Website/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add Another Website" })).not.toBeInTheDocument();
  });

  it("updates the First Name as the person types", async () => {
    const user = userEvent.setup();
    renderWithResume(<PersonalInformation />);

    const firstName = screen.getByRole("textbox", { name: "First Name" });

    await user.clear(firstName);
    await user.type(firstName, "Grace");

    expect(firstName).toHaveValue("Grace");
  });

  it.each(["LinkedIn", "Website"])("shows %s when it has a value", label => {
    renderWithResume(<PersonalInformation />);

    expect(screen.getByRole("textbox", { name: label })).not.toHaveValue("");
  });

  it.each(["LinkedIn", "Website"])(
    "keeps %s shown while it is emptied by typing",
    async label => {
      const user = userEvent.setup();
      renderWithResume(<PersonalInformation />);

      await user.clear(screen.getByRole("textbox", { name: label }));

      expect(screen.getByRole("textbox", { name: label })).toHaveValue("");
    }
  );

  it("shows and hides the optional LinkedIn field", async () => {
    const user = userEvent.setup();
    renderWithResume(<PersonalInformation />, { personalInfo: { linkedIn: "", website: "" } });

    expect(
      screen.queryByRole("textbox", { name: "LinkedIn" })
    ).not.toBeInTheDocument();

    await user.click(screen.getByText("Add LinkedIn"));

    const linkedIn = screen.getByRole("textbox", { name: "LinkedIn" });
    await user.clear(linkedIn);
    await user.type(linkedIn, "linkedin.com/in/grace");

    expect(linkedIn).toHaveValue("linkedin.com/in/grace");

    await user.click(screen.getByText("Remove"));

    expect(
      screen.queryByRole("textbox", { name: "LinkedIn" })
    ).not.toBeInTheDocument();
    expect(screen.getByText("Add LinkedIn")).toBeInTheDocument();
  });

  it("shows and hides the optional website field", async () => {
    const user = userEvent.setup();
    renderWithResume(<PersonalInformation />, { personalInfo: { linkedIn: "", website: "" } });

    expect(
      screen.queryByRole("textbox", { name: "Website" })
    ).not.toBeInTheDocument();

    await user.click(screen.getByText("Add Website"));

    const website = screen.getByRole("textbox", { name: "Website" });
    await user.clear(website);
    await user.type(website, "grace.example.com");

    expect(website).toHaveValue("grace.example.com");

    await user.click(screen.getByText("Remove"));

    expect(
      screen.queryByRole("textbox", { name: "Website" })
    ).not.toBeInTheDocument();
    expect(screen.getByText("Add Website")).toBeInTheDocument();
  });
});
