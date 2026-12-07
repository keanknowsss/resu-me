import type { ReactElement, ReactNode } from "react";
import { render } from "@testing-library/react";
import { ResumeContext, useResumeState } from "@/ResumeContext";
import { makeResume } from "./factories";
import type { PartialResume } from "./factories";

export type RenderWithResumeOptions = PartialResume;

export function renderWithResume(
  ui: ReactElement,
  options: RenderWithResumeOptions = {}
) {
  function Wrapper({ children }: { children: ReactNode }) {
    const resumeState = useResumeState(makeResume(options));

    return (
      <ResumeContext.Provider value={resumeState}>
        {children}
      </ResumeContext.Provider>
    );
  }

  return render(<Wrapper>{ui}</Wrapper>);
}
