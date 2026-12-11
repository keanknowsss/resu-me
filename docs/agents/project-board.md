# Project board

Work is planned and tracked on the GitHub Project **RESU.ME**
(<https://github.com/users/keanknowsss/projects/4>, project number `4`, owner `keanknowsss`).
Issues live in the repo (see `issue-tracker.md`); the board holds the planning fields the issues
don't: where each one is in the flow, how much it matters, and roughly how big it is. The
board's own README is a short summary of this file; this file wins if they disagree.

`gh project` commands need the `project` token scope. If one fails with "missing required scopes",
ask the user to run `gh auth refresh -h github.com -s project` in their own terminal — it is an
interactive browser flow, so it can't run from an agent shell.

## Two axes: triage labels vs Status

They answer different questions; keep them separate.

- **Triage labels** (`triage-labels.md`) answer *is this specified enough, and who does it?* —
  `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`.
- **Status** (board field) answers *where is the work right now?*

| Status        | Means                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------- |
| `Backlog`     | Not yet specified: `needs-triage` or `needs-info`.                                          |
| `Ready`       | Fully specified: labelled `ready-for-agent` or `ready-for-human`. May still be blocked.     |
| `In progress` | Someone is working on it (assigned).                                                        |
| `In review`   | Acceptance criteria met; waiting on the user — to review local changes, approve a commit, or merge a PR. Labelled `ready-for-human`. |
| `Done`        | Closed or merged. Comes from automation, not by hand (see Automation).                      |

**`In review` hands the issue to the user.** Moving an issue to `In review` swaps its
`ready-for-agent` label for `ready-for-human`
(`gh issue edit <n> --remove-label ready-for-agent --add-label ready-for-human`), so the label
says who has to act next — the user — and the issue drops out of the `Agent queue`. Status tells
the two meanings of `ready-for-human` apart: in `Ready` it means a human implements it, in
`In review` it means a human reviews it.

**`Ready` does not mean unblocked.** Blockers are GitHub's native issue dependencies
(`issue-tracker.md` → Blocking), and a `Ready` issue may still have an open one — check before
starting it (see Picking the next task).

A parent issue (one with sub-issues) moves to `In progress` when its first sub-issue does, and
closes when its last sub-issue closes.

## What an issue needs before `Ready`

Triage moves an issue out of `needs-triage` and, once it is fully specified, to `Ready`. Before it
reaches `Ready` it must have all of:

- a `ready-for-agent` or `ready-for-human` label;
- a **Priority** (required as soon as it leaves `needs-triage`, even into `needs-info`);
- a **Size**, and that Size is not `XL`;
- exactly one **kind label**: `bug`, `enhancement`, `documentation` or `chore`. `accessibility`
  may be added on top. Issues filed before this rule are not backfilled; they get a kind label
  when they are next triaged.

### Who decides

- **Priority is the user's call.** During triage with the user present, propose a Priority and let
  them confirm. An agent working unattended never sets or changes Priority.
- **Size** is proposed the same way at triage. An agent that splits an issue may size the new
  sub-issues itself.

## Priority

Single-select: `P1` (do next — a real gap a user would hit), `P2` (worth doing, not urgent),
`P3` (nice to have). Priority lives **only** in this field — never put `[P1]`-style prefixes in
issue titles. Closed issues carry no priority requirement.

## Size

Single-select, a rough effort guess: `XS`, `S`, `M`, `L`, `XL`.

- Size the issues that are worked on, not the parent issues that group them.
- An `XL` issue never goes to `Ready`: split it into sub-issues first. Treat `L` as a prompt to
  consider splitting.

## Rejected issues

An issue that won't be done (`wontfix`, or a duplicate): close it as **not planned**
(`gh issue close <n> --reason "not planned" --comment "..."`) and **archive** its board item
(`gh project item-archive 4 --owner keanknowsss --id <item-id>`). Closing alone would move it to
`Done`, where it would read as shipped work.

## Views

| View          | Shows                                                       | Use it to                       |
| ------------- | ----------------------------------------------------------- | ------------------------------- |
| `Board`       | Every item, columns by Status                               | See the whole flow              |
| `Agent queue` | Open, `Ready`, `ready-for-agent`                            | Pick the next agent task        |
| `Triage`      | Open, `needs-triage` or `needs-info`                        | Decide what to specify next     |
| `By feature`  | Open items, grouped by Parent issue                         | See progress per feature        |

**Picking the next task:** from `Agent queue`, skip anything assigned or with an open blocker
(`gh api repos/keanknowsss/resu-me/issues/<n> --jq .issue_dependencies_summary.blocked_by`
is greater than 0). Of what's left, take the highest Priority, then the smallest Size.

## Automation (built-in workflows, all enabled)

- New issues and PRs in the repo are **added to the board automatically**, and so are sub-issues
  of items already on it. Don't add them by hand; do set the triage fields above.
- Closing an issue or merging its PR moves the item to `Done`.
- Merging a PR **closes the issues it names and all their sub-issues**: GitHub closes the named
  issues, then `.github/workflows/close-sub-issues.yml` closes every open sub-issue beneath them
  (recursively), and the rule above moves each card to `Done`. A PR must still name its parent
  with a closing keyword (`Closes #47`). The workflow only runs on PRs merged into `main`.
- Moving an item to `Done` **closes the issue** ("Auto-close issue") — so never move an open
  issue to `Done`. The one hand-set `Done` allowed: an issue that is already closed but whose card
  the workflow missed.

## Agent procedure

1. **Start — no need to ask.** When the user runs `/implement` on an issue, or otherwise asks an
   agent to work on one, the agent immediately assigns itself
   (`gh issue edit <n> --add-assignee @me`) and sets Status `In progress` — and the parent's
   too, if the parent isn't already `In progress`. This is bookkeeping, not a decision; don't
   prompt the user for it.
2. **Branch.** If the issue belongs on a branch (`commits-and-branches.md` → Branch names), create
   or switch to it locally. That needs no approval; committing and pushing do.
3. **Stay on the ticket.** Something wrong outside the ticket — a bug, a doc that's false, a
   missing test — is **not** fixed as part of this ticket, and **not** filed without asking:
   - If the user is present, describe it and ask whether to file it. If they agree, file it with
     `needs-triage` (it joins the board in `Backlog` automatically).
   - If the user is away, list it under **Found, not filed** in the PR description — or in a
     comment on the ticket if there is no PR yet — for the user to decide on at review.
4. **Finish:** when every acceptance criterion is met, tick the boxes in the issue body, set
   Status `In review`, swap `ready-for-agent` for `ready-for-human`, and report back. **Never commit or push without the user's explicit
   approval** — this overrides any skill (including `/implement`) whose instructions say to
   commit. Don't close the issue or set `Done`; the user does that by merging, or by closing.

## Commands

Board IDs (stable; re-derive with `gh project field-list 4 --owner keanknowsss --format json`
if one stops working):

```
Project            PVT_kwHOBFUKwc4BuCbT
Status   field     PVTSSF_lAHOBFUKwc4BuCbTzhsIxxo
  Backlog f75ad846 · Ready 61e4505c · In progress 47fc9ee4 · In review df73e18b · Done 98236657
Priority field     PVTSSF_lAHOBFUKwc4BuCbTzhsIxyY
  P1 a40e376d · P2 fd7e9ca7 · P3 1f11ca6c
Size     field     PVTSSF_lAHOBFUKwc4BuCbTzhsIxyc
  XS 6c6483d2 · S f784b110 · M 7515a9f1 · L 817d0097 · XL db339eb2
```

Find an issue's board item ID (needed for every edit):

```bash
gh project item-list 4 --owner keanknowsss --limit 500 --format json \
  --jq '.items[] | select(.content.number == <n>) | .id'
```

Set a field (Status shown; swap the field and option IDs for Priority or Size):

```bash
gh project item-edit --project-id PVT_kwHOBFUKwc4BuCbT --id <item-id> \
  --field-id PVTSSF_lAHOBFUKwc4BuCbTzhsIxxo --single-select-option-id 47fc9ee4
```

List the agent queue from the command line (then drop blocked ones, as above):

```bash
gh project item-list 4 --owner keanknowsss --limit 500 --format json \
  --jq '.items[] | select(.status == "Ready" and (.labels // [] | index("ready-for-agent")))
        | [.content.number, .priority, .size, .title] | @tsv'
```

Views' grouping and sorting can only be changed in the web UI; the API sets name, layout and
filter only.
