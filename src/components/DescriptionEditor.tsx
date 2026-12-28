import { faBold, faItalic, faListUl } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Bold } from "@tiptap/extension-bold";
import { Document } from "@tiptap/extension-document";
import { Italic } from "@tiptap/extension-italic";
import { BulletList, ListItem } from "@tiptap/extension-list";
import { Paragraph } from "@tiptap/extension-paragraph";
import { Text } from "@tiptap/extension-text";
import { Placeholder, UndoRedo } from "@tiptap/extensions";
import { DOMParser as SchemaParser, Slice } from "@tiptap/pm/model";
import { Plugin } from "@tiptap/pm/state";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import type { FocusEvent, KeyboardEvent } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { wordListsToBullets } from "@/lib/pastedHtml";
import { useResumeContext } from "@/ResumeContext";
import type { Description } from "@/types";

const BLOCKS = "p, div, ul, ol, table, h1, h2, h3, h4, h5, h6";

/** Word's lists as bullets, and a space after each table cell, to keep words apart. */
const transformPastedHTML = (html: string) =>
  wordListsToBullets(html).replace(/<\/t[dh]>/gi, " $&");

const extensions = [
  Document,
  Text,
  Bold,
  Italic,
  BulletList,
  UndoRedo,
  Placeholder.configure({ placeholder: "Enter Description here" }),
  Paragraph.extend({
    // A pasted line break starts a new paragraph, as there are no breaks inside one.
    parseHTML: () => [
      { tag: "p" },
      { tag: "br", context: "paragraph/", closeParent: true },
      // A table row is a paragraph, unless its cells bring their own.
      { tag: "tr", getAttrs: row => (row.querySelector(BLOCKS) ? false : null) },
    ],
    addKeyboardShortcuts() {
      return { "Shift-Enter": () => this.editor.commands.enter() };
    },
    addProseMirrorPlugins() {
      const { schema } = this.editor;
      const clipboardParser = new SchemaParser(
        schema,
        SchemaParser.fromSchema(schema).rules
      );

      // Pasted text can lack a paragraph for the rule above to close, so this
      // reads it as a whole document. A copy from an editor keeps its whitespace
      // and has its paragraphs.
      clipboardParser.parseSlice = (dom, options) =>
        options?.preserveWhitespace
          ? SchemaParser.prototype.parseSlice.call(clipboardParser, dom, options)
          : new Slice(clipboardParser.parse(dom, options).content, 0, 0);

      return [
        new Plugin({ props: { clipboardParser, transformPastedHTML } }),
      ];
    },
  }),
  ListItem.extend({
    // Bullets have one level, so Tab always leaves the editor.
    content: "paragraph+",
    addKeyboardShortcuts() {
      return { Enter: () => this.editor.commands.splitListItem(this.name) };
    },
  }),
];

const BUTTONS = [
  { name: "bold", label: "Bold", icon: faBold },
  { name: "italic", label: "Italic", icon: faItalic },
  { name: "bulletList", label: "Bullets", icon: faListUl },
] as const;

export interface DescriptionEditorProps {
  /** The id of the text itself, which an Undo focuses. */
  id: string;
  labelId: string;
  /** Read once: a later value needs a new editor. */
  initialValue: Description;
  onChange: (value: Description) => void;
}

function DescriptionEditor({ id, labelId, initialValue, onChange }: DescriptionEditorProps) {
  const { commitEdit } = useResumeContext();
  // Tiptap applies its options again whenever one of them is a new object.
  const [options] = useState(() => ({
    extensions,
    content: initialValue,
    editorProps: {
      attributes: {
        id,
        "aria-labelledby": labelId,
        "aria-multiline": "true",
        /* `!`: ProseMirror sets its own wrapping, with which a long word widens the Form. */
        class:
          "description-editor wrap-anywhere! bg-white border border-gray-700 rounded-md h-30 overflow-y-auto px-3 py-2 text-base md:text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
      },
    },
  }));
  const editor = useEditor({
    ...options,
    onUpdate: ({ editor }) => onChange(editor.getJSON() as Description),
  });
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      bulletList: editor.isActive("bulletList"),
    }),
  });

  function handleBlur(event: FocusEvent) {
    // Moving between the text and the toolbar is not leaving the field.
    if (event.currentTarget.contains(event.relatedTarget)) event.stopPropagation();
    // Leaving from the toolbar must still name the text as the field. As in
    // App, switching window keeps the field active.
    else if (document.activeElement !== event.target) commitEdit(id);
  }

  function handleToolbarKeyDown(event: KeyboardEvent) {
    if (!(event.ctrlKey || event.metaKey) || !/^[zy]$/i.test(event.key)) return;

    // The toolbar is part of the editor, so undo and redo are the editor's here
    // too, and the app's shortcut must not see the key.
    event.preventDefault();
    event.stopPropagation();
    editor.view.someProp("handleKeyDown", handle => handle(editor.view, event.nativeEvent));
  }

  const toggles = {
    bold: () => editor.commands.toggleBold(),
    italic: () => editor.commands.toggleItalic(),
    bulletList: () => editor.commands.toggleBulletList(),
  };

  return (
    <div onBlur={handleBlur}>
      <div
        role="toolbar"
        aria-label="Description formatting"
        className="flex gap-1 pb-2"
        // Keeps the focus, and with it the selection, in the text.
        onMouseDown={event => event.preventDefault()}
        onKeyDown={handleToolbarKeyDown}
      >
        {BUTTONS.map(({ name, label, icon }) => (
          <Button
            key={name}
            variant="outline"
            size="icon"
            className="size-8 cursor-pointer aria-pressed:bg-gray-700 aria-pressed:text-white"
            aria-label={label}
            aria-pressed={active[name]}
            onClick={() => {
              // Tiptap's own focus command is delayed: the field left behind
              // would be committed together with this change.
              editor.view.focus();
              toggles[name]();
            }}
          >
            <FontAwesomeIcon icon={icon} aria-hidden />
          </Button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}

export default DescriptionEditor;
