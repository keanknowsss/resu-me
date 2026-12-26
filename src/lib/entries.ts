import { useResumeContext } from "@/ResumeContext";
import type { ActionSource } from "@/ResumeContext";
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
    update: (current: ResumeEntry<K>[]) => ResumeEntry<K>[],
    action?: ActionSource
  ) {
    updateSection(
      section,
      update as unknown as (current: Resume[K]) => Resume[K],
      action
    );
  }

  function addEntry() {
    updateEntries(current => [...current, createEntry()], { field: null });
  }

  function removeEntry(index: number) {
    updateEntries(
      current => current.filter((_, entryIndex) => entryIndex !== index),
      { field: null }
    );
  }

  return { entries, updateEntries, addEntry, removeEntry };
}
