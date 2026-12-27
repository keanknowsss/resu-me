import { useEffect, useRef, useState } from "react";
import { drawResumePages } from "@/document/drawResumePages";
import { TEMPLATES, unshownContent, useChooseTemplate } from "@/lib/template";
import { useResumeContext } from "@/ResumeContext";
import type { Template } from "@/types";

const PICTURE_WIDTH = 280;

/** The first Page of the user's Resume in one Template. */
function TemplatePicture({ template }: { template: Template }) {
  const { resume } = useResumeContext();
  const ref = useRef<HTMLSpanElement>(null);
  const [status, setStatus] = useState("Drawing…");
  const { width, height } = template.pageSize;

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const pages = await drawResumePages(
          resume,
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
  }, [resume, template]);

  // Hidden from screen readers, which would read it as part of the choice's name.
  return (
    <span
      className="template-picture"
      style={{ width: PICTURE_WIDTH, aspectRatio: `${width} / ${height}` }}
      aria-hidden
    >
      <span ref={ref} />
      {status}
    </span>
  );
}

function TemplatePicker() {
  const { resume, template: current, templateChosen } = useResumeContext();
  const chooseTemplate = useChooseTemplate();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Closing goes back to the button that opened the picker. A first visit had
  // none, so it starts at the first field.
  useEffect(() => {
    headingRef.current?.focus();

    return () =>
      document
        .getElementById(templateChosen ? "change-template" : "first-name")
        ?.focus();
  }, [templateChosen]);

  return (
    <section className="template-picker" aria-labelledby="template-picker-heading">
      <h1
        ref={headingRef}
        id="template-picker-heading"
        tabIndex={-1}
        className="text-3xl font-semibold outline-none"
      >
        Choose a Template
      </h1>
      <ul className="template-list">
        {TEMPLATES.map(template => {
          const isCurrent = templateChosen && template.id === current.id;
          const unshown = unshownContent(resume, template);

          return (
            <li key={template.id}>
              <button
                type="button"
                className="template-choice"
                aria-current={isCurrent || undefined}
                onClick={() => chooseTemplate(template)}
              >
                <TemplatePicture template={template} />
                <span className="font-semibold">
                  {template.name}
                  {isCurrent ? (
                    <span className="template-current" aria-hidden>
                      Current
                    </span>
                  ) : null}
                </span>
                {unshown.length > 0 ? (
                  <>
                    {/* Parts the message from the name when both are read. */}{" "}
                    <span className="template-unshown">
                      Not shown in this Template: {unshown.join(", ")}
                    </span>
                  </>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default TemplatePicker;
