import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useResumeContext, useResumeState } from "@/ResumeContext";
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
    const { result } = renderHook(() => useResumeState(initialResume));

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
      useResumeState(makeResume({ workExperience: [{}] }))
    );

    act(() => {
      result.current.updateSection("workExperience", []);
    });

    expect(result.current.resume.workExperience).toEqual([]);
  });
});
