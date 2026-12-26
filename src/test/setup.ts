import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach } from "vitest";

// jsdom has no pointer capture, which a toast asks for when pressed.
if (typeof Element !== "undefined") Element.prototype.setPointerCapture = () => {};

afterEach(() => {
  cleanup();
  // Sonner's store is global and would replay a toast into the next test.
  toast.dismiss();
  // Some suites run in the node environment, which has no window.
  if (typeof window !== "undefined") window.localStorage.clear();
});
