# Triage Labels

The skills speak in terms of five canonical triage roles. This file maps those roles to the actual label strings used in this repo's issue tracker.

| Label in mattpocock/skills | Label in our tracker | Meaning                                                              |
| -------------------------- | -------------------- | -------------------------------------------------------------------- |
| `needs-triage`             | `needs-triage`       | Maintainer needs to evaluate this issue                              |
| `needs-info`               | `needs-info`         | Waiting on reporter for more information                             |
| `ready-for-agent`          | `ready-for-agent`    | Fully specified, ready for an AFK agent                              |
| `ready-for-human`          | `ready-for-human`    | Needs a human: to implement it, or to review it once an agent is done |
| `wontfix`                  | `wontfix`            | Will not be actioned                                                 |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), use the corresponding label string from this table.

Edit the right-hand column to match whatever vocabulary you actually use.

These labels say whether an issue is specified and who does it; where the work stands is the
board's Status field. `needs-*` issues sit in `Backlog`, `ready-for-*` issues in `Ready`; an
issue an agent has finished moves to `In review` and swaps `ready-for-agent` for
`ready-for-human`, because the user acts next. A
`wontfix` issue is closed as not planned and archived from the board. What an issue needs before
`Ready` — Priority, Size, one kind label — is in `project-board.md`.

## Kind labels

Separate from the triage roles above: every issue carries exactly one before it goes to `Ready`.

| Label           | For                                        | Usual commit type                  |
| --------------- | ------------------------------------------ | ---------------------------------- |
| `bug`           | Something isn't working                    | `fix`                              |
| `enhancement`   | New feature or request                     | `feat`                             |
| `documentation` | Improvements or additions to documentation | `docs`                             |
| `chore`         | Maintenance with no user-facing change     | `chore`, `refactor`, `build`, `ci` |

`accessibility` may be added alongside any of them.
