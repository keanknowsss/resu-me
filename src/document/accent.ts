import { slate } from "@/document/slate";
import type { Template } from "@/types";

export const accent: Template = {
  ...slate,
  id: "accent",
  name: "Accent",
  loadDocument: () => import("./AccentDocument").then(module => module.AccentDocument),
};
