// @vitest-environment node
import { describe, expect, it } from "vitest";
import { sampleResume } from "@/constants/init";
import { classic } from "@/document/classic";
import { renderResumePdf } from "@/document/renderResumePdf";
import { createBulletedDescription, createDescription } from "@/lib/description";
import { formatProjectDateRange } from "@/lib/project";
import { makeResume, textRun as text } from "@/test/factories";
import { extractPdfText, extractPdfTextItems } from "@/test/pdfText";
import type { PositionedPdfText } from "@/test/pdfText";
import type { Description, Project, Resume, Template } from "@/types";

async function readPdf(resume: Resume, template: Template = classic) {
  return extractPdfText(await renderResumePdf(resume, template));
}

function findText(items: PositionedPdfText[], text: string) {
  const item = items.find(candidate => candidate.text === text);

  if (!item) {
    throw new Error(`"${text}" is missing from the PDF text layer`);
  }

  return item;
}

/** Every run of text in a Description, in reading order. */
const textsOf = ({ content }: Description) =>
  content
    .flatMap(block =>
      block.type === "paragraph" ? [block] : block.content.flatMap(item => item.content)
    )
    .flatMap(paragraph => paragraph.content?.map(run => run.text) ?? []);

const readProjectItems = async (project: Partial<Project>) =>
  extractPdfTextItems(
    await renderResumePdf(
      makeResume({ personalInfo: { summary: "" }, projects: [project] }),
      classic
    )
  );

describe("Resume document", () => {
  it("draws Classic on Letter Pages", async () => {
    const { pageSizes } = await readPdf(makeResume());

    expect(pageSizes).toEqual([{ width: 612, height: 792 }]);
  });

  it("draws every Page in the size its Template sets", async () => {
    const { pageSizes } = await readPdf(sampleResume, {
      ...classic,
      pageSize: { width: 500, height: 700 },
    });

    expect(pageSizes.length).toBeGreaterThan(1);
    for (const size of pageSizes) expect(size).toEqual({ width: 500, height: 700 });
  });

  it("puts a short resume on one Page and a long resume on two", async () => {
    const short = await readPdf(makeResume());
    const long = await readPdf(
      makeResume({
        personalInfo: {
          summary:
            "Engineering leader with a long record of building resilient platforms and teams.",
        },
        workExperience: Array.from({ length: 8 }, (_, index) => ({
          jobTitle: `Engineering Manager ${index + 1}`,
          employer: `Northwind Systems ${index + 1}`,
          startDate: "2015-01-01",
          endDate: "2020-01-01",
          description: createBulletedDescription(
            [
              "Led a platform organization through a multi-year migration.",
              "Built the hiring plan and mentored engineers across two teams.",
              "Owned reliability targets and the incident review process.",
              "Partnered with product on the quarterly roadmap.",
            ],
            "Reduced deployment time from hours to minutes across the organization."
          ),
        })),
      })
    );

    expect(short.pageCount).toBe(1);
    expect(long.pageCount).toBe(2);
  });

  const lines = (count: number) =>
    Array.from({ length: count }, (_, index) => `Line ${index + 1}`);

  it.each(["workExperience", "education", "projects"] as const)(
    "loses nothing of an Entry taller than a Page: %s",
    async section => {
      for (const [kind, description, count] of [
        ["one paragraph", createDescription(lines(300).join(". ")), 300],
        ["blank lines", createDescription(lines(90).join("\n\n")), 90],
        ["bullets", createBulletedDescription(lines(90)), 90],
      ] as const) {
        const items = await extractPdfTextItems(
          await renderResumePdf(makeResume({ [section]: [{}, { description }] }), classic)
        );
        const content = items.map(item => item.text).join(" ").replace(/\s+/g, " ");

        expect(content.match(/Line \d+/g), kind).toEqual(lines(count));
        for (const item of items) expect(item.baseline, item.text).toBeGreaterThan(20);
      }
    }
  );

  it("loses no line of an Achievement or a Strength taller than a Page", async () => {
    const description = lines(90).join("\n");

    for (const section of ["achievements", "strengths"] as const) {
      const { text: content } = await readPdf(makeResume({ [section]: [{ description }] }));

      expect(content.match(/Line \d+/g), section).toEqual(lines(90));
    }
  });

  it("keeps a Section heading with its first Entry, wherever the Page ends", async () => {
    const resume = makeResume({
      education: [{}],
      projects: [{ title: "First project" }],
      strengths: [{}],
      achievements: [{ award: "First award", description: "Long. ".repeat(60) }],
    });

    for (let height = 300; height <= 460; height += 8) {
      const items = await extractPdfTextItems(
        await renderResumePdf(resume, { ...classic, pageSize: { width: 612, height } })
      );

      for (const [heading, entry] of [
        ["PROJECTS", "First project"],
        ["ACHIEVEMENTS", "First award"],
      ]) {
        expect(findText(items, heading).page, `${heading}, ${height}pt high`).toBe(
          findText(items, entry).page
        );
      }
    }
  });

  it("does not split an ordinary Entry", async () => {
    const duty = "Led a platform organization through a multi-year migration of its services.";
    const resume = makeResume({
      workExperience: [
        { description: createBulletedDescription(lines(20)) },
        { jobTitle: "Ordinary", description: createBulletedDescription([...Array(12).fill(duty), "Last"]) },
      ],
    });

    for (let height = 700; height <= 800; height += 20) {
      const items = await extractPdfTextItems(
        await renderResumePdf(resume, { ...classic, pageSize: { width: 612, height } })
      );

      expect(findText(items, "Last").page, `${height}pt high`).toBe(
        findText(items, "Ordinary").page
      );
    }
  });

  it("doesn't show the additional Websites", async () => {
    const resume = makeResume({ personalInfo: { additionalWebsites: ["github.com/ada"] } });

    const { text } = await extractPdfText(await renderResumePdf(resume, classic));

    expect(text).toContain("ada.example.com");
    expect(text).not.toContain("github.com/ada");
  });

  it("leaves empty fields and empty Sections out of the text layer", async () => {
    const { text, pageCount } = await readPdf(
      makeResume({
        personalInfo: {
          firstName: "",
          middleName: "",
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
            description: createBulletedDescription(["", "   "]),
          },
        ],
        education: [
          {
            program: "",
            institution: "",
            location: "",
            startDate: "",
            endDate: "",
            description: createDescription("   "),
          },
        ],
      })
    );

    expect(pageCount).toBe(1);
    expect(text).toBe("");
  });

  it("omits empty fields from a partly filled resume", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: {
          middleName: "",
          jobTitle: "",
          email: "",
          contactNumber: "",
          location: "",
          linkedIn: "",
          website: "",
          summary: "",
        },
        workExperience: [],
      })
    );

    expect(text).toBe("ADA LOVELACE");
  });

  it("capitalises the name regardless of how it was typed", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: {
          firstName: "ada",
          middleName: "king",
          lastName: "lovelace",
          jobTitle: "",
          email: "",
          contactNumber: "",
          location: "",
          linkedIn: "",
          website: "",
          summary: "",
        },
        workExperience: [],
      })
    );

    expect(text).toBe("ADA KING LOVELACE");
  });

  it("shows Present and no end date for a Current role", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: { summary: "" },
        workExperience: [
          {
            jobTitle: "Staff Engineer",
            employer: "Northwind Systems",
            startDate: "2020-05-01",
            endDate: "2023-01-01",
            isCurrent: true,
            description: createDescription(),
          },
        ],
      })
    );

    expect(text).toContain("2020 - Present");
    expect(text).not.toContain("2023");
  });

  it("shows Education year ranges and leaves empty fields out", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: { summary: "" },
        education: [
          {
            program: "M.A. in Communication Management",
            institution: "University of Southern California",
            location: "",
            startDate: "2008-09-01",
            endDate: "2010-05-01",
            description: createDescription(),
          },
        ],
      })
    );

    expect(text.toUpperCase()).toContain("EDUCATION");
    expect(text).toContain("M.A. in Communication Management");
    expect(text).toContain("University of Southern California");
    expect(text).toContain("2008 - 2010");
    expect(text).not.toContain("Present");
  });

  it("shows Present and no end date while the person is still studying", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: { summary: "" },
        education: [
          {
            program: "PhD in Computer Science",
            institution: "University of Cambridge",
            startDate: "2020-09-01",
            endDate: "2024-06-01",
            isCurrent: true,
            description: createDescription(),
          },
        ],
      })
    );

    expect(text).toContain("2020 - Present");
    expect(text).not.toContain("2024");
  });

  it("leaves the Education Section out when there are no Entries", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: { summary: "" },
        workExperience: [
          {
            jobTitle: "Staff Engineer",
            employer: "Northwind Systems",
            startDate: "2020-05-01",
            endDate: "2023-01-01",
            description: createDescription(),
          },
        ],
        education: [],
      })
    );

    expect(text).toContain("Staff Engineer");
    expect(text.toLowerCase()).not.toContain("education");
  });

  it("stacks the Education date above the location and right-aligns them", async () => {
    const items = await extractPdfTextItems(
      await renderResumePdf(
        makeResume({
          personalInfo: { summary: "" },
          education: [
            {
              program: "M.A. in Communication Management",
              institution: "University of Southern California",
              location: "Los Angeles, California",
              startDate: "2008-09-01",
              endDate: "2010-05-01",
            },
          ],
        }),
        classic
      )
    );
    const date = findText(items, "2008 - 2010");
    const location = findText(items, "Los Angeles, California");

    // resume.html lays the meta out as a column with the date on top.
    expect(date.baseline).toBeGreaterThan(location.baseline);
    // Both lines end flush with the right edge of the column.
    expect(Math.abs(date.right - location.right)).toBeLessThan(0.5);
  });

  it("shows Projects with month and year dates, and Present while current", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: { summary: "" },
        workExperience: [],
        education: [],
        projects: [
          {
            title: "North America Product Launch Campaign",
            role: "Campaign Lead",
            startDate: "2022-01-01",
            endDate: "2022-11-01",
            description: createDescription(
              "Directed the integrated launch of a flagship SaaS platform."
            ),
          },
          {
            title: "Executive Thought Leadership Program",
            role: "Program Director",
            startDate: "2023-03-01",
            endDate: "",
            isCurrent: true,
            description: createDescription(
              "Built a repeatable thought-leadership engine for C-suite clients."
            ),
          },
        ],
      })
    );

    expect(text).toContain("PROJECTS");
    expect(text).toContain("North America Product Launch Campaign");
    expect(text).toContain("Campaign Lead");
    expect(text).toContain("Jan 2022 - Nov 2022");
    expect(text).toContain("Executive Thought Leadership Program");
    expect(text).toContain("Program Director");
    expect(text).toContain("Mar 2023 - Present");
  });

  it("leaves the Projects Section out when there are no Entries", async () => {
    const { text } = await readPdf(
      makeResume({
        personalInfo: { summary: "" },
        workExperience: [
          {
            jobTitle: "Staff Engineer",
            employer: "Northwind Systems",
            startDate: "2020-05-01",
            endDate: "2023-01-01",
            description: createDescription(),
          },
        ],
        education: [],
        projects: [],
      })
    );

    expect(text).toContain("Staff Engineer");
    expect(text.toLowerCase()).not.toContain("projects");
  });

  it("right-aligns the Project date beside its title", async () => {
    const items = await extractPdfTextItems(
      await renderResumePdf(
        makeResume({
          personalInfo: { summary: "" },
          workExperience: [],
          education: [],
          projects: [
            {
              title: "Product Launch Campaign",
              role: "Campaign Lead",
              startDate: "2022-01-01",
              endDate: "2022-11-01",
              description: createDescription(),
            },
          ],
        }),
        classic
      )
    );
    const title = findText(items, "Product Launch Campaign");
    const date = findText(items, "Jan 2022 - Nov 2022");

    // resume.html puts the title and date on one line, title left, date right.
    expect(Math.abs(date.baseline - title.baseline)).toBeLessThan(1);
    expect(date.right).toBeGreaterThan(title.right);
  });

  it("wraps a long Project title clear of the date", async () => {
    const items = await extractPdfTextItems(
      await renderResumePdf(
        makeResume({
          personalInfo: { summary: "" },
          workExperience: [],
          education: [],
          projects: [
            {
              title:
                "North America Product Launch Campaign Across Every Single Region And Market Worldwide Forever",
              role: "Campaign Lead",
              startDate: "2022-01-01",
              endDate: "2022-11-01",
              description: createDescription(),
            },
          ],
        }),
        classic
      )
    );
    const title =
      "North America Product Launch Campaign Across Every Single Region And Market Worldwide Forever";
    const date = findText(items, "Jan 2022 - Nov 2022");
    const titleLines = items.filter(item => title.includes(item.text));

    expect(titleLines.length).toBeGreaterThan(1);
    for (const line of titleLines) {
      expect(line.right).toBeLessThan(date.left);
    }

    // resume.html aligns the date with the first line of the title.
    const firstLine = titleLines.reduce((top, line) =>
      line.baseline > top.baseline ? line : top
    );

    expect(Math.abs(date.baseline - firstLine.baseline)).toBeLessThan(1);
  });

  it("draws a Project Description's bold, italic and bullets in reading order", async () => {
    const items = await readProjectItems({
      description: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              text("Plain words, "),
              text("bold words, ", "bold"),
              text("italic words, ", "italic"),
              text("both at once.", "bold", "italic"),
            ],
          },
          {
            type: "bulletList",
            content: [
              { type: "listItem", content: [{ type: "paragraph", content: [text("First bullet")] }] },
              { type: "listItem", content: [{ type: "paragraph", content: [text("Second bullet", "bold")] }] },
            ],
          },
          { type: "paragraph", content: [text("After the bullets")] },
        ],
      },
    });
    const start = items.findIndex(item => item.text.startsWith("Plain words"));
    const regular = findText(items, "Lead Engineer").font;
    const bold = findText(items, "Difference Engine").font;

    expect(bold).not.toBe(regular);
    expect(
      items.slice(start).map(item => [item.text.trim(), item.font])
    ).toEqual([
      ["Plain words,", regular],
      ["bold words,", bold],
      ["italic words,", expect.stringMatching(/Rubik-Italic$/)],
      ["both at once.", expect.stringMatching(/Rubik-BoldItalic$/)],
      ["•", regular],
      ["First bullet", regular],
      ["•", regular],
      ["Second bullet", bold],
      ["After the bullets", regular],
    ]);
  });

  it("counts a Description with no visible text as empty", async () => {
    const invisible: Description = {
      type: "doc",
      content: [
        { type: "paragraph", content: [text("  \u00a0", "bold")] },
        { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph" }] }] },
      ],
    };
    const { text: pdfText } = await readPdf(
      makeResume({
        personalInfo: { summary: "" },
        projects: [{ title: "", role: "", startDate: "", endDate: "", description: invisible }],
      })
    );

    expect(pdfText).not.toContain("PROJECTS");
    expect(pdfText).not.toContain("•");
  });

  it("leaves empty bullets out and keeps a blank line between paragraphs", async () => {
    const { content: lines } = createDescription("Above\n\nBelow");
    const bullet = (...content: ReturnType<typeof text>[]) => ({
      type: "listItem" as const,
      content: [{ type: "paragraph" as const, content }],
    });
    const items = await readProjectItems({
      description: {
        type: "doc",
        content: [...lines, { type: "bulletList", content: [bullet(), bullet(text("Filled"))] }],
      },
    });
    const gap = findText(items, "Above").baseline - findText(items, "Below").baseline;

    // Two lines of 1.15em text at 1.2, as in resume.html.
    expect(gap).toBeCloseTo(2 * 1.2 * 1.15 * 7.2, 0);
    expect(items.filter(item => item.text === "•")).toHaveLength(1);
  });

  it.each([
    ["work experience", "workExperience"],
    ["Education", "education"],
  ] as const)("draws a %s Description with its bullets and formatting", async (_, section) => {
    const items = await extractPdfTextItems(
      await renderResumePdf(
        makeResume({
          personalInfo: { summary: "" },
          [section]: [
            {
              description: {
                type: "doc",
                content: [
                  ...createBulletedDescription(["First duty"]).content,
                  { type: "paragraph", content: [text("A result", "italic")] },
                ],
              },
            },
          ],
        }),
        classic
      )
    );
    const start = items.findIndex(item => item.text === "•");

    expect(items.slice(start).map(item => item.text)).toEqual(["•", "First duty", "A result"]);
    expect(findText(items, "A result").font).toMatch(/Rubik-Italic$/);
  });

  it("renders Strengths with numbered badges 1 to 3", async () => {
    const { text } = await readPdf(
      makeResume({
        strengths: [
          {
            title: "Strategic Communications",
            description: "Turns business goals into clear narratives.",
          },
          {
            title: "Media & Analyst Relations",
            description: "Builds trust with tier-one press and analysts.",
          },
          {
            title: "Crisis & Issues Management",
            description: "Protects reputation under pressure.",
          },
        ],
      })
    );

    expect(text).toContain("STRENGTHS");
    const items = [
      "1",
      "Strategic Communications",
      "Turns business goals into clear narratives.",
      "2",
      "Media & Analyst Relations",
      "Builds trust with tier-one press and analysts.",
      "3",
      "Crisis & Issues Management",
      "Protects reputation under pressure.",
    ];

    let previousIndex = text.indexOf("STRENGTHS");
    for (const item of items) {
      const index = text.indexOf(item, previousIndex + 1);
      expect(index, `"${item}" should appear after STRENGTHS`).toBeGreaterThan(
        previousIndex
      );
      previousIndex = index;
    }
  });

  it("hides Strengths when there are zero entries or only blank entries", async () => {
    const empty = await readPdf(makeResume({ strengths: [] }));
    expect(empty.text).not.toContain("STRENGTHS");

    const blank = await readPdf(
      makeResume({ strengths: [{ title: "", description: "" }] })
    );
    expect(blank.text).not.toContain("STRENGTHS");
  });

  it("breaks the Sample resume's bullets into the same lines as before", async () => {
    const items = await extractPdfTextItems(await renderResumePdf(sampleResume, classic));
    const lines = items.map(item => item.text);

    expect(lines).toEqual(
      expect.arrayContaining([
        "Grew share of voice 34% in twelve months through an integrated launch, analyst",
        "and executive-visibility program.",
        "Built a channel measurement model that lifted employee engagement scores by",
      ])
    );
  });

  it("wraps a long bullet inside its column", async () => {
    const items = await readProjectItems({
      title: "",
      role: "",
      startDate: "",
      endDate: "",
      description: createBulletedDescription(["Delivered results ".repeat(40).trim()]),
    });
    const lines = items.filter(item => item.text.includes("results"));

    expect(lines.length).toBeGreaterThan(1);
    // The column's right edge. Its padding is not kept clear, as before.
    for (const line of lines) expect(line.right).toBeLessThanOrEqual(362.2);
  });

  it("extracts the Sample resume in header, left column, right column order", async () => {
    const { text } = await readPdf(sampleResume);
    const { personalInfo, workExperience, education, projects, strengths } =
      sampleResume;
    const [first, second, third] = workExperience;
    const name = `${personalInfo.firstName} ${personalInfo.lastName}`;
    const educationFields = education.flatMap(entry => [
      entry.program,
      entry.institution,
      `${entry.startDate.substring(0, 4)} - ${entry.endDate.substring(0, 4)}`,
      entry.location ?? "",
      ...textsOf(entry.description),
    ]);
    const projectFields = projects.flatMap(entry => [
      entry.title,
      formatProjectDateRange(entry.startDate, entry.endDate, entry.isCurrent),
      entry.role,
      ...textsOf(entry.description),
    ]);
    const strengthFields = strengths.flatMap((entry, index) => [
      String(index + 1),
      entry.title,
      entry.description,
    ]);
    const fields = [
      name.toUpperCase(),
      personalInfo.jobTitle,
      personalInfo.contactNumber,
      personalInfo.email,
      personalInfo.linkedIn,
      personalInfo.location,
      personalInfo.website,
      personalInfo.summary,
      first.jobTitle,
      first.employer,
      "2019 - 2023",
      first.location ?? "",
      ...textsOf(first.description),
      second.jobTitle,
      second.employer,
      "2014 - 2019",
      second.location ?? "",
      ...textsOf(second.description),
      third.jobTitle,
      third.employer,
      "2010 - 2014",
      third.location ?? "",
      ...textsOf(third.description),
      ...educationFields,
      ...projectFields,
    ];

    let previousIndex = -1;

    for (const field of fields) {
      const index = text.indexOf(field, previousIndex + 1);

      expect(index, `"${field}" should be in the text layer`).toBeGreaterThanOrEqual(0);
      expect(index, `"${field}" should follow the previous field`).toBeGreaterThan(
        previousIndex
      );
      previousIndex = index;
    }

    let strengthIndex = text.indexOf("STRENGTHS");
    expect(strengthIndex).toBeGreaterThan(text.indexOf(personalInfo.summary));

    for (const field of strengthFields) {
      const index = text.indexOf(field, strengthIndex + 1);

      expect(index, `"${field}" should be in the text layer`).toBeGreaterThanOrEqual(0);
      expect(index, `"${field}" should follow the previous strength field`).toBeGreaterThan(
        strengthIndex
      );
      strengthIndex = index;
    }

    const certificationFields = sampleResume.certifications.flatMap(entry => [
      entry.name,
      entry.year,
      entry.issuer,
    ]);
    let certificationIndex = text.indexOf("CERTIFICATIONS");
    expect(certificationIndex).toBeGreaterThan(strengthIndex);

    for (const field of certificationFields) {
      const index = text.indexOf(field, certificationIndex + 1);

      expect(index, `"${field}" should be in the text layer`).toBeGreaterThanOrEqual(0);
      expect(
        index,
        `"${field}" should follow the previous certification field`
      ).toBeGreaterThan(certificationIndex);
      certificationIndex = index;
    }

    const skillsIndex = text.indexOf("SKILLS");
    expect(skillsIndex).toBeGreaterThan(certificationIndex);

    const achievementFields = sampleResume.achievements.flatMap(entry => [
      entry.award,
      entry.description,
    ]);
    let achievementIndex = text.indexOf("ACHIEVEMENTS");
    expect(achievementIndex).toBeGreaterThan(skillsIndex);

    for (const field of achievementFields) {
      const index = text.indexOf(field, achievementIndex + 1);

      expect(index, `"${field}" should be in the text layer`).toBeGreaterThanOrEqual(0);
      expect(
        index,
        `"${field}" should follow the previous achievement field`
      ).toBeGreaterThan(achievementIndex);
      achievementIndex = index;
    }
  });

  it("renders Certifications with name, year and issuer", async () => {
    const { text } = await readPdf(
      makeResume({
        certifications: [
          {
            name: "Accreditation in Public Relations (APR)",
            issuer: "Public Relations Society of America",
            year: "2016",
          },
          {
            name: "Google Analytics Certification",
            issuer: "Google",
            year: "2021",
          },
        ],
      })
    );

    expect(text).toContain("CERTIFICATIONS");
    const items = [
      "Accreditation in Public Relations (APR)",
      "2016",
      "Public Relations Society of America",
      "Google Analytics Certification",
      "2021",
      "Google",
    ];

    let previousIndex = text.indexOf("CERTIFICATIONS");
    for (const item of items) {
      const index = text.indexOf(item, previousIndex + 1);
      expect(index, `"${item}" should appear after CERTIFICATIONS`).toBeGreaterThan(
        previousIndex
      );
      previousIndex = index;
    }
  });

  it("hides Certifications when there are zero entries or only blank entries", async () => {
    const empty = await readPdf(makeResume({ certifications: [] }));
    expect(empty.text).not.toContain("CERTIFICATIONS");

    const blank = await readPdf(
      makeResume({ certifications: [{ name: "", issuer: "", year: "" }] })
    );
    expect(blank.text).not.toContain("CERTIFICATIONS");
  });

  it("renders Skills in order after Certifications", async () => {
    const { text } = await readPdf(
      makeResume({
        certifications: [
          {
            name: "Google Analytics Certification",
            issuer: "Google",
            year: "2021",
          },
        ],
        skills: sampleResume.skills,
      })
    );

    let previousIndex = text.indexOf("CERTIFICATIONS");
    expect(previousIndex).toBeGreaterThanOrEqual(0);

    for (const item of [
      "Google Analytics Certification",
      "SKILLS",
      ...sampleResume.skills.map(skill => skill.label),
    ]) {
      const index = text.indexOf(item, previousIndex + 1);
      expect(index, `"${item}" should appear after the previous item`).toBeGreaterThan(
        previousIndex
      );
      previousIndex = index;
    }
  });

  it("shows no Languages", async () => {
    const { text } = await extractPdfText(
      await renderResumePdf(makeResume({ languages: [{}] }), classic)
    );

    expect(text).not.toContain("Languages");
    expect(text).not.toContain("French");
  });

  it("shows every Skill and no category", async () => {
    const { text } = await readPdf(
      makeResume({
        skills: [{ label: "PHP", category: "Backend" }, { label: "Git" }],
      })
    );

    expect(text).toContain("PHP Git");
    expect(text).not.toContain("Backend");
  });

  it("hides Skills when there are zero entries or only blank entries", async () => {
    const empty = await readPdf(makeResume({ skills: [] }));
    expect(empty.text).not.toContain("SKILLS");

    const blank = await readPdf(makeResume({ skills: [{ label: "" }, { label: "   " }] }));
    expect(blank.text).not.toContain("SKILLS");
  });

  it("puts Achievements in the right column below Skills", async () => {
    const items = await extractPdfTextItems(
      await renderResumePdf(
        makeResume({
          personalInfo: { summary: "" },
          workExperience: [],
          education: [],
          projects: [],
          strengths: [],
          certifications: [],
          skills: [{ label: "Media Relations" }],
          achievements: [
            {
              award: "PRWeek Awards Finalist, 2022",
              description:
                "Recognized for a product launch campaign that reshaped category coverage.",
            },
          ],
        }),
        classic
      )
    );
    const skills = findText(items, "SKILLS");
    const achievements = findText(items, "ACHIEVEMENTS");
    const award = findText(items, "PRWeek Awards Finalist, 2022");

    // resume.html puts both Sections in the right column, Achievements last.
    expect(Math.abs(skills.left - achievements.left)).toBeLessThan(0.5);
    expect(achievements.baseline).toBeLessThan(skills.baseline);
    expect(award.left).toBeGreaterThanOrEqual(achievements.left);
    expect(award.baseline).toBeLessThan(achievements.baseline);
  });

  it("hides Achievements when there are zero entries or only blank entries", async () => {
    const empty = await readPdf(makeResume({ achievements: [] }));
    expect(empty.text).not.toContain("ACHIEVEMENTS");

    const blank = await readPdf(
      makeResume({ achievements: [{ award: "", description: "" }] })
    );
    expect(blank.text).not.toContain("ACHIEVEMENTS");
  });
});
