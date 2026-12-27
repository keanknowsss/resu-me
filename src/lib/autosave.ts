import { useEffect, useState } from "react";
import { createAchievementEntry } from "@/lib/achievement";
import { createCertificationEntry } from "@/lib/certification";
import { createBulletedDescription, restoreDescription } from "@/lib/description";
import { createEducationEntry } from "@/lib/education";
import { createWorkExperienceEntry } from "@/lib/experience";
import { createLanguageEntry } from "@/lib/language";
import { createPersonalInfo } from "@/lib/personalInfo";
import { createProjectEntry } from "@/lib/project";
import { createSkillEntry } from "@/lib/skills";
import { createStrengthEntry } from "@/lib/strength";
import { isRecord } from "@/lib/utils";
import type { Resume } from "@/types";

const STORAGE_KEY = "resu-me:resume:v1";
const SAVE_DELAY_MS = 500;

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter(item => typeof item === "string") : [];

// Older saves have Responsibilities and Highlights where the Description now is.
const fromOlderFields = ({ responsibilities, highlights }: Record<string, unknown>) =>
  createBulletedDescription(
    strings(responsibilities),
    typeof highlights === "string" ? highlights : ""
  );

// Keeps the saved fields that have the blank value's type, so the factory fills
// the rest and no Form meets a value it can't show.
function restoreFields<T extends object>(
  create: (overrides?: Partial<T>) => T,
  saved: unknown
): T {
  const blank = create();
  const source = isRecord(saved) ? saved : {};
  const fields = Object.entries(blank).flatMap(([key, fallback]) => {
    const value = source[key];

    // The only field that holds a list is additional Websites, which are strings.
    if (Array.isArray(fallback)) return [[key, strings(value)]];

    // The only other field that holds an object is a Description.
    if (typeof fallback === "object") {
      const readable = isRecord(value) || typeof value === "string";

      return [[key, restoreDescription(readable ? value : fromOlderFields(source))]];
    }

    return typeof value === typeof fallback ? [[key, value]] : [];
  });

  return create(Object.fromEntries(fields) as Partial<T>);
}

function restoreEntries<T extends object>(
  create: (overrides?: Partial<T>) => T,
  saved: unknown
): T[] {
  return Array.isArray(saved)
    ? saved.map(entry => restoreFields(create, entry))
    : [];
}

// Older saves hold each Skill as its label alone.
const restoreSkills = (saved: unknown) =>
  restoreEntries(
    createSkillEntry,
    (Array.isArray(saved) ? saved : []).flatMap(entry => {
      if (typeof entry === "string") return [{ label: entry }];

      return isRecord(entry) ? [entry] : [];
    })
  );

/** The saved Resume, or null when there is no readable save. */
export function loadResume(): Resume | null {
  try {
    const saved: unknown = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "null"
    );

    if (!isRecord(saved)) return null;

    return {
      personalInfo: restoreFields(createPersonalInfo, saved.personalInfo),
      workExperience: restoreEntries(createWorkExperienceEntry, saved.workExperience),
      education: restoreEntries(createEducationEntry, saved.education),
      projects: restoreEntries(createProjectEntry, saved.projects),
      strengths: restoreEntries(createStrengthEntry, saved.strengths),
      certifications: restoreEntries(createCertificationEntry, saved.certifications),
      skills: restoreSkills(saved.skills),
      languages: restoreEntries(createLanguageEntry, saved.languages),
      achievements: restoreEntries(createAchievementEntry, saved.achievements),
    };
  } catch {
    return null;
  }
}

function saveResume(resume: Resume): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(resume));

    return true;
  } catch {
    return false;
  }
}

/**
 * Saves the Resume shortly after it changes. Returns whether the browser's copy
 * matches it.
 */
export function useAutosave(resume: Resume, restored: boolean): boolean {
  // The Resume the app opened with, then the last one saved. Comparing by
  // reference writes nothing on mount, yet still saves a later return to the
  // initial Resume.
  const [settled, setSettled] = useState({ resume, stored: restored });

  useEffect(() => {
    if (resume === settled.resume) return;

    // shortcut: two tabs overwrite each other, last save wins; listen for
    // `storage` events if people edit in more than one tab.
    const save = () => {
      // A failed save stays pending, so leaving the page tries it again.
      if (saveResume(resume)) setSettled({ resume, stored: true });
    };
    const timeout = window.setTimeout(save, SAVE_DELAY_MS);
    window.addEventListener("pagehide", save);

    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("pagehide", save);
    };
  }, [resume, settled]);

  return settled.stored && settled.resume === resume;
}
