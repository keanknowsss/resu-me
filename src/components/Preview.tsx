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
      // offsetHeight, so that a zoomed Page's sideways scrollbar doesn't change the fit.
      const next = {
        width: pane.clientWidth - paddingInline,
        height: pane.offsetHeight - paddingBlock,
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

/**
 * Notes what is at the centre of `pane`, and returns how to scroll it back there once the Pages
 * in `host` are resized. Padding and gaps don't scale, so it is measured from a Page.
 */
function holdCentre(pane: Element, host: Element) {
  const box = pane.getBoundingClientRect();
  const x = box.left + pane.clientWidth / 2;
  const y = box.top + pane.clientHeight / 2;
  const pages = [...host.children];
  const at = pages.findIndex(page => page.getBoundingClientRect().bottom >= y);
  const index = at < 0 ? pages.length - 1 : at;

  if (index < 0) return null;

  const before = pages[index].getBoundingClientRect();
  const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
  const across = clamp((x - before.left) / before.width);
  const down = clamp((y - before.top) / before.height);
  const beyondX = x - before.left - across * before.width;
  const beyondY = y - before.top - down * before.height;

  return () => {
    const after = host.children[index]?.getBoundingClientRect();

    if (!after) return;

    pane.scrollBy(
      after.left + across * after.width + beyondX - x,
      after.top + down * after.height + beyondY - y
    );
  };
}

/** Sizes a drawing made at one Zoom for another, until it is redrawn. */
function resizeTo(canvas: HTMLCanvasElement, zoom: number) {
  const ratio = zoom / Number(canvas.dataset.zoom);

  if (ratio === 1) return;

  canvas.style.width = `${parseFloat(canvas.style.width) * ratio}px`;
  canvas.style.height = `${parseFloat(canvas.style.height) * ratio}px`;
  canvas.dataset.zoom = String(zoom);
}

/** `fitWidth` lets a Page fill the width however tall that makes it. `zoom` is a percentage. */
function Preview({ fitWidth = false, zoom }: { fitWidth?: boolean, zoom: number }) {
  const { resume, template } = useResumeContext();
  const { ref: paneRef, size } = usePaneSize();
  const pagesRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef(0);
  const shownZoomRef = useRef(zoom);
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
            {
              width: (size.width * zoom) / 100,
              height: fitWidth ? Infinity : (size.height * zoom) / 100,
            },
            isStale
          );

          if (!rendered) return;

          for (const canvas of rendered) canvas.dataset.zoom = String(zoom);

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
  }, [resume, template, size.width, size.height, fitWidth, zoom]);

  useLayoutEffect(() => {
    const host = pagesRef.current;
    const pane = paneRef.current?.parentElement;

    if (!host || !pane) return;

    // Only a change of Zoom moves the scroll position, never a redraw.
    const restoreCentre = shownZoomRef.current === zoom ? null : holdCentre(pane, host);
    shownZoomRef.current = zoom;

    // A drawing can arrive with a newer Zoom than it was made at.
    for (const canvas of pages) resizeTo(canvas, zoom);

    host.replaceChildren(
      ...pages.map((canvas, index) => {
        const page = document.createElement("div");

        page.className = "preview-page";
        page.dataset.page = String(index + 1);
        page.appendChild(canvas);

        return page;
      })
    );
    restoreCentre?.();
  }, [pages, zoom, paneRef]);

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
