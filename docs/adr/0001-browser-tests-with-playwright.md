# 1. Browser tests with Playwright

- **Date:** 2026-12-06
- **Status:** Accepted
- **Issue:** #12

## Context

The app is verified by component tests and app integration tests in jsdom. jsdom has no layout
engine, no CSS layout and no real font loading, so the suite cannot catch a broken Preview layout
or a browser-only failure. The Preview's typography is tied to the viewport height, which makes
geometry exactly the kind of defect jsdom cannot see. A production build can pass every existing
test and still fail in a real browser.

## Decision

- Use **Playwright** (`@playwright/test`) as the browser runner.
- Run every spec in **Chromium, Firefox and WebKit**.
- Exercise the **production build** served by `vite preview` on a fixed port, started by the
  runner. A local server may be reused; CI starts a new one.
- Keep browser tests in a top-level `e2e/` directory with the Playwright config at the repository
  root, so Vitest does not collect them. A dedicated `tsconfig.e2e.json` joins the root solution
  so the normal build and typecheck cover the layer.
- Keep specs **section-scoped** — navigation, Personal Information, Work Experience and Preview
  geometry — rather than one long journey spec. A future large feature may add a journey.
- Assert **geometry, not pixels**: the proportions of a printed Resume, text scaling with viewport
  height at two window sizes, and the absence of horizontal overflow. There are no screenshot or
  pixel baselines.
- Do **not** add a seeding seam. Every asserted value is typed through the Form first, using
  suite-owned Test resume data. The Sample resume's content is never edited or asserted.
  A test may count, remove or clear its Entries, to work beside them or start from none.
  One exception: a test that an older save still loads may put that save in `localStorage` before
  the app opens, because the Forms can no longer produce it (#55).
- Open each spec's page through one shared fixture that aborts external font requests and navigates
  to the app. Playwright gives each test a fresh browser context, so storage starts empty and a
  reload keeps the Autosave. The suite runs offline.
- Use the production build over HTTP as the single seam. Components are not mounted or mocked in
  isolation.

Geometry is the exception to the "roles and labels" rule: the Preview has no semantic handle for
the printed page, so geometry checks locate `.paper` inside `main`. No test ids or app markup were
added.

## Consequences

- A broken build or layout regression is found in a real engine before a user finds it.
- The suite is slower than Vitest and needs browsers installed (`npx playwright install`).
- Network access is not needed at run time, but the first install downloads the three engines.
- CI can adopt the layer in #13 without reworking the configuration; this decision adds no
  workflow.
- Print media, PDF export, Template switching and Sections that are not yet wired to the Resume
  context stay out of scope.
