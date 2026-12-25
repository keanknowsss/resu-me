// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sampleResume } from "@/constants/init";
import { createAchievementEntry } from "@/lib/achievement";
import type { Achievements } from "@/types";

function normalize(text: string): string {
  return text.replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

function achievementsFromReference(): Achievements {
  const html = readFileSync(
    new URL("../../../templates/resume.html", import.meta.url),
    "utf8"
  );

  return [
    ...html.matchAll(
      /<li class="achievement">\s*<h4 class="strength-title">([\s\S]*?)<\/h4>\s*<p class="content-text">([\s\S]*?)<\/p>\s*<\/li>/g
    ),
  ].map(([, award, description]) => ({
    award: normalize(award),
    description: normalize(description),
  }));
}

describe("createAchievementEntry", () => {
  it("creates a blank entry", () => {
    expect(createAchievementEntry()).toEqual({
      award: "",
      description: "",
    });
  });

  it("applies overrides", () => {
    expect(
      createAchievementEntry({ award: "PRWeek Awards Finalist, 2022" })
    ).toEqual({
      award: "PRWeek Awards Finalist, 2022",
      description: "",
    });
  });
});

describe("Sample resume Achievements", () => {
  it("match the resume.html reference", () => {
    expect(sampleResume.achievements).toEqual(achievementsFromReference());
  });
});
