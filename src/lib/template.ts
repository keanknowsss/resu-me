import { classic } from "@/document/classic";
import { slate } from "@/document/slate";
import { useResumeContext } from "@/ResumeContext";
import type { Resume, SectionField, Template } from "@/types";

const STORAGE_KEY = "resu-me:template:v1";

/** Every Template, in the order the picker shows them. */
export const TEMPLATES: Template[] = [classic, slate];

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
