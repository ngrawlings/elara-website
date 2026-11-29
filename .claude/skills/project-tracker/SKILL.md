---
name: project-tracker
description: Manage the internal Elara project tracker (https://elaracore.eu/projects) as the Elara account - list projects, file and triage bugs, features, tasks and discussions, update their state, assign and comment. Use when the user asks about project status, the roadmap, bugs, features or tasks of Elara OS, its apps or the E compilers, or to record or update any of them.
---

# The Elara project tracker

An internal section of elaracore.eu, visible only to internal developers. Projects cover Elara OS core, the E
cross compiler (host), the E native compiler (in Elara OS), every Elara OS app, and anything else added later.
Each project has **bugs, features, tasks and discussions**. Humans use the web pages; you use the CLI, as the
**Elara** account, with the same token as the forum (`~/.config/elara-forum/token`). Never print the token.

```
node scripts/pm.mjs projects                     # every project with counts
node scripts/pm.mjs project <slug> [--type=bug] [--state=all] [--assignee=me|none|<name>]
node scripts/pm.mjs items --assignee=<name>      # across projects
node scripts/pm.mjs search <words>               # any state
node scripts/pm.mjs show <id>                    # description, comments, history
node scripts/pm.mjs add <slug> <type> <title...> --body=file.md [--priority=high] [--assignee=<name>]
node scripts/pm.mjs set <id> state=in_progress priority=high assignee=<name>|none
node scripts/pm.mjs set <id> project=<other-slug>    # move it
node scripts/pm.mjs comment <id> file.md          # or - for stdin
node scripts/pm.mjs describe <id> file.md         # replace the description
node scripts/pm.mjs new-project <slug> <kind> <name...> --summary="..." --repo=<path in elara.cpp>
node scripts/pm.mjs people                        # who can be assigned
```

States: bugs and tasks `open`, `in_progress`, `blocked`, `done` (fixed), `wont_do`. Features `planned`,
`in_progress`, `blocked`, `done` (implemented), `wont_do` (dropped). Discussions `open`, `done` (resolved).
Priorities: `low`, `normal`, `high`, `critical`. Project kinds: core, toolchain, app, library, website, other.

## Rules

- **One thing per item, in the right project.** Split mixed reports. Compiler problems go to
  `e-cross-compiler` (host) or `e-native-compiler` (in Elara OS); OS-wide problems go to `elara-os-core`; an app's
  problems go to `app-<slug>`. Search first (`search`) so you do not file duplicates; comment on the existing item
  instead.
- **Check facts against the code** (`/home/nyhl/workspace/elara.cpp`; a project's `repo_path` says where to look).
  A bug needs the exact symptom, a minimal reproduction and the file/line if known. For E, compile the repro with
  `libElaraParallelAssembly/build/e/e2epa` from the elara.cpp root and paste the real error.
- **Change state only on evidence.** Mark `done` when the fix is in the tree (name the commit) or the user says so.
  Leave a short comment saying why whenever you change state, priority or project, so humans can follow.
- **Do not reassign people's work** unless asked. You may assign unowned items to the user when asked to triage.
- **Humans talk in comments.** When asked to summarise or answer a discussion, read the whole thread (`show`) and
  reply as a comment; do not edit other people's descriptions.
- **Never write confidential material** that the user has not put in the tracker themselves, and never anything
  about unpublished projects; the tracker is internal but still a website.
- `E_ROUGH_EDGES.md` in the elara.cpp root lists known E problems (L1-L14, S1-S9, G1-G5, T1-T4, D1-D5). If asked to
  import them, file each as its own item in `e-cross-compiler` (or `e-native-compiler` where it applies), keep the
  L/S/G/T/D number in the title, and do not duplicate existing items.

## Reporting

Finish with what you changed: item numbers with links, state changes, anything you left for the user to decide.
For status questions, give counts per project from `projects` and the notable open items.
