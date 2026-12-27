/**
 * Word puts a list on the clipboard as paragraphs with a typed marker, and says
 * so only in its own `mso-list` style. Turns those paragraphs into bullets.
 */
export function wordListsToBullets(html: string): string {
  if (!/mso-list/i.test(html)) return html;

  // A parsed document is inert: its scripts don't run and its images don't load.
  const pasted = new DOMParser().parseFromString(html, "text/html");
  const styleOf = (element: Element) => element.getAttribute("style") ?? "";
  const lists = new Set<Element>();

  for (const paragraph of pasted.querySelectorAll("p")) {
    if (!/mso-list:\s*l\d/i.test(styleOf(paragraph))) continue;

    for (const span of paragraph.querySelectorAll("span")) {
      if (/mso-list:\s*ignore/i.test(styleOf(span))) span.remove();
    }

    let list = paragraph.previousElementSibling;

    if (!list || !lists.has(list)) {
      list = pasted.createElement("ul");
      lists.add(list);
      paragraph.before(list);
    }

    const item = pasted.createElement("li");
    item.append(...paragraph.childNodes);
    list.append(item);
    paragraph.remove();
  }

  return pasted.documentElement.innerHTML;
}
