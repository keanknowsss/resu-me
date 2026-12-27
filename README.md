# RESU.ME

A resume builder for current and future corporate slaves who want to make a great first impression
on their next employer. Fill in the forms, watch your resume take shape beside them, and download it
as a PDF.

Go get that dream job! 👊🏼

Developed by [**Keanu Dwight Solomon**](https://www.linkedin.com/in/keanu-dwight-solomon/)

## Features

* **Live preview:** the resume updates as you type, page by page, exactly as it will export.
* **PDF export:** one click downloads a PDF with selectable text, so applicant tracking systems can
  read it.
* **Every section you need:** personal information, work experience, education, projects,
  strengths, certifications, skills and achievements.
* **Autosave:** your resume is kept in your browser and is there when you come back.
* **Undo:** take back your last five changes with the button, a toast or Ctrl/Cmd+Z.
* **Clear:** start again from a blank resume.

## Getting started

You need Node 24 (see `.nvmrc`).

```bash
npm install
npm run dev
```

Then open the address Vite prints, usually <http://localhost:5173>.

## Testing

Unit, component and app integration tests run in Vitest:

```bash
npm test
```

Browser tests run the production build in Chromium, Firefox and WebKit. The local commands build
first, then serve the build with `vite preview` on port 4173:

```bash
npx playwright install   # once, after npm install
npm run test:e2e         # build, then run headless
npm run test:e2e:ui      # build, then open the interactive runner
```

On Linux — including CI — install the browser dependencies with
`npx playwright install --with-deps`.

## Continuous integration

Every pull request and every push to `main` runs the workflow in
`.github/workflows/ci.yml`. You can also start it by hand from the Actions tab.

- `checks` installs from the lockfile, then runs lint, typecheck, the Vitest suites and the
  production build.
- `browser-tests` waits for `checks`, builds the app and runs the Playwright suite in Chromium,
  Firefox and WebKit against that build. On failure it uploads the HTML report, screenshots and
  traces for 7 days.

To reproduce a failure locally, run the same commands:

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npx playwright test
```

CI uses Node 24, recorded in `.nvmrc`.

## Tools

* **App:** React 19, TypeScript, Vite
* **Styling:** Tailwind CSS 4, shadcn/ui, Font Awesome
* **Text editor:** Tiptap
* **PDF:** react-pdf creates it, PDF.js draws the preview
* **Testing:** Vitest, Testing Library, Playwright
* **CI:** GitHub Actions

---
This project aims to improve my skills as a React developer, specifically in these areas:

* Sharing state across the app with context and custom hooks
* Modelling undo history and autosave
* Building accessible, reusable components
* Generating and previewing PDFs in the browser
* Testing at every level, from units to real browsers

---
**Whether you think you can or think you can’t, you’re right.**

*~Henry Ford*
