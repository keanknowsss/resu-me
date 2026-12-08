import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { TextItem } from "pdfjs-dist/types/src/display/api";

export type ExtractedPdf = {
  text: string;
  pageCount: number;
};

/**
 * Reads back the PDF text layer in content order, the way an ATS parser does.
 */
export async function extractPdfText(bytes: Uint8Array): Promise<ExtractedPdf> {
  const loadingTask = getDocument({ data: bytes });
  const document = await loadingTask.promise;
  const pageCount = document.numPages;
  const pages: string[] = [];

  try {
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      let text = "";

      for (const item of content.items) {
        if (!isTextItem(item)) continue;

        text += item.str;
        text += item.hasEOL ? "\n" : " ";
      }

      pages.push(text.replace(/[ \t]+/g, " ").trim());
      page.cleanup();
    }
  } finally {
    await loadingTask.destroy();
  }

  return {
    text: pages.join("\n\n").replace(/\s+/g, " ").trim(),
    pageCount,
  };
}

function isTextItem(item: unknown): item is TextItem {
  return typeof item === "object" && item !== null && "str" in item;
}
