import { sampleResume } from "@/constants/init";
import { accent } from "@/document/accent";
import { classic } from "@/document/classic";
import { slate } from "@/document/slate";
import { descriptionHasText } from "@/lib/description";
import { isRecord } from "@/lib/utils";
import { useResumeContext } from "@/ResumeContext";
import type { Notice } from "@/ResumeContext";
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
export function isFilled(value: unknown): boolean {
  if (typeof value === "string") return value.trim() !== "";
  if (Array.isArray(value)) return value.some(isFilled);
  if (!isRecord(value)) return false;
  if (value.type === "doc") return descriptionHasText(value as Description);

  return Object.values(value).some(isFilled);
}

// Sorted keys, because a restored Resume has its factories' key order.
const serialise = (content: unknown) =>
  JSON.stringify(content, (_, value: unknown) =>
    isRecord(value) ? Object.fromEntries(Object.entries(value).sort()) : value
  );

/** Whether any item is filled and not one of the Sample resume's. */
function hasUsersOwn(items: unknown[], sampleItems: unknown[]) {
  const samples = new Set(sampleItems.map(serialise));

  return items.some(item => isFilled(item) && !samples.has(serialise(item)));
}

/** The names of the Sections and fields a Template doesn't show, of those the
 * user has filled themselves. */
export function unshownContent(resume: Resume, { sections }: Template): string[] {
  return (Object.keys(SECTION_NAMES) as FormName[]).flatMap(section => {
    const fields: readonly string[] | undefined = sections[section];
    const [entries, samples] = [resume, sampleResume].map(
      content => [content[section]].flat() as Array<Record<string, unknown>>
    );

    if (!fields) return hasUsersOwn(entries, samples) ? [SECTION_NAMES[section]] : [];

    const names: Partial<Record<string, string>> = FIELD_NAMES[section] ?? {};

    return Object.entries(names).flatMap(([field, name]) =>
      !fields.includes(field) &&
      hasUsersOwn(entries.map(entry => entry[field]), samples.map(entry => entry[field]))
        ? [name!]
        : []
    );
  });
}

/** What a change of Template newly hides of the user's own content, or null. */
function hiddenNotice(resume: Resume, from: Template, to: Template): Notice | null {
  const before = unshownContent(resume, from);
  const hidden = unshownContent(resume, to).filter(name => !before.includes(name));

  if (hidden.length === 0) return null;

  return {
    message: `Not shown in ${to.name}: ${hidden.join(", ")}. Your content is still saved.`,
    undoable: false,
    lasting: true,
  };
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

/** Returns the way to choose a Template, which also saves the choice and tells
 * the user what the change hides. */
export function useChooseTemplate() {
  const { resume, template: current, chooseTemplate } = useResumeContext();

  return (template: Template) => {
    saveTemplate(template);
    chooseTemplate(template, hiddenNotice(resume, current, template));
  };
}

/** Returns a check for whether the Template in use has a field, so a Form can leave it out. */
export function useTemplateFields<K extends keyof Resume>(section: K) {
  const { template } = useResumeContext();
  const fields: ReadonlyArray<SectionField<K>> = template.sections[section] ?? [];

  return (field: SectionField<K>) => fields.includes(field);
}
