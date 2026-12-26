import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { createPersonalInfo } from "@/lib/personalInfo";
import type { Resume } from "@/types";

export type ResumeSectionUpdate<K extends keyof Resume> =
  | Resume[K]
  | ((current: Resume[K]) => Resume[K]);

export type UpdateResumeSection = <K extends keyof Resume>(
  section: K,
  update: ResumeSectionUpdate<K>
) => void;

export type ResumeContextType = {
  resume: Resume;
  updateSection: UpdateResumeSection;
  clearResume: () => void;
  clearCount: number;
};

export const ResumeContext = createContext<ResumeContextType | undefined>(undefined);

export function useResumeState(initialResume: Resume): ResumeContextType {
  const [resume, setResume] = useState<Resume>(initialResume);
  // Keys the open Form, so a Clear also drops the state the Form keeps itself.
  const [clearCount, setClearCount] = useState(0);

  const updateSection = useCallback<UpdateResumeSection>((section, update) => {
    setResume(current => {
      const nextSection =
        typeof update === "function"
          ? (update as (value: Resume[typeof section]) => Resume[typeof section])(
              current[section]
            )
          : update;

      return { ...current, [section]: nextSection };
    });
  }, []);

  const clearResume = useCallback(() => {
    setResume({
      personalInfo: createPersonalInfo(),
      workExperience: [],
      education: [],
      projects: [],
      strengths: [],
      certifications: [],
      skills: [],
      achievements: [],
    });
    setClearCount(count => count + 1);
  }, []);

  return useMemo(
    () => ({ resume, updateSection, clearResume, clearCount }),
    [resume, updateSection, clearResume, clearCount]
  );
}

export function useResumeContext() {
  const resume = useContext(ResumeContext);

  if (!resume)
    throw new Error("useResumeContext must be used within ResumeProvider");

  return resume;
}
