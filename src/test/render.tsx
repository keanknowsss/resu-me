import type { ReactElement, ReactNode } from "react";
import { render } from "@testing-library/react";
import type userEvent from "@testing-library/user-event";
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
    const resumeState = useResumeState(makeResume(resume), template);

    return (
      <ResumeContext.Provider value={resumeState}>
        {children}
      </ResumeContext.Provider>
    );
  }

  return render(<Wrapper>{ui}</Wrapper>);
}

/** What `read` finds with each Entry open in turn, for the Sections that fold theirs. */
export async function fromEveryEntry<T>(
  user: ReturnType<typeof userEvent.setup>,
  read: () => T[] | Promise<T[]>
): Promise<T[]> {
  const toggles = () => [...document.querySelectorAll<HTMLElement>('[id*="-entry-"]')];

  if (toggles().length === 0) return read();

  const found: T[] = [];

  for (let index = 0; index < toggles().length; index += 1) {
    if (toggles()[index].getAttribute("aria-expanded") === "false") {
      await user.click(toggles()[index]);
    }
    found.push(...(await read()));
  }

  return found;
}
