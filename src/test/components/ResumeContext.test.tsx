import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useResumeContext, useResumeState } from "@/ResumeContext";
import { classic } from "@/document/classic";
import { createSkillEntry } from "@/lib/skills";
import { makeResume } from "@/test/factories";

describe("useResumeContext", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("throws when used outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => renderHook(() => useResumeContext())).toThrow(
      "useResumeContext must be used within ResumeProvider"
    );
  });
});

describe("useResumeState", () => {
  it("updates one Section and leaves the rest of the Resume untouched", () => {
    const initialResume = makeResume({
      workExperience: [{ employer: "First Co" }],
    });
    const { result } = renderHook(() => useResumeState(initialResume, classic));

    act(() => {
      result.current.updateSection("personalInfo", current => ({
        ...current,
        firstName: "Grace",
      }));
    });

    expect(result.current.resume.personalInfo.firstName).toBe("Grace");
    expect(result.current.resume.workExperience).toEqual(
      initialResume.workExperience
    );
    expect(initialResume.personalInfo.firstName).toBe("Ada");
  });

  it("accepts a replacement value for a Section", () => {
    const { result } = renderHook(() =>
      useResumeState(makeResume({ workExperience: [{}] }), classic)
    );

    act(() => {
      result.current.updateSection("workExperience", []);
    });

    expect(result.current.resume.workExperience).toEqual([]);
  });

  it("keeps the Resume and leaves nothing to undo after a change of Template", () => {
    const other = { ...classic, id: "other", name: "Other" };
    const { result } = renderHook(() => useResumeState(makeResume(), classic));

    const [welding, baking] = ["Welding", "Baking"].map(label =>
      createSkillEntry({ label })
    );

    act(() => {
      result.current.updateSection("skills", [welding], { field: null });
      result.current.updateSection("skills", [welding, baking]);
    });
    expect(result.current.canUndo).toBe(true);
    act(() => result.current.chooseTemplate(other));

    expect(result.current.template).toBe(other);
    expect(result.current.canUndo).toBe(false);
    expect(result.current.resume.skills).toEqual([welding, baking]);
  });
});
