import { isRecord } from "@/lib/utils";
import type { Description, DescriptionParagraph } from "@/types";

/** Plain text as a Description, one paragraph per line. Blank without text. */
export function createDescription(text = ""): Description {
  return {
    type: "doc",
    content: text.split(/\r\n|\r|\n/).map(line => ({
      type: "paragraph",
      ...(line && { content: [{ type: "text", text: line }] }),
    })),
  };
}

/** A bullet for each non-blank text, then a paragraph for each line of `text`. */
export function createBulletedDescription(bullets: string[], text = ""): Description {
  const items = bullets
    .filter(bullet => bullet.trim() !== "")
    .map(bullet => ({
      type: "listItem" as const,
      content: createDescription(bullet).content as DescriptionParagraph[],
    }));
  const content: Description["content"] = [
    ...(items.length > 0 ? [{ type: "bulletList" as const, content: items }] : []),
    ...(text.trim() !== "" ? createDescription(text).content : []),
  ];

  return content.length > 0 ? { type: "doc", content } : createDescription();
}

export const paragraphHasText = ({ content = [] }: DescriptionParagraph) =>
  content.some(({ text }) => text.trim() !== "");

/** Whether there is anything to see: spaces and empty bullets don't count. */
export const descriptionHasText = ({ content }: Description) =>
  content.some(block =>
    block.type === "paragraph"
      ? paragraphHasText(block)
      : block.content.some(item => item.content.some(paragraphHasText))
  );

const contentOf = (node: Record<string, unknown>) =>
  Array.isArray(node.content) ? node.content.filter(isRecord) : [];

function restoreParagraph(saved: Record<string, unknown>): DescriptionParagraph {
  const content = contentOf(saved).flatMap(({ type, text, marks }) => {
    // Tiptap throws on an empty text node.
    if (type !== "text" || typeof text !== "string" || !text) return [];

    const known = (["bold", "italic"] as const)
      .filter(name => Array.isArray(marks) && marks.some(mark => mark?.type === name))
      .map(name => ({ type: name }));

    return [{ type, ...(known.length > 0 && { marks: known }), text } as const];
  });

  return { type: "paragraph", ...(content.length > 0 && { content }) };
}

/** Keeps what the editor can show, and turns older plain text into paragraphs. */
export function restoreDescription(saved: unknown): Description {
  if (typeof saved === "string") return createDescription(saved);
  if (!isRecord(saved)) return createDescription();

  const content = contentOf(saved).flatMap((block): Description["content"] => {
    if (block.type === "paragraph") return [restoreParagraph(block)];
    if (block.type !== "bulletList") return [];

    const items = contentOf(block)
      .map(item => ({
        type: "listItem" as const,
        content: contentOf(item)
          .filter(({ type }) => type === "paragraph")
          .map(restoreParagraph),
      }))
      .filter(item => item.content.length > 0);

    return items.length > 0 ? [{ type: "bulletList", content: items }] : [];
  });

  return content.length > 0 ? { type: "doc", content } : createDescription();
}
