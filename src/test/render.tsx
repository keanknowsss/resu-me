import { useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { render } from "@testing-library/react";
import { ResumeContext } from "@/ResumeContext";
import { makePersonalInfo, makeWorkExperienceEntry } from "./factories";
import type { PersonalInfo, WorkExperience, WorkExperiences } from "@/types";

export type RenderWithResumeOptions = {
  personalInfo?: Partial<PersonalInfo>;
  workExperience?: Array<Partial<WorkExperience>>;
};

export function renderWithResume(
  ui: ReactElement,
  options: RenderWithResumeOptions = {}
) {
  function Wrapper({ children }: { children: ReactNode }) {
    const [personalInfo, setPersonalInfo] = useState<PersonalInfo>(() =>
      makePersonalInfo(options.personalInfo)
    );
    const [workExperience, setWorkExperience] = useState<WorkExperiences>(() =>
      (options.workExperience ?? []).map(entry => makeWorkExperienceEntry(entry))
    );

    return (
      <ResumeContext.Provider
        value={{ personalInfo, setPersonalInfo, workExperience, setWorkExperience }}
      >
        {children}
      </ResumeContext.Provider>
    );
  }

  return render(<Wrapper>{ui}</Wrapper>);
}
