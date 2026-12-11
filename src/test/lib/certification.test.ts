import { describe, expect, it } from "vitest";
import { createCertificationEntry } from "@/lib/certification";

describe("createCertificationEntry", () => {
  it("creates a blank entry", () => {
    expect(createCertificationEntry()).toEqual({
      name: "",
      issuer: "",
      year: "",
    });
  });

  it("applies overrides", () => {
    expect(
      createCertificationEntry({
        name: "Accreditation in Public Relations (APR)",
        year: "2016",
      })
    ).toEqual({
      name: "Accreditation in Public Relations (APR)",
      issuer: "",
      year: "2016",
    });
  });
});
