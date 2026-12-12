---
name: elara-sync
description: Bring the website's Elara OS docs, app pages, statuses, developer guide, system map and the /projects bug tracker in line with elara.cpp master, using the git diff since the last recorded sync. Use when the user asks to update the site, the docs, the app pages, the statuses or the bug listing to match the code.
---

# Syncing the site with elara.cpp

The source of truth is **GitHub elara.cpp `master`**, read from the clone `~/workspace/elara.cpp-e-fixes` as
`origin/master`. Never use `~/workspace/elara.cpp` (it is on a frame branch) and never check out, commit or reset in
any elara.cpp clone: only `git log/diff/show/archive`, and `git fetch` through the script.

The last commit the site was brought in line with is in `docs/sync/state.json`.

## 1. See what changed

    python3 scripts/elara-sync.py --fetch --out /tmp/.../sync-report.md

The report groups every commit since the recorded one by **area** (`docs/sync/areas.json`): each area names the
elara.cpp paths, the site files they feed and the tracker projects. It also prints the full diff of the bug and status
lists (`unresolved_bugs.md`, `E_STATUS.md`, `ELARA_PRIORITY_TASKS.md`), and lists changed paths no area covers.

Drill into one area: `python3 scripts/elara-sync.py --area app:browser` (commit list) or `--area app:browser --patch`.

If "Not in any area" lists something that matters to the site, add it to `areas.json` (or to `ignore`).

## 2. Update the site, area by area

For every changed area, read the commits (and the code at the new commit, e.g. `git -C <clone> show origin/master:<path>`
or a `git archive` export) and fix the site files the area names:

- **App pages** `src/content/elara-os/apps-*.ts`: features, limits, tasks (steps must match the forms/locales), `status`
  (`working` / `partial` / `planned`, conservative: upgrade only on evidence in the code) and `statusNote`.
- **Features, platform, commands, guides** `src/content/elara-os/{features,platform,commands,guides-*}.ts`.
- **Developer guide** `src/content/developer/*.ts`: E snippets must still compile with the native toolchain.
- **System map** `docs/system/`: `python3 scripts/extract-system-map.py ~/workspace/elara.cpp-e-fixes origin/master`,
  then re-check the pages it reports as behind and move their `commit:` only after the text was checked
  (see `docs/system/README.md`); `node scripts/check-system-map.mjs`.
- Every English change goes into `es/` and `de/` too (Spain-leaning Spanish; German with «du»).

Website rules: no specifics of unfixed security weaknesses, nothing from `docs/security_ledger`, no source code quoted
from elara.cpp (it is proprietary), claims hedged ("designed to") where the code does not prove them.

## 3. Update the tracker (/projects)

Use the project-tracker skill (`node scripts/pm.mjs`). From the bug-list diffs and the area commits:
add new bugs/features to the right project, set fixed ones to `done` with a comment naming the commit, keep
open ones open. Search before adding (`pm.mjs search`) so nothing is filed twice. The tracker is internal, but still
keep security_ledger material out of it.

## 4. Check, record, ship

    npx tsc --noEmit && npx eslint src && node scripts/check-system-map.mjs
    python3 scripts/elara-sync.py --mark          # records origin/master as synced in docs/sync/state.json

Commit (with `docs/sync/state.json`) and deploy only when the user asks.
