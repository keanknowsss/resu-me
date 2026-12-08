import { StrictMode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import App from "@/App";

function renderApp() {
  return render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

describe("App integration", () => {
  it("opens on the Personal Information form", () => {
    renderApp();

    expect(
      screen.getByRole("heading", { level: 1, name: "Personal Information" })
    ).toBeInTheDocument();
  });

  it("switches the form from the sidebar", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(
      screen.getByRole("button", { name: "Work Experience" })
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Work Experience" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Strengths" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Strengths" })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Personal Information" })
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Personal Information" })
    ).toBeInTheDocument();
  });

  it("keeps a form edit after switching forms", async () => {
    const user = userEvent.setup();
    renderApp();

    const firstName = screen.getByLabelText("First Name");
    await user.clear(firstName);
    await user.type(firstName, "Grace");

    await user.click(
      screen.getByRole("button", { name: "Work Experience" })
    );
    await user.click(
      screen.getByRole("button", { name: "Personal Information" })
    );

    expect(screen.getByLabelText("First Name")).toHaveValue("Grace");
  });

  it("keeps edits from two forms across form switches", async () => {
    const user = userEvent.setup();
    renderApp();

    const jobTitle = screen.getByLabelText("Job Title");
    await user.clear(jobTitle);
    await user.type(jobTitle, "Principal Engineer");

    await user.click(
      screen.getByRole("button", { name: "Work Experience" })
    );

    const employer = screen.getAllByLabelText("Employer")[0];
    await user.clear(employer);
    await user.type(employer, "Acme Corp");

    await user.click(
      screen.getByRole("button", { name: "Personal Information" })
    );

    expect(screen.getByLabelText("Job Title")).toHaveValue("Principal Engineer");

    await user.click(
      screen.getByRole("button", { name: "Work Experience" })
    );

    expect(screen.getAllByLabelText("Employer")[0]).toHaveValue("Acme Corp");
  });
});
