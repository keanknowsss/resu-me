import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useResumeContext } from "@/ResumeContext";

const DEBOUNCE_MS = 250;
const PANE_PADDING = 48;

type Size = {
  width: number;
  height: number;
};

function usePaneSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) return;

    const pane = element.parentElement ?? element;
    const measure = () => {
      const next = { width: pane.clientWidth, height: pane.clientHeight };

      setSize(current =>
        current.width === next.width && current.height === next.height
          ? current
          : next
      );
    };

    measure();

    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(measure);
    observer.observe(pane);

    return () => observer.disconnect();
  }, []);

  return { ref, size };
}

function Preview() {
  const { resume, template } = useResumeContext();
  const { ref: paneRef, size } = usePaneSize();
  const pagesRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef(0);
  const [pages, setPages] = useState<HTMLCanvasElement[]>([]);
  const [revision, setRevision] = useState(0);
  const [rendering, setRendering] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!size.width || !size.height) return;

    const request = (requestRef.current += 1);
    let cancelled = false;
    const timeout = window.setTimeout(() => {
      void (async () => {
        try {
          const [{ renderResumePdf }, { renderPdfPages, previewScale }] =
            await Promise.all([
              import("@/document/renderResumePdf"),
              import("@/document/renderPdfPages"),
            ]);
          const bytes = await renderResumePdf(resume, template);

          if (cancelled || request !== requestRef.current) return;

          const scale = previewScale(
            {
              width: size.width - PANE_PADDING,
              height: size.height - PANE_PADDING,
            },
            template.pageSize
          );
          const rendered = await renderPdfPages(bytes, scale);

          if (cancelled || request !== requestRef.current) return;

          setPages(rendered);
          setRevision(value => value + 1);
          setError(null);
        } catch (cause) {
          if (cancelled || request !== requestRef.current) return;

          setError(cause instanceof Error ? cause.message : "The Preview could not be drawn.");
        } finally {
          if (!cancelled && request === requestRef.current) setRendering(false);
        }
      })();
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [resume, template, size.width, size.height]);

  useLayoutEffect(() => {
    const host = pagesRef.current;

    if (!host) return;

    host.replaceChildren(
      ...pages.map((canvas, index) => {
        const page = document.createElement("div");

        page.className = "preview-page";
        page.dataset.page = String(index + 1);
        page.appendChild(canvas);

        return page;
      })
    );
  }, [pages]);

  return (
    <div
      ref={paneRef}
      className="preview"
      aria-label="Resume Preview"
      data-render-revision={revision}
      data-page-count={pages.length}
    >
      {pages.length === 0 && (
        <p className="preview-status">
          {rendering ? "Rendering Preview…" : error ? `Preview unavailable: ${error}` : ""}
        </p>
      )}
      <div ref={pagesRef} className="preview-pages" />
    </div>
  );
}

export default Preview;
