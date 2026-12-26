# Commits and branches

Commit messages follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).
Branch names follow [Conventional Branch](https://conventionalbranch.org/). Both specs are
normative; this file records the shape they take here and the choices this repo has made inside
the room they leave.

## Commit messages

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

- **Type** is required, lowercase, from: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`,
  `test`, `build`, `ci`, `chore`.
- **Scope** is optional, in parentheses, and chosen in this order:
  1. **The issue number** the commit works on: `feat(#67):`. This wins whenever the work has a
     GitHub issue — the issue tracker is the index, and the number links the commit back to its
     spec and its board card.
  2. Otherwise, the component, util or doc area the change lands in: `fix(WorkExperience):`.
  3. Otherwise, leave it off — the change is broader than one area and has no issue.

  One scope only: a commit spanning two issues is two commits. A parent issue's number is used
  only for work that belongs to no sub-issue.
- **Description** follows `: ` on the subject line, imperative mood, no trailing period.
- **Body** is one blank line after the description. Explain why, not what — the diff carries the
  what.
- **Footers** are one blank line after the body, each a hyphenated word token then `: `, e.g.
  `Refs: #12`. Close an issue with `Closes: #12`.

A breaking change is marked with `!` before the colon (`feat(App)!: ...`), or a
`BREAKING CHANGE: <description>` footer, or both. `BREAKING CHANGE` is the one piece of a
conventional commit that is case-sensitive: it is uppercase.

Examples from the shape of work here:

```
feat(#12): wire WorkExperience form inputs to ResumeContext
feat(#15): render education entries from context in Resume preview
feat(PersonalInformation): add optional website toggle
fix(UserInput): preserve textarea value on blur
refactor(FormSection): replace switch statement with section map
docs(agents): add project board and commit conventions
chore: upgrade vite to 7.1
```

## Branch names

```
<type>/<description>
```

- `main` is the trunk and carries no prefix.
- **Type** is one of `feature`, `bugfix`, `hotfix`, `release`, `chore`. Prefer these over the
  `feat`/`fix` short forms so branch types read differently from commit types.
- **Description** uses lowercase letters, digits, hyphens and dots only — no underscores, no
  uppercase, no consecutive or leading/trailing separators.
- When the work has a GitHub issue, lead the description with it: `feature/issue-12-work-experience`.
  The issue tracker is the index; this is what links a branch back to it.

```
feature/issue-12-work-experience
bugfix/issue-31-pdf-export-overflow
chore/upgrade-tailwind-v4.1
release/v1.2.0
```

Conventional Branch also defines agent-source prefixes (`claude/`, `ai/`, …). This repo does not
use them: a branch is named for the work, not for who typed it.

## Where work lands

- **Work with an issue gets a branch and a pull request.** Sub-issues don't get their own: they
  ride on their **parent's** branch and PR, so the branch is named for the parent
  (`feature/issue-10-context-migration`). An issue with no parent gets its own branch.
  Each commit on that branch is still scoped to the sub-issue it works on (`feat(#12): ...`).
- **Work with no issue** — a typo, a dependency bump, a doc fix — gets its own branch and pull
  request too.
- **Exception: a change that can't affect the app** (e.g. `templates/resume_2.html`, a doc; not `templates/resume.html`, which the tests read)
  may be pushed straight to `main` when the user asks for it. GitHub can't tell which changes
  qualify: the repo admin can bypass the required checks on any push, so when in doubt, open a
  pull request.
- **Agents never commit or push without the user's explicit approval**, on any branch, including
  opening or updating a PR. This overrides any skill whose instructions say to commit. Creating or
  switching a local branch needs no approval.

## Pull requests

- **Opening:** a **draft** PR opens with the first pushed sub-issue (with the user's approval to
  push). It is marked ready for review once every sub-issue it closes is `In review` on the board.
- **Title:** a commit subject scoped to the issue the branch is named for:
  `feat(#10): wire resume sections to ResumeContext`. It becomes the merge commit's
  subject, so it is the feature's line in `git log`.
- **Description:** fill in `.github/pull_request_template.md`. The reviewer is busy — write so
  they can skim it in under a minute:
  - plain words, like one person talking to another; no jargon, no restating the diff;
  - short bullets over paragraphs; every line should earn its place;
  - **Why this change** — 1–3 sentences: the problem, not the code;
  - **What has changed** — what a user or developer will notice, a few bullets;
  - **Verification** — every command run, with its result (`npm run lint` ✅,
    `npm run build` ✅). For a UI change, add a screenshot, or — if one isn't
    possible — one line per thing checked in the browser ("the WorkExperience form updates the
    live preview in real time");
  - **References** — `Closes #n`, one line per issue: the parent and every sub-issue. GitHub only
    closes an issue that has its own keyword;
  - **Found, not filed** — problems noticed outside the ticket that weren't filed (see
    `project-board.md` → Agent procedure), or "None".
- **Merging:** only the user merges, once `checks` and `browser-tests` pass on a branch that is up
  to date with `main` — two pull requests can each pass alone and still break `main` together.
  Use a **merge commit** — it keeps each sub-issue's commits and marks where the feature landed.
  Squash and rebase stay enabled in the repo settings, but aren't the convention. Merging closes
  every referenced issue and moves them to `Done`.
