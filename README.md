# RESU.ME

This project provides a tool that generates professional resume to current/future corporate slaves, to help a great impression from their employer.

Go get that dream job! 👊🏼

Developed By [**Keanu Dwight Solomon**](https://www.linkedin.com/in/keanu-dwight-solomon/)

## Objectives

* Real live updating of resume
* PDF Exporting
* Building a great UX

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

### Frontend

* Shadcn
* Tailwind
* React
* *--to add--*

---
This is a project that aims to improve my skills as a React Developer. Specifically in these areas:

*--to add--*

---
**Whether you think you can or think you can’t, you’re right.**

*~Henry Ford*
