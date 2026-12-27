# 2. One react-pdf Template drives both the Preview and the Export

- **Date:** 2026-12-07
- **Status:** Accepted, amended by [ADR 0003](0003-one-resume-shared-by-all-templates.md)

> **Amended 2026-12-27:** there will be more than one Template, each with its own document and Page
> size. "Once" below now means once per Template: the same document still produces the Preview and the
> Export. Where this record says Letter or Rubik, it describes the first Template, Classic.

## Context

The MVP must Export the resume as a PDF that applicant tracking systems can read: a real text
layer, extracted in reading order, with embedded fonts. The PDF must look like the Preview, and the
Preview must show the resume's real Pages so the user sees what they will export. The Template is
two-column, so a resume flows onto a second Page when one is not enough.

## Decision

- Build the Template **once**, in `@react-pdf/renderer`. The same document produces the Preview and
  the Export.
- Show the Preview by **drawing each Page of the generated PDF to a canvas with `pdfjs-dist`**, not by
  embedding the browser's PDF viewer.
- The Export is a direct file download, named `<First>-<Last>-Resume.pdf` (falling back to
  `Resume.pdf`), not the browser's print dialog.
- Prove ATS readability with a Vitest test that generates the PDF, extracts its text with
  `pdfjs-dist`, and asserts every field is present in header, left column, right column order.

## Considered options

- **Browser print (`window.print()`) of the HTML Preview.** Produces a good, even tagged, text layer
  and keeps Tailwind, but the user has to drive a print dialog. HTML pagination would also have to be
  built by hand to show real Pages in the Preview. Rejected in favour of a library-driven download.
- **HTML Preview plus a separate react-pdf Export.** Two Templates that must be kept looking alike by
  hand forever. Rejected.
- **`html2canvas` + jsPDF.** Rasterises the page, so there is no text layer and the PDF is not ATS
  readable. Rejected.
- **Browser PDF viewer in an `<iframe>` for the Preview.** Shows a toolbar, flashes on every redraw,
  differs across Chromium, Firefox and WebKit, and iOS Safari shows only the first Page. Rejected.

## Consequences

- The Template leaves Tailwind and the em-based `r-*` utilities for react-pdf style objects. The
  `calc(1vh)` scaling trick no longer applies: the PDF has fixed Letter dimensions and the canvas is
  scaled to fit the pane.
- react-pdf breaks Pages itself, so pagination comes from the library rather than from app code.
- The Preview updates after a short pause in typing rather than on each keystroke.
- react-pdf does not produce a tagged PDF. ATS parsers read the text layer, not tags, so this is
  accepted.
- The two-column Template remains the main ATS risk, since parsers that read by position can
  interleave columns. react-pdf writes the left column before the right, which reduces the risk.
- Rubik must be bundled as TTF files and registered with react-pdf. Remote Google Fonts are not used
  in the PDF.
- Component tests can no longer inspect the Preview's DOM for resume text. Preview assertions move to
  the extracted PDF text. ADR 0001's geometry specs, which locate `.paper`, must be rewritten against
  the canvas Pages.
- `resume.html` stays in the repository as the visual reference for the Template.
