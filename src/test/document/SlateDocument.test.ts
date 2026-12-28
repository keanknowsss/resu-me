// @vitest-environment node
import { describe, expect, it } from "vitest";
import { sampleResume } from "@/constants/init";
import { accent } from "@/document/accent";
import { renderResumePdf } from "@/document/renderResumePdf";
import { slate } from "@/document/slate";
import { createBulletedDescription, createDescription } from "@/lib/description";
import { makeResume, textRun } from "@/test/factories";
import { extractPdfText, extractPdfTextItems } from "@/test/pdfText";
import type { PartialResume } from "@/test/factories";
import type { Description, Resume } from "@/types";

/** The dark column's width, in points, as in resume_2.html. */
const COLUMN = 216.05;

const readPdf = async (resume: Resume) =>
  extractPdfText(await renderResumePdf(resume, slate));

const readItems = async (resume: PartialResume) =>
  extractPdfTextItems(await renderResumePdf(makeResume(resume), slate));

/** Each text is in the PDF, after the one before it. */
function expectInOrder(text: string, texts: string[]) {
  let previous = -1;

  for (const expected of texts) {
    const index = text.indexOf(expected, previous + 1);

    expect(index, `"${expected}" should follow the text before it`).toBeGreaterThan(previous);
    previous = index;
  }
}

describe("Slate document", () => {
  it("draws every Page at A4", async () => {
    const { pageSizes } = await readPdf(sampleResume);

    for (const { width, height } of pageSizes) {
      expect(width).toBeCloseTo(595.28, 2);
      expect(height).toBeCloseTo(841.89, 2);
    }
  });

  it("reads the dark column first, then the main column, with the reference's headings and dates", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: { middleName: "King" },
        workExperience: [
          { startDate: "2023-11-01", endDate: "2026-02-01" },
          { jobTitle: "Staff Engineer", startDate: "2026-05-20", isCurrent: true },
        ],
        education: [{}],
        projects: [{ startDate: "2025-09-01", endDate: "2025-11-01" }],
        skills: [{ label: "Laravel" }, { label: " " }, { label: "PHP" }],
        languages: [{}],
      })
    );

    expectInOrder(text, [
      "ADA KING LOVELACE",
      "SOFTWARE ENGINEER",
      "London, UK",
      "+1 555 0100",
      "ada@example.com",
      "Portfolios and Profiles",
      "linkedin.com/in/ada",
      "ada.example.com",
      "Skills",
      "Laravel, PHP",
      "Languages",
      "French - Limited Working",
      "Test summary.",
      "Work History",
      "Senior Engineer",
      "Analytical Engines Ltd, London, UK",
      "November 2023 - February 2026",
      "Shipped the difference engine.",
      "Staff Engineer",
      "May 2026 - Present",
      "Education",
      "University of London, London, UK",
      "BSc Computer Science",
      "June 2018",
      "Projects",
      "Difference Engine",
      "(09/2025 - 11/2025)",
    ]);
    expect(text).not.toContain("September 2015");
  });

  it("keeps the job title as close under a short name as under a long one, as Accent does", async () => {
    const gap = async (middleName: string, template = slate) => {
      const resume = makeResume({ personalInfo: { middleName } });
      const items = await extractPdfTextItems(await renderResumePdf(resume, template));
      const baseline = (text: string) =>
        items.find(item => item.text.trim() === text)!.baseline;

      return baseline("LOVELACE") - baseline("SOFTWARE ENGINEER");
    };
    const reference = await gap("King");

    expect(await gap("")).toBeCloseTo(reference, 1);
    expect(Math.abs((await gap("", accent)) - reference)).toBeLessThan(0.5);
  });

  it("groups Skills by category, with a bold name and none for the uncategorised", async () => {
    const items = await readItems({
      skills: [
        { label: "PHP", category: "Backend" },
        { label: "Vue.js", category: "Frontend" },
        { label: "Git" },
        { label: "Laravel", category: "Backend" },
        { label: "Bruno" },
      ],
    });
    // The column's lines under the heading, each joined from its runs.
    const heading = items.find(item => item.text === "Skills")!;
    const below = items.filter(item => item.left < COLUMN && item.baseline < heading.baseline);
    const lines = [...new Set(below.map(item => item.baseline))].map(baseline => {
      const runs = below.filter(item => item.baseline === baseline);

      return { baseline, font: runs[0].font, text: runs.map(run => run.text).join("") };
    });

    expect(lines.map(item => [item.text, item.font.replace(/^.*\+/, "")])).toEqual([
      ["Git, Bruno", "IstokWeb-Regular"],
      ["Backend", "IstokWeb-Bold"],
      ["PHP, Laravel", "IstokWeb-Regular"],
      ["Frontend", "IstokWeb-Bold"],
      ["Vue.js", "IstokWeb-Regular"],
    ]);
    // A line, and between groups also resume_2.html's 8.03pt.
    const gaps = lines.slice(1).map((line, index) => lines[index].baseline - line.baseline);
    for (const [index, gap] of [19.05, 11.02, 19.05, 11.02].entries()) {
      expect(gaps[index]).toBeCloseTo(gap, 1);
    }
  });

  it("draws each Language on its own line, spaced as the reference", async () => {
    const items = await readItems({
      languages: [
        { name: " Tagalog ", proficiency: "B2" },
        { name: " ", proficiency: " " },
        { name: "", proficiency: "C1" },
        { name: "Cebuano", proficiency: "" },
      ],
    });
    const heading = items.find(item => item.text === "Languages")!;
    const lines = items.filter(item => item.left < COLUMN && item.baseline < heading.baseline);

    expect(lines.map(item => item.text)).toEqual(["Tagalog - B2", "C1", "Cebuano"]);
    // resume_2.html's 8.49pt, and a 12pt line after the first.
    expect(lines[0].baseline - lines[1].baseline).toBeCloseTo(8.49 + (11.02 + 12) / 2, 0);
    expect(lines[1].baseline - lines[2].baseline).toBeCloseTo(8.49 + 12, 1);
  });

  it.each([
    ["Skills", { skills: [{ label: "Git" }] }],
    ["the links", { skills: [] }],
    ["nothing", { skills: [], personalInfo: { linkedIn: "", website: "" } }],
  ])("places Languages below %s", async (_, resume) => {
    const items = await readItems({ ...resume, languages: [{}] });
    const column = items.filter(item => item.left < COLUMN);
    const heading = column.findIndex(item => item.text === "Languages");
    const gap = column[heading - 1].baseline - column[heading].baseline;

    expect(gap).toBeGreaterThan(30);
  });

  it("lists LinkedIn, Website and the additional Websites in order, without blank ones", async () => {
    const items = await readItems({
      personalInfo: {
        website: "  ",
        additionalWebsites: ["github.com/ada", "", "   ", "portfolio.example.com"],
      },
      skills: [],
    });
    const column = items.filter(item => item.left < COLUMN);
    const heading = column.findIndex(item => item.text === "Profiles");
    const links = column.slice(heading + 1).map(item => item.text.trim());

    expect(links.filter(text => text && text !== "•")).toEqual([
      "linkedin.com/in/ada",
      "github.com/ada",
      "portfolio.example.com",
    ]);
  });

  it("leaves out what Slate doesn't use", async () => {
    const { text } = await readPdf(
      makeResume({
        projects: [{}],
        strengths: [{}],
        certifications: [{}],
        achievements: [{}],
      })
    );

    for (const hidden of [
      "Lead Engineer",
      "Systems Thinking",
      "Certified Systems Architect",
      "Engineer of the Year",
    ]) {
      expect(text).not.toContain(hidden);
    }
  });

  it("leaves empty fields, empty Sections and a Project with only a Role out", async () => {
    const { text, pageCount } = await readPdf(
      makeResume({
        personalInfo: {
          firstName: "",
          lastName: "",
          jobTitle: "",
          email: "",
          contactNumber: "",
          location: "",
          linkedIn: "",
          website: "",
          summary: "",
        },
        workExperience: [
          {
            jobTitle: "",
            employer: "",
            location: "",
            startDate: "",
            endDate: "",
            description: createDescription(),
          },
        ],
        projects: [{ title: "", startDate: "", endDate: "", description: createDescription() }],
        skills: [{ label: " " }],
        languages: [{ name: " ", proficiency: "" }],
      })
    );

    expect(pageCount).toBe(1);
    expect(text).toBe("");
  });

  it("draws a Description's bold, italic and bullets in reading order", async () => {
    const items = await readItems({
      projects: [
        {
          description: {
            type: "doc",
            content: [
              {
                type: "paragraph",
                content: [
                  textRun("Plain, "),
                  textRun("bold, ", "bold"),
                  textRun("italic, ", "italic"),
                  textRun("both.", "bold", "italic"),
                ],
              },
              ...createBulletedDescription(["A bullet"]).content,
            ],
          },
        },
      ],
    });
    const start = items.findIndex(item => item.text.startsWith("Plain"));

    expect(
      items.slice(start).map(item => [item.text.trim(), item.font.replace(/^.*\+/, "")])
    ).toEqual([
      ["Plain,", "IstokWeb-Regular"],
      ["bold,", "IstokWeb-Bold"],
      ["italic,", "IstokWeb-Italic"],
      ["both.", "IstokWeb-BoldItalic"],
      ["•", "IstokWeb-Regular"],
      ["A bullet", "IstokWeb-Regular"],
    ]);
  });

  it("flows long content onto more Pages, each column keeping to itself", async () => {
    const items = await readItems({
      personalInfo: {
        email: "alexandria.montgomery-featherstonehaugh@engineering.example.com",
        linkedIn: "linkedin.com/in/alexandria-montgomery-featherstonehaugh-1234567890",
      },
      workExperience: Array.from({ length: 12 }, (_, index) => ({
        jobTitle: `Engineering Manager ${index + 1}`,
        description: createBulletedDescription(
          Array(4).fill("Led a platform organization through a multi-year migration of services.")
        ),
      })),
      skills: Array.from({ length: 30 }, (_, index) => ({ label: `Skill number ${index + 1}` })),
    });
    const sidebar = items.filter(item => item.left < COLUMN);
    const main = items.filter(item => item.left >= COLUMN);

    for (const item of sidebar) expect(item.right, item.text).toBeLessThanOrEqual(COLUMN);
    for (const item of main) expect(item.right, item.text).toBeLessThanOrEqual(595.28);
    expect(items.map(item => item.text)).toContain("Engineering Manager 12");

    const { pageCount } = await readPdf(
      makeResume({
        workExperience: Array.from({ length: 12 }, () => ({
          description: createBulletedDescription(Array(4).fill("Migrated a service.")),
        })),
      })
    );
    expect(pageCount).toBeGreaterThan(1);
  });

  it("starts Work History on the first Page however nearly the Section fills it", async () => {
    const resume = makeResume({
      workExperience: [
        { jobTitle: "First", description: createDescription() },
        { jobTitle: "Second", description: createDescription(Array(20).fill("Line").join("\n")) },
      ],
      education: [{}],
    });

    // Small steps, so that at some height the Section ends just short of the foot.
    for (let height = 400; height <= 480; height += 4) {
      const items = await extractPdfTextItems(
        await renderResumePdf(resume, { ...slate, pageSize: { ...slate.pageSize, height } })
      );
      const [summary, heading] = ["Test summary.", "Work History"].map(
        text => items.find(item => item.text === text)!.baseline
      );

      // A heading moved to the next Page sits about as high as the Summary.
      expect(summary - heading, `${height}pt high`).toBeGreaterThan(20);
    }
  });

  /** `count` numbered lines, as paragraphs or as bullets. */
  const numbered = (kind: "paragraphs" | "bullets", count: number) => {
    const lines = Array.from({ length: count }, (_, index) => `Line ${index + 1}`);

    return kind === "bullets"
      ? createBulletedDescription(lines)
      : createDescription(lines.join("\n"));
  };

  it.each([
    ["paragraphs", 70, "first"],
    ["paragraphs", 70, "second"],
    ["paragraphs", 90, "first"],
    ["paragraphs", 90, "second"],
    ["bullets", 90, "first"],
    ["bullets", 90, "second"],
    ["bullets", 150, "first"],
    ["bullets", 150, "second"],
  ] as const)(
    "loses no line of an Entry taller than a Page: %s, %i of them, as the %s Entry",
    async (kind, count, position) => {
      const tall = { jobTitle: "Tall", description: numbered(kind, count) };
      const items = await readItems({
        workExperience:
          position === "first" ? [tall] : [{ jobTitle: "Short" }, tall],
      });
      const lines = items.filter(item => /^Line \d+$/.test(item.text));

      expect(lines.map(item => item.text)).toEqual(
        Array.from({ length: count }, (_, index) => `Line ${index + 1}`)
      );
      // Lines on one Page go down it, each clear of the one above.
      for (const [index, line] of lines.entries()) {
        const above = lines[index - 1];

        if (above?.page === line.page) {
          expect(above.baseline - line.baseline, line.text).toBeGreaterThan(9);
        }
        expect(line.baseline, line.text).toBeGreaterThan(30);
      }

      const find = (text: string) => items.find(item => item.text === text)!;
      const start = position === "first" ? find("Work History") : find("Tall");

      expect(find("Tall").page).toBe(start.page);
      expect(lines[0].page).toBe(start.page);
    }
  );

  it("loses no line of a tall Entry with blank lines between its paragraphs", async () => {
    const lines = Array.from({ length: 70 }, (_, index) => `Line ${index + 1}`);
    const items = await readItems({
      workExperience: [{ description: createDescription(lines.join("\n\n")) }],
    });

    expect(items.map(item => item.text).filter(text => /^Line \d+$/.test(text))).toEqual(lines);
  });

  /** The same Resume on Pages of many heights, so a Page ends at many places in it. */
  async function atEveryHeight(
    resume: PartialResume,
    check: (find: (text: string) => { page: number }, height: number) => void
  ) {
    for (let height = 400; height <= 520; height += 8) {
      const items = await extractPdfTextItems(
        await renderResumePdf(makeResume(resume), {
          ...slate,
          pageSize: { ...slate.pageSize, height },
        })
      );

      check(text => items.find(item => item.text === text)!, height);
    }
  }

  it("keeps a heading with the start of an Entry taller than a Page", async () => {
    await atEveryHeight(
      {
        workExperience: [{ description: numbered("paragraphs", 14) }],
        education: [
          {
            program: "Program",
            description: createBulletedDescription(
              Array.from({ length: 90 }, (_, index) => `Duty ${index + 1}`)
            ),
          },
        ],
      },
      (find, height) => {
        const { page } = find("Education");

        expect([find("Program").page, find("Duty 1").page], `${height}pt high`).toEqual([
          page,
          page,
        ]);
      }
    );
  });

  it("does not split an ordinary Entry", async () => {
    const description: Description = createBulletedDescription(
      Array.from({ length: 6 }, (_, index) => `Duty ${index + 1}`)
    );

    await atEveryHeight(
      {
        workExperience: [
          { description: numbered("paragraphs", 14) },
          { jobTitle: "Ordinary", description },
        ],
      },
      (find, height) => {
        expect(find("Duty 6").page, `${height}pt high`).toBe(find("Ordinary").page);
      }
    );
  });

  it("wraps a long web address inside the main column, wherever it is typed", async () => {
    const url = `https://example.com/${"averylongpathsegment".repeat(6)}`;
    expect(url).toHaveLength(140);

    const items = await readItems({
      personalInfo: {
        firstName: "",
        lastName: "",
        jobTitle: "",
        email: "",
        contactNumber: "",
        location: "",
        linkedIn: "",
        website: "",
        summary: url,
      },
      workExperience: [
        {
          jobTitle: url,
          employer: url,
          location: "",
          description: createBulletedDescription([url], url),
        },
      ],
      education: [{ program: url, institution: url, location: "" }],
      projects: [{ title: url, description: createDescription() }],
    });

    for (const item of items) {
      expect(item.right, item.text).toBeLessThanOrEqual(595.28 - 29.5);
    }
    // Summary, job title, employer, bullet, paragraph, program, institution, title.
    expect(items.map(item => item.text).join("").replace(/\s/g, "").split(url)).toHaveLength(9);
  });

  // The breaks a browser makes in resume_2.html. They need our patch of
  // @react-pdf/textkit: without it, lines are squeezed to hold one more word.
  it("wraps lines where the reference does", async () => {
    const items = await readItems({
      workExperience: [
        {
          employer: "Eternal Plans Inc.",
          location: "Pasig, Metro Manila, Philippines",
          description: createBulletedDescription([
            "Implement Stripe Connect seller onboarding and buyer payment workflows, including payment method management, checkout processing, and failed-payment handling.",
            "Implemented user authentication, content management, and database-driven functionality.",
          ]),
        },
      ],
      skills: ["PHP", "Laravel", "Node.js", "Express.js", "REST API Development"].map(label => ({
        label,
      })),
    });
    const lines = items.map(item => item.text.trim());

    expect(lines).toEqual(
      expect.arrayContaining([
        "Eternal Plans Inc., Pasig, Metro",
        "Manila, Philippines",
        "Implement Stripe Connect seller onboarding and buyer payment",
        "workflows, including payment method management, checkout processing,",
        "and failed-payment handling.",
        "Implemented user authentication, content management, and database-",
        "driven functionality.",
        // The kerning in "PHP" makes it an item of its own.
        ", Laravel, Node.js, Express.js,",
        "REST API Development",
      ])
    );
  });

  it("keeps punctuation with the bold word it follows", async () => {
    // Each start puts the end of the bold word at another place on the line.
    for (let letters = 1; letters <= 24; letters += 1) {
      const items = await readItems({
        projects: [
          {
            description: {
              type: "doc",
              content: [
                {
                  type: "paragraph",
                  content: [
                    textRun(`${"n".repeat(letters)} built the whole reporting service for our team with (`),
                    textRun("PostgreSQL", "bold"),
                    textRun("), and others"),
                  ],
                },
              ],
            },
          },
        ],
      });
      const main = items.filter(item => item.left > COLUMN);
      const bold = main.find(item => item.text.includes("PostgreSQL"))!;
      const line = main.filter(item => item.baseline === bold.baseline).map(item => item.text);

      expect(line.join("")).toMatch(/\(\s*PostgreSQL\s*\),/);
    }
  });

  it("doesn't end the Summary with a line of one word", async () => {
    const lastLine = async (summary: string) => {
      const items = await readItems({ personalInfo: { summary } });

      return items.filter(item => item.left > COLUMN).at(-1)!.text.trim();
    };
    const line = "Experienced in complex business workflows, third-party integrations,";

    expect(await lastLine(`${line} automated testing`)).toBe("automated testing");
    expect(await lastLine(`${line} testing.`)).toBe("integrations, testing.");
    expect(await lastLine(`${line} testing. `)).toBe("integrations, testing.");
    expect(await lastLine("Tester.")).toBe("Tester.");
  });

  it("shows the end date of an Entry that has no start date", async () => {
    const { text } = await readPdf(
      makeResume({
        workExperience: [{ startDate: "", endDate: "2026-02-01" }],
        projects: [{ startDate: "", endDate: "2025-11-01" }],
      })
    );

    expect(text).toContain("February 2026");
    expect(text).toContain("(11/2025)");
  });
});
