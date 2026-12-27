import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach } from "vitest";

// The first test in a file to show the Description editor loads all of Tiptap, which has
// taken over 5 seconds with every worker busy.
configure({ asyncUtilTimeout: 15000 });

// jsdom has no pointer capture, which a toast asks for when pressed.
if (typeof Element !== "undefined") Element.prototype.setPointerCapture = () => {};

afterEach(() => {
  cleanup();
  // Sonner's store is global and would replay a toast into the next test.
  toast.dismiss();
  // Some suites run in the node environment, which has no window.
  if (typeof window !== "undefined") window.localStorage.clear();
});
