import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = workerSrc;

const PAGE_WIDTH_POINTS = 612;
const PAGE_HEIGHT_POINTS = 792;

export type PreviewSize = {
  width: number;
  height: number;
};

export function previewScale({ width, height }: PreviewSize) {
  const scale = Math.min(width / PAGE_WIDTH_POINTS, height / PAGE_HEIGHT_POINTS);

  return Math.max(scale, 0.1);
}

/**
 * Draws every Page of the PDF to its own canvas. The canvases are built off
 * the document so the caller can swap them in only once they are all ready.
 */
export async function renderPdfPages(
  bytes: Uint8Array,
  scale: number
): Promise<HTMLCanvasElement[]> {
  const loadingTask = getDocument({ data: bytes });
  const document = await loadingTask.promise;
  const outputScale = window.devicePixelRatio || 1;
  const canvases: HTMLCanvasElement[] = [];

  try {
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const viewport = page.getViewport({ scale });
      const canvas = window.document.createElement("canvas");

      canvas.width = Math.floor(viewport.width * outputScale);
      canvas.height = Math.floor(viewport.height * outputScale);
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;
      canvas.dataset.page = String(pageNumber);
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `Resume Page ${pageNumber}`);

      await page.render({
        canvas,
        viewport,
        transform:
          outputScale === 1 ? undefined : [outputScale, 0, 0, outputScale, 0, 0],
      }).promise;

      canvases.push(canvas);
    }
  } finally {
    await loadingTask.destroy();
  }

  return canvases;
}
