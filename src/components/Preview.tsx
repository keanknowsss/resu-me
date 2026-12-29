import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { drawResumePages } from "@/document/drawResumePages";
import { useResumeContext } from "@/ResumeContext";

const DEBOUNCE_MS = 250;

type Size = {
  width: number;
  height: number;
};

function paddingOf(element: Element) {
  const style = getComputedStyle(element);
  const sum = (one: string, other: string) => (parseFloat(one) || 0) + (parseFloat(other) || 0);

  return {
    paddingInline: sum(style.paddingLeft, style.paddingRight),
    paddingBlock: sum(style.paddingTop, style.paddingBottom),
  };
}

function usePaneSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) return;

    const pane = element.parentElement ?? element;
    const measure = () => {
      const { paddingInline, paddingBlock } = paddingOf(element);
      // The room for a Page, inside the Preview's own padding.
      const next = {
        width: pane.clientWidth - paddingInline,
        height: pane.clientHeight - paddingBlock,
      };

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

/** `fitWidth` lets a Page fill the width however tall that makes it. */
function Preview({ fitWidth = false }: { fitWidth?: boolean }) {
  const { resume, template } = useResumeContext();
  const { ref: paneRef, size } = usePaneSize();
  const pagesRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef(0);
  const [pages, setPages] = useState<HTMLCanvasElement[]>([]);
  const [revision, setRevision] = useState(0);
  const [rendering, setRendering] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (size.width <= 0 || size.height <= 0) return;

    const request = (requestRef.current += 1);
    let cancelled = false;
    const isStale = () => cancelled || request !== requestRef.current;
    const timeout = window.setTimeout(() => {
      void (async () => {
        try {
          const rendered = await drawResumePages(
            resume,
            template,
            { width: size.width, height: fitWidth ? Infinity : size.height },
            isStale
          );

          if (!rendered) return;

          setPages(rendered);
          setRevision(value => value + 1);
          setError(null);
        } catch (cause) {
          if (isStale()) return;

          setError(cause instanceof Error ? cause.message : "The Preview could not be drawn.");
        } finally {
          if (!isStale()) setRendering(false);
        }
      })();
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [resume, template, size.width, size.height, fitWidth]);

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
          {rendering ? (
            "Rendering Preview…"
          ) : error ? (
            <>
              <FontAwesomeIcon icon={faTriangleExclamation} aria-hidden />
              Preview unavailable: {error}
              <span>Your content is not affected.</span>
            </>
          ) : null}
        </p>
      )}
      <div ref={pagesRef} className="preview-pages" />
    </div>
  );
}

export default Preview;
