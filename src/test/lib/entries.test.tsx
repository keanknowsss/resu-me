import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { ResumeContext, useResumeState } from "@/ResumeContext";
import { classic } from "@/document/classic";
import { createEducationEntry } from "@/lib/education";
import { createWorkExperienceEntry } from "@/lib/experience";
import { useEntries } from "@/lib/entries";
import { makeResume } from "@/test/factories";
import type { PartialResume } from "@/test/factories";

function makeWrapper(education: PartialResume["education"] = []) {
  const initialResume = makeResume({ education });

  return function Wrapper({ children }: { children: ReactNode }) {
    const resumeState = useResumeState(initialResume, classic);

    return (
      <ResumeContext.Provider value={resumeState}>
        {children}
      </ResumeContext.Provider>
    );
  };
}

describe("useEntries", () => {
  it("adds an Entry to the Section", () => {
    const { result } = renderHook(
      () => useEntries("education", createEducationEntry),
      { wrapper: makeWrapper() }
    );

    act(() => {
      result.current.addEntry();
    });

    expect(result.current.entries).toEqual([createEducationEntry()]);
  });

  it("removes an Entry by index", () => {
    const { result } = renderHook(
      () => useEntries("education", createEducationEntry),
      {
        wrapper: makeWrapper([
          { program: "BSc Computer Science" },
          { program: "MSc Software Engineering" },
        ]),
      }
    );

    act(() => {
      result.current.removeEntry(0);
    });

    expect(result.current.entries.map(entry => entry.program)).toEqual([
      "MSc Software Engineering",
    ]);
  });

  it("updates the Entries of another repeatable Section", () => {
    const initialResume = makeResume({ workExperience: [{}] });
    const Wrapper = ({ children }: { children: ReactNode }) => {
      const resumeState = useResumeState(initialResume, classic);

      return (
        <ResumeContext.Provider value={resumeState}>
          {children}
        </ResumeContext.Provider>
      );
    };
    const { result } = renderHook(
      () => useEntries("workExperience", createWorkExperienceEntry),
      { wrapper: Wrapper }
    );

    act(() => {
      result.current.updateEntries(current => [
        { ...current[0], employer: "Analytical Engines Ltd" },
      ]);
    });

    expect(result.current.entries[0].employer).toBe("Analytical Engines Ltd");
  });
});
