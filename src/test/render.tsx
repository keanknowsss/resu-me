import type { ReactElement, ReactNode } from "react";
import { render } from "@testing-library/react";
import { ResumeContext, useResumeState } from "@/ResumeContext";
import { classic } from "@/document/classic";
import type { Template } from "@/types";
import { makeResume } from "./factories";
import type { PartialResume } from "./factories";

export type RenderWithResumeOptions = PartialResume & { template?: Template };

export function renderWithResume(
  ui: ReactElement,
  { template = classic, ...resume }: RenderWithResumeOptions = {}
) {
  function Wrapper({ children }: { children: ReactNode }) {
    const resumeState = useResumeState(makeResume(resume));

    return (
      <ResumeContext.Provider value={{ ...resumeState, template }}>
        {children}
      </ResumeContext.Provider>
    );
  }

  return render(<Wrapper>{ui}</Wrapper>);
}
