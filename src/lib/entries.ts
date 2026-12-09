import { useResumeContext } from "@/ResumeContext";
import type { Resume } from "@/types";

type ResumeListSection = {
  [K in keyof Resume]: Resume[K] extends Array<unknown> ? K : never;
}[keyof Resume];

type ResumeEntry<K extends ResumeListSection> =
  Resume[K] extends Array<infer Entry> ? Entry : never;

/**
 * The add/remove-Entry pattern shared by every repeatable Section in a Form.
 */
export function useEntries<K extends ResumeListSection>(
  section: K,
  createEntry: () => ResumeEntry<K>
) {
  const { resume, updateSection } = useResumeContext();
  const entries = resume[section] as ResumeEntry<K>[];

  function updateEntries(
    update: (current: ResumeEntry<K>[]) => ResumeEntry<K>[]
  ) {
    updateSection(
      section,
      update as unknown as (current: Resume[K]) => Resume[K]
    );
  }

  function addEntry() {
    updateEntries(current => [...current, createEntry()]);
  }

  function removeEntry(index: number) {
    updateEntries(current =>
      current.filter((_, entryIndex) => entryIndex !== index)
    );
  }

  return { entries, updateEntries, addEntry, removeEntry };
}
