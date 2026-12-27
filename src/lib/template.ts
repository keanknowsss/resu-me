import { sampleResume } from "@/constants/init";
import { accent } from "@/document/accent";
import { classic } from "@/document/classic";
import { slate } from "@/document/slate";
import { descriptionHasText } from "@/lib/description";
import { isRecord } from "@/lib/utils";
import { useResumeContext } from "@/ResumeContext";
import type { Description, FormName, Resume, SectionField, Template } from "@/types";

const STORAGE_KEY = "resu-me:template:v1";

/** Every Template, in the order the picker shows them. */
export const TEMPLATES: Template[] = [classic, slate, accent];

/** What the Menu calls each Section, in Menu order. */
export const SECTION_NAMES: Record<FormName, string> = {
  personalInfo: "Personal Information",
  workExperience: "Work Experience",
  education: "Educational Background",
  projects: "Projects",
  strengths: "Strengths",
  certifications: "Certifications",
  skills: "Skills",
  languages: "Languages",
  achievements: "Achievements",
};

/** A name for each field that one Template uses and another leaves out. */
export const FIELD_NAMES: {
  [K in FormName]?: Partial<Record<SectionField<K>, string>>;
} = {
  personalInfo: { additionalWebsites: "Additional Websites" },
  projects: { role: "Project Role" },
  skills: { category: "Skill categories" },
};

// Booleans such as `isCurrent` are not content.
function isFilled(value: unknown): boolean {
  if (typeof value === "string") return value.trim() !== "";
  if (Array.isArray(value)) return value.some(isFilled);
  if (!isRecord(value)) return false;
  if (value.type === "doc") return descriptionHasText(value as Description);

  return Object.values(value).some(isFilled);
}

// Sorted keys, because a restored Resume has its factories' key order.
const serialise = (resume: Resume) =>
  JSON.stringify(resume, (_, value: unknown) =>
    isRecord(value) ? Object.fromEntries(Object.entries(value).sort()) : value
  );

const serialisedSample = serialise(sampleResume);

/** The names of the filled Sections and fields a Template doesn't show. Nothing
 * for the Sample resume, which isn't the user's content. */
export function unshownContent(resume: Resume, { sections }: Template): string[] {
  if (serialise(resume) === serialisedSample) return [];

  return (Object.keys(SECTION_NAMES) as FormName[]).flatMap(section => {
    const fields: readonly string[] | undefined = sections[section];

    if (!fields) return isFilled(resume[section]) ? [SECTION_NAMES[section]] : [];

    const entries = ([resume[section]].flat() as unknown[]).filter(isRecord);
    const names: Partial<Record<string, string>> = FIELD_NAMES[section] ?? {};

    return Object.entries(names).flatMap(([field, name]) =>
      !fields.includes(field) && entries.some(entry => isFilled(entry[field]))
        ? [name!]
        : []
    );
  });
}

/** The saved choice, or null when there is none that is still a Template. */
export function loadTemplate(): Template | null {
  try {
    const id = window.localStorage.getItem(STORAGE_KEY);

    return TEMPLATES.find(template => template.id === id) ?? null;
  } catch {
    return null;
  }
}

function saveTemplate({ id }: Template) {
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // The choice still holds for this visit.
  }
}

/** Returns the way to choose a Template, which also saves the choice. */
export function useChooseTemplate() {
  const { chooseTemplate } = useResumeContext();

  return (template: Template) => {
    saveTemplate(template);
    chooseTemplate(template);
  };
}

/** Returns a check for whether the Template in use has a field, so a Form can leave it out. */
export function useTemplateFields<K extends keyof Resume>(section: K) {
  const { template } = useResumeContext();
  const fields: ReadonlyArray<SectionField<K>> = template.sections[section] ?? [];

  return (field: SectionField<K>) => fields.includes(field);
}
