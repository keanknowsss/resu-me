import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import PersonalInformation from "@/components/form_section/PersonalInformation";
import Resume from "@/components/Resume";
import { renderWithResume } from "@/test/render";

describe("PersonalInformation", () => {
  it("updates the preview while the person types", async () => {
    const user = userEvent.setup();
    renderWithResume(
      <>
        <PersonalInformation />
        <Resume />
      </>
    );

    const firstName = screen.getByRole("textbox", { name: "First Name" });

    await user.clear(firstName);
    await user.type(firstName, "Grace");

    expect(
      screen.getByRole("heading", { name: "Grace Lovelace" })
    ).toBeInTheDocument();
  });

  it("shows and hides the optional LinkedIn field", async () => {
    const user = userEvent.setup();
    renderWithResume(
      <>
        <PersonalInformation />
        <Resume />
      </>
    );

    expect(
      screen.queryByRole("textbox", { name: "LinkedIn" })
    ).not.toBeInTheDocument();

    await user.click(screen.getByText("Add LinkedIn"));

    const linkedIn = screen.getByRole("textbox", { name: "LinkedIn" });
    await user.type(linkedIn, "linkedin.com/in/grace");

    expect(
      screen.getByText(/linkedin\.com.*grace/)
    ).toBeInTheDocument();

    await user.click(screen.getByText("Remove"));

    expect(
      screen.queryByRole("textbox", { name: "LinkedIn" })
    ).not.toBeInTheDocument();
    expect(screen.getByText("Add LinkedIn")).toBeInTheDocument();
  });

  it("shows and hides the optional website field", async () => {
    const user = userEvent.setup();
    renderWithResume(
      <>
        <PersonalInformation />
        <Resume />
      </>
    );

    expect(
      screen.queryByRole("textbox", { name: "Website" })
    ).not.toBeInTheDocument();

    await user.click(screen.getByText("Add Website"));

    const website = screen.getByRole("textbox", { name: "Website" });
    await user.clear(website);
    await user.type(website, "grace.example.com");

    // Use findByText which waits for the element to appear
    const foundWebsite = await screen.findByText("grace.example.com");
    expect(foundWebsite).toBeInTheDocument();

    await user.click(screen.getByText("Remove"));

    expect(
      screen.queryByRole("textbox", { name: "Website" })
    ).not.toBeInTheDocument();
    expect(screen.getByText("Add Website")).toBeInTheDocument();
  });
});