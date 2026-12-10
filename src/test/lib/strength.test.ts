import { describe, expect, it } from "vitest";
import { createStrengthEntry, MAX_STRENGTHS } from "@/lib/strength";

describe("createStrengthEntry", () => {
  it("creates a blank entry", () => {
    expect(createStrengthEntry()).toEqual({
      title: "",
      description: "",
    });
  });

  it("applies overrides", () => {
    expect(
      createStrengthEntry({ title: "Strategic Communications" })
    ).toEqual({
      title: "Strategic Communications",
      description: "",
    });
  });
});

describe("MAX_STRENGTHS", () => {
  it("allows at most three strengths", () => {
    expect(MAX_STRENGTHS).toBe(3);
  });
});
