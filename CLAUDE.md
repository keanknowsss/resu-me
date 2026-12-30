# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

RESU.ME — a React resume builder with a live-updating Preview, PDF Export and Autosave. It is a
personal project for learning React. Use the terms in `GLOSSARY.md` in code, tests and docs.

## Commands

```bash
npm run dev      # Vite dev server
npm run build    # type-check every tsconfig project, then vite build
npm run lint     # eslint over the repo
npm test         # Vitest unit, component and app integration tests
npm run test:e2e # build, then Playwright in Chromium, Firefox and WebKit
npm run preview  # serve the production build
```

- Run `npm test` and `npm run test:e2e` one after the other. Together they overload the machine and
  tests fail with timeouts.
- CI (`.github/workflows/ci.yml`) runs lint, typecheck, Vitest, the build and Playwright on every
  pull request and every push to `main`. Node 24 is pinned in `.nvmrc`.

## Architecture

**Layout.** `src/App.tsx` renders one top bar (Undo, Clear, Saved over the Form; Change Template,
Export PDF over the Preview) above the Menu, the open Form and the Preview. `useLayout` in
`src/lib/layout.ts` says which of three layouts fits:

- wide (from 1024px): all three side by side
- tablet: the Menu stays, and the Form and Preview take turns (`ViewSwitch.tsx`)
- phone (under 640px): Form or Preview, the Menu as a list to open, and Export PDF at the bottom

Components that move between layouts are rendered in one place or the other, never twice, so state
that must outlast a move lives in `App` (`useExport` in `src/lib/export.ts`). An "Export failed"
message takes its own row below 1024px, and on a phone the toasts sit above it. The shell's
layout is in `src/assets/App.css`, with the same two widths in its media queries. What takes turns is
hidden with `visibility`, which keeps its scroll position. `TemplatePicker.tsx` takes the place of
all this while `picking` is true. The rest is then hidden, not unmounted, so Forms keep their local
state.

**Zoom.** `App` holds it, unsaved, and renders `ZoomControls.tsx` in a strip under the Preview, or on
a phone in the row above the Page, where Change Template shows just "Template" below 360px.
`Preview.tsx` multiplies the room it fits a Page into by it. Until the redraw, it resizes the canvases
it has, each of which records the Zoom it is sized for, and keeps what is at the centre of the view
there. So that no scrollbar changes the fit, `.preview-scroll` always has its upright one, and its
height is measured with any sideways one. Not `scrollbar-gutter`, which shrinks the fit and the scroll
range in headless Chromium.

**State.** `useResumeState` in `src/ResumeContext.ts` owns the Resume; Forms use `useResumeContext()`.

- `updateSection(section, valueOrUpdater, action?)`: without `action` it is a keystroke, and
  `commitEdit`, called on blur, records it as an Action. With `action` it is recorded at once.
- `undo()` covers the last five Actions, in memory only. It also reopens the Action's Form and
  Entry, and focuses its field. `undoCount` rises with each one, and on it `App` goes back to Edit and
  closes the phone's Menu.
- An Action can carry a `notice`, which `src/lib/undo.ts` shows as a toast. The same file binds
  Ctrl/Cmd+Z, except in text fields and the Description editor, which have their own undo.
- `clearResume()` bumps `clearCount`, which keys the open Form so it remounts and drops local state.
- `src/lib/autosave.ts` saves the Resume to `localStorage` and restores it. `App` falls back to the
  Sample resume when there is no save.

**Named Forms.** The open Form is a `FormName`: a key of the Resume, such as `workExperience`. It
starts at `personalInfo`. An Action keeps the name of its Form. `src/lib/menuIcons.ts` gives each name its
Menu icon, and `FormSection.tsx` its component.

**Folding Entries.** Work Experience, Education and Projects show one Entry open (`openEntries`, the
first until one is chosen; neither saved nor undoable). A folded Entry's fields are not mounted, so an
Undo has to open it before it can focus one. `ActionSource.entry` names the Entry to open when it
isn't the one open now, as after a removal. `EntryCard.tsx` draws both states and names each
"Remove"; `EntryDates.tsx` is the three Sections' dates.

**Dates.** An End Date before its Start Date is kept in the Resume and left out of the resume.
`isEndDateWrong` and `shownEndDate` in `src/lib/date.ts` are the only rule: `formatRange` applies it,
and a Template that reads an End Date some other way must call `shownEndDate` where the Entry may also
have a Start Date, as Slate's Education does.

**Templates.** Each Template is one declaration of the `Template` type in `src/types/index.ts`: id,
name, Page size in points, the Sections (in Menu order) and fields it uses, and its document (ADR
0003). They are `classic.ts`, `slate.ts` and `accent.ts` in `src/document/`. `TEMPLATES` in
`src/lib/template.ts` lists them for the Template picker. `useResumeContext()` gives the Template in
use as `template`.

- `src/lib/template.ts` saves the choice to `localStorage` at once, apart from the Resume. The picker
  opens first only when neither is saved; a saved Resume without a choice opens in Classic.
- `useChooseTemplate`, in the same file, saves the choice and closes the picker. A different Template clears the Undo history, and `undo()` does
  nothing while the picker is open. Personal Information opens if the Template lacks the open Form.
- The Menu lists only the Template's Sections. Forms ask `useTemplateFields` in `src/lib/template.ts`
  whether to show a field.
- The picker always draws the Sample resume. After a change of Template, a toast names what it newly
  hides (`unshownContent`, same file), except for content still as in the Sample resume. Section
  names are `SECTION_NAMES` there. A field that one Template uses and another leaves out needs a name
  in `FIELD_NAMES`.
- `renderResumePdf.tsx` turns a Resume and a Template into PDF bytes. `drawResumePages.ts` draws them
  to canvas Pages for the Preview and the picker's pictures, and `downloadResumePdf.ts` downloads them
  as the Export (ADR 0002). All use the Template's Page size.
- `loadDocument` imports the document on demand. A static import would put react-pdf in the main
  bundle.
- Classic's document is `src/document/ResumeDocument.tsx` and Slate's is `SlateDocument.tsx`. What
  they share is in `DescriptionContent.tsx`, `Section.tsx` and `content.ts`.
- Accent is Slate's layout with other styles. `AccentDocument.tsx` draws `SlateDocument` with
  `overrides`, which replace whole styles of Slate's and add the rule under the name. So a change to
  Slate's document or declaration changes Accent too.
- react-pdf counts a node's bottom margin, and mistakes flexbox `gap`, when it breaks Pages. In
  Slate, space Sections from above.
- react-pdf loses lines when a node with `wrap={false}` is taller than a Page, and when it splits a
  View holding a Text with a `minHeight`. `Section.tsx` lets only an Entry that may not fit wrap.
- react-pdf ignores `minPresenceAhead` on the first child of its parent. `Section.tsx` keeps a
  heading with its first Entry in one View instead.
- react-pdf squeezes the letters of a line to hold one more word. `patches/` changes
  `@react-pdf/textkit` to wrap as a browser does, for a Text whose `hyphenationCallback` is from
  `wrapLines` in `SlateDocument.tsx`. `npm install` applies the patch, and fails if it no longer
  fits. Then redo it for the new version. Classic doesn't use it.

**Adding a Template** needs no change to the Menu, Forms, Preview, Export or picker:

- its declaration, `src/document/<id>.ts`
- its document, or, on a layout there already is, style overrides like Accent's
- an entry in `TEMPLATES`
- a name in `FIELD_NAMES` for each field it leaves out that another uses
- tests: the PDF (`src/test/document/`), `e2e/`, and its name in `TemplateName` in `e2e/helpers.ts`

**Adding a field** touches these:

- `src/types/index.ts`, and the Sample resume in `src/constants/init.ts`
- its Section's entry factory in `src/lib/`, or `createPersonalInfo`. `loadResume` restores only the
  fields the factory's blank has.
- `src/lib/autosave.ts`, to convert older saves if a field changes type. `restoreFields` there takes
  a list to hold strings and an object to be a Description, so any other list or object needs its
  own code.
- the Form, which shows the field only if `useTemplateFields` says so
- the declaration and the document of each Template that uses it, and `content.ts` if the field
  alone should make an Entry show
- `FIELD_NAMES`, if a Template leaves it out
- tests: `src/test/factories.ts`, the Form, the PDF text and `e2e/`

**Adding a Section** touches all of these:

- `src/types/index.ts`, the Sample resume in `src/constants/init.ts`, and an entry factory in `src/lib/`
- the declaration and the document of each Template that uses it
- `loadResume` in `src/lib/autosave.ts`, `clearResume`, `ENTRY_KINDS` in `src/lib/entries.ts`, and
  `SECTION_NAMES` in `src/lib/template.ts`
- the Form (`useEntries` handles adding, editing and removing Entries, and `useTemplateFields` hides fields),
  `FormSection.tsx` and `menuIcons.ts`
- tests: `src/test/factories.ts`, the Form, the PDF text (`src/test/document/`) and `e2e/`

**Moving a Skill.** A Skill's name opens `SkillChips.tsx`'s menu. Earlier and later count within the
Skills shown together; `src/lib/skills.ts` has the moves. Each is one Action.

**Skill categories.** Only a Skill's `category` is saved. `Skill.tsx` keeps a category without Skills
in local state, and draws one card per category for a Template that uses them.

**Inputs.** Use `src/components/UserInput.tsx` for every labeled text or date field, except a
Description (below). Its optional `setShow` prop adds a "Remove" link, for fields the user can take
away. `suggestions` offers values and still accepts any other.

**Descriptions.** A work experience, Education or Project Entry has a `Description`: the part of
Tiptap's JSON for paragraphs, bullets, bold and italic. Edit it with
`src/components/DescriptionInput.tsx`, which loads Tiptap (`DescriptionEditor.tsx`) on demand; a static
import would put it in the main bundle.

- A value from outside, such as an Undo, gets a new editor, so the editor's own undo history starts over.
- `restoreDescription` in `src/lib/description.ts` drops what the editor can't show and turns older plain
  text into paragraphs. In the same file, `createDescription` makes one from plain text and
  `createBulletedDescription` one with bullets above that text.
- `descriptionHasText`, also there, decides whether one is empty.
- `loadResume` in `src/lib/autosave.ts` converts an older save's Responsibilities and Highlights into a
  Description.
- `src/lib/pastedHtml.ts` turns lists pasted from Word into bullets.

## Styling

- Tailwind v4 has no `tailwind.config.js`; the theme, with the app's colors, is in
  `src/assets/App.css` and the root font (Commissioner, from Google Fonts) in `src/assets/index.css`.
- Buttons take a variant from `src/components/ui/button-variants.tsx`. Below 1024px, controls are at
  least 44px tall.
- Template documents are styled with react-pdf style objects in points, not Tailwind. The fonts in
  `src/assets/fonts/` are Rubik for Classic (licence `OFL.txt`) and Istok Web for Slate and Accent
  (`OFL-IstokWeb.txt`).
- `templates/resume.html` is Classic's visual reference, `resume_2.html` Slate's and
  `resume_3.html` Accent's. Tests read `resume.html`, so don't move it.
- shadcn/ui primitives go in `src/components/ui/`. Replace the lucide icons they come with:
  `lucide-react` is not installed, and the app's icons are FontAwesome.

## TypeScript

`tsconfig.app.json` is strict. Type-only imports must use `import type` (`verbatimModuleSyntax`), and
enums and parameter properties are not allowed (`erasableSyntaxOnly`). `@/*` aliases `./src/*`, set
in `vite.config.ts` and the `tsconfig` files.

## Working rules

- Commit and push only with the user's explicit approval. This overrides any skill that says to
  commit.
- Do not add Claude attribution, such as "Co-Authored-By: Claude" or "Generated with Claude Code",
  to commits, pull requests or any other output.
- Every commit message follows Conventional Commits and every branch name follows Conventional
  Branch. `docs/agents/commits-and-branches.md` has the types, the breaking-change marker and the
  issue-number convention.
- Work with an issue lands through a branch and a pull request. Sub-issues share their parent's.
- Issues live in GitHub Issues at `keanknowsss/resu-me`; use the `gh` CLI
  (`docs/agents/issue-tracker.md`).
- Status, Priority and Size live on the GitHub Project "RESU.ME" (user project 4). Move an issue's
  card to `In progress` when you start, without asking, and to `In review` once every acceptance
  criterion is met (`docs/agents/project-board.md`).
- Use the five triage labels exactly as `docs/agents/triage-labels.md` spells them.
- Before writing or refactoring React code in `src/`, load the `vercel-react-best-practices` skill
  (`.agents/skills/vercel-react-best-practices/`). Skip its Next.js and server-only sections (RSC,
  server actions, route segments): this project is React 19 on Vite.
- `templates/resume_2.html`, `resume_2.pdf` and `resume_3.html` are the author's real resume, public on
  purpose. Don't flag it as a privacy problem, and don't replace its content.
