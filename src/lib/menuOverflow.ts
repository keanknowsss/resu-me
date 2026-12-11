import { useEffect, useRef, useState } from "react";

interface HiddenButtons {
  above: boolean;
  below: boolean;
}

// Sub-pixel rounding can leave a list a fraction short of either end.
const EDGE_TOLERANCE = 1;

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

// The arrows float over the list's edges. The list's scroll padding is the
// space they cover, so a button scrolled to lands clear of them.
const arrowSpace = (list: HTMLElement) =>
  parseFloat(getComputedStyle(list).scrollPaddingTop) || 0;

const focusEndButton = (list: HTMLElement, end: "first" | "last") => {
  const item = end === "first" ? list.firstElementChild : list.lastElementChild;

  item?.querySelector("button")?.focus({ preventScroll: true });
};

/**
 * Tracks whether the Menu has buttons scrolled out of view above or below,
 * and scrolls them into view.
 *
 * Attach `listRef` to the Menu's list, and `moreRef` / `earlierRef` to the
 * arrows that call `showBelow` / `showAbove`.
 */
export function useMenuOverflow() {
  const listRef = useRef<HTMLUListElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const earlierRef = useRef<HTMLButtonElement>(null);
  const [hidden, setHidden] = useState<HiddenButtons>({
    above: false,
    below: false,
  });

  useEffect(() => {
    const list = listRef.current;

    if (!list) return;

    const update = () => {
      const above = list.scrollTop > EDGE_TOLERANCE;
      const below =
        list.scrollTop + list.clientHeight < list.scrollHeight - EDGE_TOLERANCE;
      const focused = document.activeElement;

      // An arrow that vanishes under focus hands it to the button at that
      // end of the Menu, so focus is not dropped.
      if (!below && focused === moreRef.current) focusEndButton(list, "last");
      if (!above && focused === earlierRef.current) focusEndButton(list, "first");

      setHidden(previous =>
        previous.above === above && previous.below === below
          ? previous
          : { above, below }
      );
    };

    update();
    list.addEventListener("scroll", update, { passive: true });

    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);

    observer?.observe(list);
    list.querySelectorAll("li").forEach(item => observer?.observe(item));

    return () => {
      list.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, []);

  // Scrolls so the first button hidden below (or the last hidden above) sits
  // just clear of the arrow. The list clamps at its ends, so the last button
  // never scrolls past the bottom.
  const reveal = (direction: "below" | "above") => {
    const list = listRef.current;

    if (!list) return;

    const space = arrowSpace(list);
    const box = list.getBoundingClientRect();
    const items = Array.from(list.children);
    const behavior = scrollBehavior();

    if (direction === "below") {
      const next = items.find(
        item => item.getBoundingClientRect().bottom > box.bottom - space + 0.5
      );

      if (next) {
        const top = list.scrollTop + next.getBoundingClientRect().top - box.top - space;

        list.scrollTo({ top, behavior });
      }

      return;
    }

    const previous = items
      .reverse()
      .find(item => item.getBoundingClientRect().top < box.top + space - 0.5);

    if (previous) {
      const top =
        list.scrollTop + previous.getBoundingClientRect().bottom - box.bottom + space;

      list.scrollTo({ top, behavior });
    }
  };

  return {
    listRef,
    moreRef,
    earlierRef,
    hidden,
    showBelow: () => reveal("below"),
    showAbove: () => reveal("above"),
  };
}
