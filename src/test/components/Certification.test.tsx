import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import Certification from "@/components/form_section/Certification";
import { renderWithResume } from "@/test/render";

describe("Certification", () => {
  it("adds an entry and changes the add button label", async () => {
    const user = userEvent.setup();
    renderWithResume(<Certification />, { certifications: [] });

    expect(
      screen.getByRole("button", { name: "Add Certification" })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Add Certification" })
    );

    expect(
      screen.getByRole("heading", { name: "Certification 1" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Another Certification" })
    ).toBeInTheDocument();
  });

  it("removes an entry and returns the add button label after the last one", async () => {
    const user = userEvent.setup();
    renderWithResume(<Certification />, {
      certifications: [
        { name: "Accreditation in Public Relations (APR)" },
        { name: "Crisis Communication Specialist" },
      ],
    });

    await user.click(screen.getAllByRole("button", { name: /^Remove / })[0]);

    expect(screen.getAllByLabelText("Name")).toHaveLength(1);
    expect(
      screen.getByDisplayValue("Crisis Communication Specialist")
    ).toBeInTheDocument();
    expect(
      screen.queryByDisplayValue("Accreditation in Public Relations (APR)")
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Remove / }));

    expect(
      screen.queryByRole("heading", { name: "Certification 1" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Certification" })
    ).toBeInTheDocument();
  });

  it("updates Name, Issuer and Year when fields change", async () => {
    const user = userEvent.setup();
    renderWithResume(<Certification />, { certifications: [{}] });

    const name = screen.getByRole("textbox", { name: "Name" });
    const issuer = screen.getByRole("textbox", { name: "Issuer" });
    const year = screen.getByRole("textbox", { name: "Year" });

    await user.clear(name);
    await user.type(name, "Google Analytics Certification");
    await user.clear(issuer);
    await user.type(issuer, "Google");
    await user.clear(year);
    await user.type(year, "2021");

    expect(name).toHaveValue("Google Analytics Certification");
    expect(issuer).toHaveValue("Google");
    expect(year).toHaveValue("2021");
  });
});
