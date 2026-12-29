import { useResumeContext } from "@/ResumeContext";
import type { ActionSource } from "@/ResumeContext";
import type { Resume } from "@/types";

type ResumeListSection = {
  [K in keyof Resume]: Resume[K] extends Array<unknown> ? K : never;
}[keyof Resume];

type ResumeEntry<K extends ResumeListSection> =
  Resume[K] extends Array<infer Entry> ? Entry : never;

export const addedNotice = (kind: string) => ({
  message: `Added ${kind}`,
  undoable: false,
});

export const removedNotice = (kind: string) => ({
  message: `${kind[0].toUpperCase()}${kind.slice(1)} removed`,
  undoable: true,
});

const ENTRY_KINDS: Record<ResumeListSection, string> = {
  workExperience: "work experience",
  education: "education",
  projects: "project",
  strengths: "strength",
  certifications: "certification",
  skills: "skill",
  languages: "language",
  achievements: "achievement",
};

/**
 * The add/remove-Entry pattern shared by every repeatable Section in a Form.
 */
export function useEntries<K extends ResumeListSection>(
  section: K,
  createEntry: () => ResumeEntry<K>
) {
  const { resume, updateSection, openEntries, setOpenEntry } = useResumeContext();
  const entries = resume[section] as ResumeEntry<K>[];
  // Only the Sections that fold their Entries read this.
  const { [section]: open = 0 } = openEntries;

  /** What an EntryCard that folds needs of its Entry. */
  const folding = (index: number) => ({
    id: `${section}-entry-${index}`,
    open: open === index,
    onToggle: () => setOpenEntry(section, open === index ? null : index),
    entry: entries[index],
  });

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

  /** A keystroke in one field. A Current role is a toggle, which has its own handler. */
  function updateEntry<F extends Exclude<keyof ResumeEntry<K>, "isCurrent">>(
    index: number,
    name: F,
    value: ResumeEntry<K>[F]
  ) {
    updateEntries(current =>
      current.map((entry, entryIndex) =>
        entryIndex === index ? { ...(entry as object), [name]: value } as ResumeEntry<K> : entry
      )
    );
  }

  function addEntry() {
    updateEntries(current => [...current, createEntry()], {
      field: null,
      notice: addedNotice(ENTRY_KINDS[section]),
    });
    setOpenEntry(section, entries.length);
  }

  function removeEntry(index: number) {
    updateEntries(
      current => current.filter((_, entryIndex) => entryIndex !== index),
      // An Undo opens the Entry it brings back.
      { field: null, entry: index, notice: removedNotice(ENTRY_KINDS[section]) }
    );
    // The open Entry stays open, however its place changes.
    if (open !== null && open >= index) {
      setOpenEntry(section, open === index ? null : open - 1);
    }
  }

  return { entries, updateEntries, updateEntry, addEntry, removeEntry, folding };
}
