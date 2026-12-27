import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { TextItem } from "pdfjs-dist/types/src/display/api";
import type { PageSize } from "@/types";

export type ExtractedPdf = {
  text: string;
  pageCount: number;
  /** The size of every Page, in points. */
  pageSizes: PageSize[];
};

export type PositionedPdfText = {
  text: string;
  left: number;
  right: number;
  baseline: number;
  /** The number of the Page it is on, from 1. */
  page: number;
  /** The embedded font's name, such as "AAAAAA+Rubik-Italic". The prefix tells
   * the upright weights apart, whose files all have the same name. */
  font: string;
};

/**
 * Reads back the PDF text layer in content order, the way an ATS parser does.
 */
export async function extractPdfText(bytes: Uint8Array): Promise<ExtractedPdf> {
  const loadingTask = getDocument({ data: bytes });
  const document = await loadingTask.promise;
  const pageCount = document.numPages;
  const pages: string[] = [];
  const pageSizes: ExtractedPdf["pageSizes"] = [];

  try {
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      const { width, height } = page.getViewport({ scale: 1 });
      let text = "";

      for (const item of content.items) {
        if (!isTextItem(item)) continue;

        text += item.str;
        text += item.hasEOL ? "\n" : " ";
      }

      pageSizes.push({ width, height });
      pages.push(text.replace(/[ \t]+/g, " ").trim());
      page.cleanup();
    }
  } finally {
    await loadingTask.destroy();
  }

  return {
    text: pages.join("\n\n").replace(/\s+/g, " ").trim(),
    pageCount,
    pageSizes,
  };
}

/**
 * Reads back the PDF text layer with the geometry of every run, so tests can
 * assert where the Template puts things.
 */
export async function extractPdfTextItems(bytes: Uint8Array): Promise<PositionedPdfText[]> {
  const loadingTask = getDocument({ data: bytes, fontExtraProperties: true });
  const document = await loadingTask.promise;
  const items: PositionedPdfText[] = [];

  try {
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      // Reading the operators is what loads the fonts.
      await page.getOperatorList();

      for (const item of content.items) {
        if (!isTextItem(item) || !item.str.trim()) continue;

        const left = item.transform[4];

        items.push({
          text: item.str,
          left,
          right: left + item.width,
          baseline: item.transform[5],
          page: pageNumber,
          font: page.commonObjs.get(item.fontName).name,
        });
      }

      page.cleanup();
    }
  } finally {
    await loadingTask.destroy();
  }

  return items;
}

function isTextItem(item: unknown): item is TextItem {
  return typeof item === "object" && item !== null && "str" in item;
}
