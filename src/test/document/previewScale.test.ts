import { expect, it, vi } from "vitest";
import { previewScale } from "@/document/renderPdfPages";

// jsdom lacks the canvas APIs pdf.js needs to load.
vi.mock("pdfjs-dist", () => ({ GlobalWorkerOptions: {}, getDocument: vi.fn() }));

it("fits the Template's Page to the pane, by its tighter side", () => {
  const pane = { width: 600, height: 800 };

  expect(previewScale(pane, { width: 300, height: 800 })).toBe(1);
  expect(previewScale(pane, { width: 300, height: 200 })).toBe(2);
});
