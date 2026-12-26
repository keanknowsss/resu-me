# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

RESU.ME — a React resume builder with a live-updating preview. Goals from README: real-time resume updates, PDF export, strong UX. Personal learning project (React skills).

## Commands

```bash
npm run dev      # Vite dev server
npm run build    # tsc -b (type-check all tsconfig projects) then vite build
npm run lint     # eslint over the repo
npm test         # Vitest unit, component and app integration tests
npm run test:e2e # build, then Playwright in Chromium, Firefox and WebKit
npm run preview  # serve the production build
```

CI (`.github/workflows/ci.yml`) runs on every pull request and every push to `main`. The `checks`
job runs install, lint, typecheck, the Vitest suites and the build; `browser-tests` then builds and
runs the Playwright suite in all three engines. Node 24 is pinned in `.nvmrc`.

## Architecture

**Three-pane shell.** `src/App.tsx` owns the Resume through `useResumeState` and publishes it through `ResumeContext`. Layout is `<section>` (sidebar + active form, 35% width) next to `<main>` (the PDF Preview, 65%), with widths/overflow set in `src/assets/App.css` — not Tailwind utilities.

**State flow.** `src/ResumeContext.ts` exports both the context and `useResumeContext()`, which throws if used outside the provider. The context holds the `resume: Resume` value, `updateSection(section, valueOrUpdater, action?)` (without `action` it is a keystroke; `commitEdit`, called on blur, records it as an Action), `undo()` over the last five Actions (in memory only), the latest Action's `notice` (carried by the Action's source; `src/lib/undo.ts` shows it as a Sonner toast and binds Ctrl/Cmd+Z), `clearResume()` (with `clearCount`, which keys the open Form so it remounts) and the open `form`; adding a section means extending `Resume` in `src/types/index.ts`, seeding defaults in `src/constants/init.ts`, restoring it in `loadResume` and emptying it in `clearResume`. Autosave (`src/lib/autosave.ts`) keeps the Resume in `localStorage`: `App` loads it once, falling back to the Sample resume, and `useAutosave` saves changes and drives the "Saved" indicator.

**Form routing.** `Sidebar` sets a numeric `form` index (0–7) held in the context state, so Undo can switch Forms; `FormSection.tsx` is a `switch` on that number mapping to the components in `src/components/form_section/`. Index ↔ component ↔ sidebar label must be kept in sync across those three files.

**Everything is wired.** Every Form reads and writes `ResumeContext`; the PDF Template renders the
header, Summary, Experience, Education, Projects, Strengths, Certifications, Skills and
Achievements. New work generally means adding a Section end to end: type, Sample data, Form,
Preview and the tests around each seam.

**Document seam.** `src/document/ResumeDocument.tsx` is the one react-pdf Template; `src/document/renderResumePdf.tsx` turns a `Resume` into PDF bytes. `src/components/Preview.tsx` debounces that generation, draws every Page to a canvas with `pdfjs-dist`, and swaps the canvases in only after they are all ready. The Preview reads from the same document the Export will download (ADR 0002). Fonts are Rubik TTF files in `src/assets/fonts/`, registered with react-pdf; `src/test/pdfText.ts` extracts the PDF text layer for the document-seam tests.

**Inputs.** `src/components/UserInput.tsx` is the single labeled-field wrapper over the shadcn `Input`/`Textarea` (`type="textarea"` switches it). An optional `setShow` prop renders a "Remove" link — the pattern used for optional fields (see LinkedIn/Website toggles in `PersonalInformation`).

## Styling

Tailwind v4 via `@tailwindcss/vite` — no `tailwind.config.js`; theme lives in CSS. Two stylesheets, each with its own `@import "tailwindcss"`:

- `src/assets/index.css` — root font, imported by `main.tsx`
- `src/assets/App.css` — app shell layout, Preview canvas styles + shadcn CSS variables, imported by `App.tsx`

The Preview is not HTML: it is canvas Pages drawn from the PDF. The Template's look lives in react-pdf style objects (points, not Tailwind), and the canvas is scaled to fit the pane. `resume.html` stays in the repository as the visual reference.

shadcn/ui (new-york, slate, lucide) is configured in `components.json`; generated primitives go to `src/components/ui/`. Icons in app code are FontAwesome, not lucide.

`@/*` aliases `./src/*` (set in both `vite.config.ts` and `tsconfig.app.json`).

## TypeScript

`tsconfig.app.json` is strict with `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, and `verbatimModuleSyntax` — type-only imports must use `import type`.

## Universal rules of engagement

- NEVER add "Co-Authored-By: Claude" or "Generated with Claude Code" attributions to commits, MR descriptions, or any output
- Commit messages follow Conventional Commits (`<type>[(scope)]: <description>`) and branch names
  follow Conventional Branch (`<type>/<description>`, `main` unprefixed). Both are required for
  every commit and every branch you create. See `docs/agents/commits-and-branches.md` for the
  types, the breaking-change marker, and the issue-number convention.

## Agent skills

### React best practices

Load the `vercel-react-best-practices` skill (`.agents/skills/vercel-react-best-practices/`)
before writing or refactoring React code in `src/`. Follow its rules, but skip the
Next.js/server-only sections (RSC, server actions, route segments) — this project is React 19
on Vite.

### Issue tracker

Issues live in GitHub Issues at `keanknowsss/resu-me`, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Project board

Planning — Status, Priority and Size — lives on the GitHub Project "RESU.ME" (user
project 4). Starting work on an issue moves its card to `In progress` without asking; finishing
moves it to `In review`. Work with an issue lands through a branch and a pull request
(sub-issues share their parent's), and **nothing is committed or pushed without the user's
explicit approval — this overrides any skill that says to commit**. See
`docs/agents/project-board.md` and `docs/agents/commits-and-branches.md`.

### Triage labels

The five canonical triage roles, used verbatim as label strings. See `docs/agents/triage-labels.md`.