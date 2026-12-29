// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderResumePdf } from "@/document/renderResumePdf";
import { TEMPLATES } from "@/lib/template";
import { makeResume } from "@/test/factories";
import { extractPdfText } from "@/test/pdfText";
import type { PartialResume } from "@/test/factories";

const textOf = async (resume: PartialResume, template: (typeof TEMPLATES)[number]) =>
  (await extractPdfText(await renderResumePdf(makeResume(resume), template))).text;

/** One Entry in each Section that has dates, each with its own years. */
const entries = (
  dates: Array<[string, string]>,
  isCurrent = false
): PartialResume => {
  const [work, education, project] = dates.map(([startDate, endDate]) => ({
    startDate,
    endDate,
    isCurrent,
  }));

  return { workExperience: [work], education: [education], projects: [project] };
};

describe.each(TEMPLATES)("$name's dates", template => {
  it("leaves out an End Date before its Start Date", async () => {
    const text = await textOf(
      entries([
        ["2020-03-01", "2008-04-01"],
        ["2015-05-01", "2009-06-01"],
        ["2017-07-01", "2007-08-01"],
      ]),
      template
    );

    // The Start Date stands alone, even for Slate's Education, which shows an end by itself.
    for (const start of ["2020", "2015", "2017"]) expect(text).toContain(start);
    expect(text).not.toMatch(/200[789]/);
    expect(text).not.toContain("Present");
  });

  it("keeps an End Date that equals its Start Date", async () => {
    const text = await textOf(
      entries([
        ["2020-03-01", "2020-03-01"],
        ["2015-05-01", "2015-05-01"],
        ["2017-07-01", "2017-07-01"],
      ]),
      template
    );

    // Slate and Accent date a finished Education by its end alone.
    expect(text.match(/2020/g)).toHaveLength(2);
    expect(text.match(/2017/g)).toHaveLength(2);
    expect(text).toContain("2015");
  });

  it("shows a Current role as Present, whatever End Date it kept", async () => {
    const text = await textOf(
      entries(
        [
          ["2020-03-01", "2008-04-01"],
          ["2015-05-01", ""],
          ["2017-07-01", ""],
        ],
        true
      ),
      template
    );

    expect(text.match(/Present/g)).toHaveLength(3);
    expect(text).not.toContain("2008");
  });
});
