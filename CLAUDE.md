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

**Three-pane shell.** `src/App.tsx` owns all resume state with `useState` and publishes it through `ResumeContext`. Layout is `<section>` (sidebar + active form, 35% width) next to `<main>` (the rendered resume paper, 65%), with widths/overflow set in `src/assets/App.css` — not Tailwind utilities.

**State flow.** `src/ResumeContext.ts` exports both the context and `useResumeContext()`, which throws if used outside the provider. Each resume domain gets a `value` + `setValue` pair in the context type; adding a new section means extending `ResumeContextType`, adding the `useState` in `App.tsx`, and seeding defaults in `src/constants/init.ts`. Types live in `src/types/index.ts`.

**Form routing.** `Sidebar` holds a numeric `form` index (0–6) lifted into `App`; `FormSection.tsx` is a `switch` on that number mapping to the components in `src/components/form_section/`. Index ↔ component ↔ sidebar label must be kept in sync across those three files.

**Migration in progress.** Only `PersonalInformation` is wired to context; `WorkExperience`, `Education`, `Strength`, `Certification`, `Skill`, `Project` are still static markup with hardcoded `UserInput`s and no `onChange`. Likewise `src/components/Resume.tsx` renders only the personal-info block from context — experience, education, strengths, certifications, skills, achievements are hardcoded placeholder markup. New work generally means replacing one of those placeholder blocks with context-driven rendering.

`src/Resume.tsx` is a dead stub; the live component is `src/components/Resume.tsx`.

**Inputs.** `src/components/UserInput.tsx` is the single labeled-field wrapper over the shadcn `Input`/`Textarea` (`type="textarea"` switches it). An optional `setShow` prop renders a "Remove" link — the pattern used for optional fields (see LinkedIn/Website toggles in `PersonalInformation`).

## Styling

Tailwind v4 via `@tailwindcss/vite` — no `tailwind.config.js`; theme lives in CSS. Three stylesheets, each with its own `@import "tailwindcss"`:

- `src/assets/index.css` — root font, imported by `main.tsx`
- `src/assets/App.css` — app shell layout + shadcn CSS variables, imported by `App.tsx`
- `src/assets/resume.css` — the `.paper` document

The resume uses **em-based custom utilities** (`r-mt-4`, `r-gap-3`, `r-pb-5`, `r-text-xs`, …) rather than Tailwind's rem-based ones, because `.paper` sets `font-size: calc(1vh)` so the whole document scales with viewport height. Inside `.paper`, prefer or extend these `r-*` classes; a plain Tailwind spacing utility there will not scale.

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