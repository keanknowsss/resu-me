import { useResumeContext } from "@/ResumeContext";
import type { Resume, SectionField } from "@/types";

/** Returns a check for whether the Template in use has a field, so a Form can leave it out. */
export function useTemplateFields<K extends keyof Resume>(section: K) {
  const { template } = useResumeContext();
  const fields: ReadonlyArray<SectionField<K>> = template.sections[section] ?? [];

  return (field: SectionField<K>) => fields.includes(field);
}
