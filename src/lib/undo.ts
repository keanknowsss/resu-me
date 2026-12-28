import { useEffect } from "react";
import { toast } from "sonner";
import type { Notice } from "@/ResumeContext";

/** Shows the notice as a toast until the next one, or none, takes its place. */
export function useUndoToast(notice: Notice | null, undo: () => void) {
  useEffect(() => {
    if (!notice) return;

    // A leaving toast can still be clicked, and would undo an earlier Action.
    let current = true;
    const id = toast(notice.message, {
      duration: notice.lasting ? 10_000 : undefined,
      action: notice.undoable && {
        label: "Undo",
        onClick: event => {
          if (!current) return;

          // Leaving the toast, Sonner refocuses what came before it. Leave
          // now, so that cannot take the focus from the field Undo picks.
          event.currentTarget.blur();
          undo();
        },
      },
    });

    return () => {
      current = false;
      toast.dismiss(id);
    };
  }, [notice, undo]);
}

// These have their own undo: the browser's, or the Description editor's. A date input counts: it is typed into.
const TEXT_FIELD = "textarea, input:not([type=checkbox]), [contenteditable=true]";

const isTextField = (target: EventTarget | null) =>
  target instanceof HTMLElement && target.matches(TEXT_FIELD);

/** Undoes on Ctrl/Cmd+Z, except in a text field. */
export function useUndoShortcut(undo: () => void) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isUndo =
        (event.ctrlKey || event.metaKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === "z";

      if (!isUndo || isTextField(event.target)) return;
      // The Clear dialog is asking a question; the Resume holds still.
      if (document.querySelector('[role="alertdialog"][data-state="open"]')) return;

      event.preventDefault();
      undo();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [undo]);
}
