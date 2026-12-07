import { createContext, useCallback, useContext, useMemo, useState } from "react";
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
};

export const ResumeContext = createContext<ResumeContextType | undefined>(undefined);

export function useResumeState(initialResume: Resume): ResumeContextType {
  const [resume, setResume] = useState<Resume>(initialResume);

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

  return useMemo(() => ({ resume, updateSection }), [resume, updateSection]);
}

export function useResumeContext() {
  const resume = useContext(ResumeContext);

  if (!resume)
    throw new Error("useResumeContext must be used within ResumeProvider");

  return resume;
}
