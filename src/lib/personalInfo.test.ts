import { describe, expect, it } from "vitest";
import { hasName } from "@/lib/personalInfo";

const noName = { firstName: "", middleName: "", lastName: "" };

describe("hasName", () => {
  it("is false when every name part is empty", () => {
    expect(hasName(noName)).toBe(false);
  });

  it("is false when the optional middle name is missing", () => {
    expect(hasName({ firstName: "", lastName: "" })).toBe(false);
  });

  it("is true when any name part is filled", () => {
    expect(hasName({ ...noName, firstName: "Ada" })).toBe(true);
    expect(hasName({ ...noName, middleName: "Augusta" })).toBe(true);
    expect(hasName({ ...noName, lastName: "Lovelace" })).toBe(true);
  });
});
