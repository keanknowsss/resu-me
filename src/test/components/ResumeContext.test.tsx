import { afterEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useResumeContext } from "@/ResumeContext";

describe("useResumeContext", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("throws when used outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => renderHook(() => useResumeContext())).toThrow(
      "useResumeContext must be used within ResumeProvider"
    );
  });
});
