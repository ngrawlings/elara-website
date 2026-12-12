#!/usr/bin/env python3
"""
What changed in elara.cpp since the site was last brought in line with it, sorted by the part of the site it affects.

    python3 scripts/elara-sync.py                 report: last synced commit .. origin/master
    python3 scripts/elara-sync.py --fetch         fetch origin first (the only thing that writes to the repository)
    python3 scripts/elara-sync.py --area app:browser [--patch]
                                                  the commits (and with --patch the diffs) of one area
    python3 scripts/elara-sync.py --mark [ref]    after updating the site: record ref (default: the --ref) as synced

Options: --repo PATH (default ~/workspace/elara.cpp-e-fixes, a clone of GitHub elara.cpp), --ref REF (default
origin/master), --since COMMIT (instead of the recorded one), --out FILE.

The recorded commit lives in docs/sync/state.json; docs/sync/areas.json maps elara.cpp paths to site files and tracker
projects. The repository is only read (git log / diff / show), apart from --fetch. docs/security_ledger and the other
'ignore' prefixes are never read. The procedure for acting on the report is .claude/skills/elara-sync/SKILL.md.
"""
import argparse, collections, datetime, fnmatch, json, os, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATE = ROOT / "docs/sync/state.json"
AREAS = ROOT / "docs/sync/areas.json"

ap = argparse.ArgumentParser()
ap.add_argument("--repo", default=os.path.expanduser("~/workspace/elara.cpp-e-fixes"))
ap.add_argument("--ref", default="origin/master")
ap.add_argument("--since")
ap.add_argument("--fetch", action="store_true")
ap.add_argument("--area")
ap.add_argument("--patch", action="store_true")
ap.add_argument("--mark", nargs="?", const="")
ap.add_argument("--out")
a = ap.parse_args()


def git(*args: str) -> str:
    return subprocess.run(["git", "-C", a.repo, *args], check=True, capture_output=True, text=True, errors="replace").stdout


cfg = json.loads(AREAS.read_text())
IGNORE = tuple(cfg["ignore"])
EXCLUDE = [f":(exclude){p}" for p in cfg["ignore"]]

if a.fetch:
    subprocess.run(["git", "-C", a.repo, "fetch", "-q", "origin"], check=True)

head = git("rev-parse", "--short=9", a.ref + "^{commit}").strip()

if a.mark is not None:
    ref = a.mark or a.ref
    c = git("rev-parse", "--short=9", ref + "^{commit}").strip()
    date = git("log", "-1", "--format=%cI", c).strip()
    STATE.write_text(json.dumps({"repo": "github.com/ngrawlings/elara.cpp", "ref": a.ref, "commit": c, "commit_date": date,
                                 "synced_at": datetime.date.today().isoformat()}, indent=2) + "\n")
    print(f"recorded {c} ({date[:10]}) as synced in {STATE.relative_to(ROOT)}")
    sys.exit(0)

state = json.loads(STATE.read_text()) if STATE.exists() else None
base = a.since or (state and state["commit"])
if not base:
    sys.exit("no recorded sync yet: give --since <commit>, or --mark once the site matches a commit")
base = git("rev-parse", "--short=9", base + "^{commit}").strip()

areas = cfg["areas"]
if a.area:
    ar = next((x for x in areas if x["id"] == a.area), None)
    if not ar: sys.exit(f"no area {a.area}; see {AREAS.relative_to(ROOT)}")
    args = ["log", "--no-merges", "--date=short", "--format=%h %ad %s", f"{base}..{head}"]
    if a.patch: args = ["log", "--no-merges", "-p", "--date=short", f"{base}..{head}"]
    specs = [f":(glob){p.replace('*', '**')}" if "*" in p else p for p in ar["paths"]]
    sys.stdout.write(git(*args, "--", *specs, *EXCLUDE))
    sys.exit(0)

# One pass over the history: every commit with the files it touched.
log = git("log", "--no-merges", "--date=short", "--format=%x00%h\t%ad\t%s", "--name-only", f"{base}..{head}", "--", ".", *EXCLUDE)
commits = []
for chunk in log.split("\x00")[1:]:
    first, *files = chunk.strip("\n").split("\n")
    h, d, s = first.split("\t", 2)
    commits.append((h, d, s, [f for f in files if f and not f.startswith(IGNORE)]))


def matches(path: str, p: str) -> bool:
    return fnmatch.fnmatchcase(path, p) if "*" in p else path == p or path.startswith(p)


def areas_of(path: str):
    found = [x for x in areas if any(matches(path, p) for p in x["paths"] if "*" not in p)]
    # Globs are catch-alls: they only apply where no plain prefix claimed the path.
    return found or [x for x in areas if any(matches(path, p) for p in x["paths"] if "*" in p)]


by_area = collections.defaultdict(lambda: {"commits": [], "files": set()})
unmapped = collections.Counter()
for h, d, s, files in commits:
    hit = set()
    for f in files:
        found = areas_of(f)
        if not found and f not in cfg["tracker_sources"]:
            unmapped["/".join(f.split("/")[:2]) if "/" in f else f] += 1
        for x in found:
            by_area[x["id"]]["files"].add(f)
            hit.add(x["id"])
    for i in hit: by_area[i]["commits"].append((h, d, s))

out = []
p = out.append
p(f"# elara.cpp changes since the last site sync\n")
p(f"Range: `{base}..{head}` ({git('log', '-1', '--format=%cs', base).strip()} → {git('log', '-1', '--format=%cs', head).strip()}), "
  f"{len(commits)} commits (merges left out).\n")
p("## By area\n")
for x in areas:
    e = by_area.get(x["id"])
    if not e: continue
    site = ", ".join(x["site"]) or "—"
    trk = ", ".join(x["tracker"]) or "—"
    p(f"### {x['id']} — {len(e['commits'])} commits, {len(e['files'])} files\n")
    p(f"Site: {site}  \nTracker: {trk}\n")
    for h, d, s in e["commits"][:25]:
        p(f"- `{h}` {d} {s}")
    if len(e["commits"]) > 25:
        p(f"- … {len(e['commits']) - 25} more: `python3 scripts/elara-sync.py --area {x['id']}`")
    p("")
quiet = [x["id"] for x in areas if x["id"] not in by_area]
if quiet: p(f"Unchanged areas: {', '.join(quiet)}\n")

p("## Bug and status lists\n")
p("These files feed the tracker on /projects. Their full diff:\n")
for f in cfg["tracker_sources"]:
    d = git("diff", f"{base}..{head}", "--", f)
    if d.strip():
        p(f"### {f}\n\n```diff\n{d.rstrip()}\n```\n")
    else:
        p(f"- {f}: unchanged")
p("")
if unmapped:
    p("## Not in any area\n")
    p(f"Add a prefix to {AREAS.relative_to(ROOT)} (an area or 'ignore') if any of these matter to the site:\n")
    for k, n in unmapped.most_common(40):
        p(f"- {k} ({n} file changes)")
text = "\n".join(out) + "\n"
if a.out:
    Path(a.out).write_text(text)
    print(f"wrote {a.out} ({len(commits)} commits, {len(by_area)} areas changed)")
else:
    sys.stdout.write(text)
