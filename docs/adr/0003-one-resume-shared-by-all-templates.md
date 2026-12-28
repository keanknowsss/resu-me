# 3. One Resume shared by all Templates

- **Date:** 2026-12-27
- **Status:** Accepted

## Context

The user chooses a Template, and more Templates will be added over time. Resume formats differ: each
uses its own Sections, fields and Page size, but the key information is the same. A user who changes
Template must not type anything again or lose anything (#55).

## Decision

- Keep **one Resume** that holds every field any Template needs. The chosen Template is saved beside
  it, not inside it.
- Each Template is **one declaration**: its id, name, Page size, the Sections and fields it uses, and
  its react-pdf document. The Menu, Forms, Preview, Export and Template picker read from it.
- Changing the Template changes only which declaration is in use. Nothing is converted. Content the
  Template does not use stays saved, and a toast names it after the change.
- Work experience, Education and Project entries share one formatted **Description** (bold, italic and
  bullets), edited with Tiptap and saved as structured data that each Template draws in its own style.

## Considered options

- **A data shape and Forms per Template.** Fits each format exactly, but every pair of Templates needs
  a conversion, which can lose content, and each new Template repeats Forms, Autosave and Undo.
  Rejected.
- **Every Template shows every filled Section.** Never hides content, but forces each Template to
  design a place for Sections its format does not have. Rejected in favour of saying what is hidden.
- **Separate fields for bullets, highlights and technologies.** Content typed for one Template would be
  missing from another that uses different fields. Rejected in favour of one Description.
- **A plain text box with Markdown marks.** Needs no library, but the user sees the asterisks. Rejected.

## Consequences

- A Template that uses existing fields needs a declaration and a document. A new field is added once,
  to the Resume, its Form and Autosave, and any Template can then use it.
- An Export can leave out content the user typed. The toast after the change is the safeguard. It is
  easier to miss than the message the Template picker first had, which made the choices harder to
  compare. It leaves out the Sample resume's content.
- Resumes saved with Responsibilities and Highlights must be converted to a Description on load.
- Changing the Template clears the Undo history, so a Clear cannot be undone after it.
- Tiptap adds to the download, so it is loaded only when a Form needs it.
