import { useEffect, useRef, useState } from "react";
import { sampleResume } from "@/constants/init";
import { drawResumePages } from "@/document/drawResumePages";
import { TEMPLATES, useChooseTemplate } from "@/lib/template";
import { useResumeContext } from "@/ResumeContext";
import type { Template } from "@/types";

/* The width each picture is drawn at; CSS shows it narrower where there is less room. */
const PICTURE_WIDTH = 372;
/* Every picture has the shape of the tallest Page, so the choices are the same size. */
const PICTURE_SHAPE =
  1 / Math.max(...TEMPLATES.map(({ pageSize }) => pageSize.height / pageSize.width));

/** The first Page of the Sample resume in one Template, which shows it filled
 * whatever the user's Resume holds. */
function TemplatePicture({ template }: { template: Template }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [status, setStatus] = useState("Drawing…");

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const pages = await drawResumePages(
          sampleResume,
          template,
          { width: PICTURE_WIDTH, height: Infinity },
          () => cancelled
        );
        if (!pages) return;

        ref.current?.replaceChildren(pages[0]);
        setStatus("");
      } catch {
        if (!cancelled) setStatus("Picture unavailable");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [template]);

  // Hidden from screen readers, which would read it as part of the choice's name.
  return (
    <span
      className="template-picture"
      style={{ aspectRatio: PICTURE_SHAPE }}
      aria-hidden
    >
      <span ref={ref} />
      {status}
    </span>
  );
}

function TemplatePicker() {
  const { template: current, templateChosen } = useResumeContext();
  const chooseTemplate = useChooseTemplate();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Closing goes back to the button that opened the picker. A first visit had
  // none, so it starts at the first field.
  useEffect(() => {
    headingRef.current?.focus();

    return () =>
      (
        document.getElementById(templateChosen ? "change-template" : "first-name") ??
        // On a phone, "Change Template" is gone with the list it was in.
        document.getElementById("menu-button")
      )?.focus();
  }, [templateChosen]);

  return (
    <section className="template-picker" aria-labelledby="template-picker-heading">
      <p className="app-name">RESU.ME</p>
      <h1 ref={headingRef} id="template-picker-heading" tabIndex={-1}>
        Choose a Template
      </h1>
      <p className="picker-lead">
        {templateChosen
          ? `Your content stays the same in every Template. To go back, choose ${current.name} again.`
          : "Each one shows the Sample resume. You can choose again later with Change Template."}
      </p>
      <ul className="template-list">
        {TEMPLATES.map(template => {
          const isCurrent = templateChosen && template.id === current.id;

          return (
            <li key={template.id}>
              <button
                type="button"
                className="template-choice"
                aria-current={isCurrent || undefined}
                onClick={() => chooseTemplate(template)}
              >
                <TemplatePicture template={template} />
                <span className="template-name">
                  {template.name}
                  {isCurrent ? (
                    <span className="template-current" aria-hidden>
                      Current
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default TemplatePicker;
