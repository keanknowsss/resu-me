import { beforeEach, describe, expect, it } from "vitest";
import { sampleResume } from "@/constants/init";
import { classic } from "@/document/classic";
import { slate } from "@/document/slate";
import { loadResume } from "@/lib/autosave";
import { createBulletedDescription, createDescription } from "@/lib/description";
import { FIELD_NAMES, TEMPLATES, unshownContent } from "@/lib/template";
import { makeResume } from "@/test/factories";
import type { FormName, Resume } from "@/types";

const blankStrength = { title: "", description: "" };
const blankCertification = { name: "", issuer: "", year: "" };

describe("unshownContent", () => {
  beforeEach(() => localStorage.clear());

  it("names each filled Section and field the Template lacks, in Menu order", () => {
    const resume = makeResume({
      achievements: [{}],
      certifications: [{}],
      strengths: [{}],
      projects: [{}],
    });

    expect(unshownContent(resume, slate)).toEqual([
      "Project Role",
      "Strengths",
      "Certifications",
      "Achievements",
    ]);
    expect(unshownContent(resume, classic)).toEqual([]);
  });

  it("names Skill categories in Classic only when a Skill has one", () => {
    const uncategorised = makeResume({ skills: [{ label: "Git" }] });
    const categorised = makeResume({ skills: [{ label: "PHP", category: "Backend" }] });

    expect(unshownContent(uncategorised, classic)).toEqual([]);
    expect(unshownContent(categorised, classic)).toEqual(["Skill categories"]);
  });

  it("names Languages in Classic only when one is filled", () => {
    const blank = makeResume({ languages: [{ name: " ", proficiency: "" }] });
    const filled = makeResume({ languages: [{}] });

    expect(unshownContent(blank, classic)).toEqual([]);
    expect(unshownContent(filled, classic)).toEqual(["Languages"]);
    expect(unshownContent(filled, slate)).toEqual([]);
  });

  it("names additional Websites in Classic only when one is filled", () => {
    const blank = makeResume({ personalInfo: { additionalWebsites: ["", "  "] } });
    const filled = makeResume({ personalInfo: { additionalWebsites: ["github.com/ada"] } });

    expect(unshownContent(blank, classic)).toEqual([]);
    expect(unshownContent(filled, classic)).toEqual(["Additional Websites"]);
    expect(unshownContent(filled, slate)).toEqual([]);
  });

  it("names a Section when any field of any Entry is filled", () => {
    const resume = makeResume({
      certifications: [blankCertification, { ...blankCertification, year: "2020" }],
    });

    expect(unshownContent(resume, slate)).toEqual(["Certifications"]);
  });

  it("names nothing for blank Entries, whitespace or booleans", () => {
    const resume = makeResume({
      strengths: [blankStrength, { title: "  ", description: "\n\t" }],
      certifications: [blankCertification],
      projects: [{ role: "   ", isCurrent: true }],
    });

    expect(unshownContent(resume, slate)).toEqual([]);
  });

  it("counts a Description only when it has text", () => {
    const sections = { ...slate.sections };
    delete sections.projects;
    const unshown = (description: Resume["projects"][number]["description"]) =>
      unshownContent(
        makeResume({
          projects: [{ title: "", role: "", startDate: "", endDate: "", description }],
        }),
        { ...slate, sections }
      );

    expect(unshown(createDescription("  "))).toEqual([]);
    expect(unshown(createBulletedDescription([]))).toEqual([]);
    expect(unshown(createDescription("Built it."))).toEqual(["Projects"]);
  });

  it("names nothing while the Resume is the Sample resume", () => {
    expect(unshownContent(structuredClone(sampleResume), slate)).toEqual([]);
  });

  it("knows the Sample resume after it is saved and restored", () => {
    localStorage.setItem("resu-me:resume:v1", JSON.stringify(sampleResume));

    expect(unshownContent(loadResume()!, slate)).toEqual([]);
  });

  it("names only what the user changed of the Sample resume", () => {
    const { personalInfo, strengths, projects } = sampleResume;
    const unshown = (changes: Partial<Resume>) =>
      unshownContent({ ...sampleResume, ...changes }, slate);

    expect(unshown({ personalInfo: { ...personalInfo, firstName: "Jane" } })).toEqual([]);
    expect(unshown({ strengths: [{ ...strengths[0], title: "Mentoring" }] })).toEqual([
      "Strengths",
    ]);
    expect(unshown({ projects: [{ ...projects[0], title: "Relaunch" }, ...projects.slice(1)] }))
      .toEqual([]);
    expect(unshown({ projects: [{ ...projects[0], role: "Owner" }] })).toEqual(["Project Role"]);
    // Removing sample Entries or adding a blank one fills in nothing.
    expect(unshown({ projects: projects.slice(1), strengths: [...strengths.slice(1), blankStrength] }))
      .toEqual([]);
    expect(
      unshownContent({ ...sampleResume, skills: sampleResume.skills.slice(1) }, classic)
    ).toEqual([]);
  });

  it("has a name for every field that one Template uses and another leaves out", () => {
    const unnamed = TEMPLATES.flatMap(one =>
      TEMPLATES.flatMap(other =>
        (Object.keys(one.sections) as FormName[]).flatMap(section => {
          const fields: readonly string[] | undefined = other.sections[section];
          const names: Partial<Record<string, string>> = FIELD_NAMES[section] ?? {};
          if (!fields) return [];

          return (one.sections[section] as readonly string[])
            .filter(field => !fields.includes(field) && !names[field])
            .map(field => `${section}.${field}`);
        })
      )
    );

    expect(unnamed).toEqual([]);
  });
});
