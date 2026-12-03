#!/usr/bin/env python3
"""Extract the facts behind /elara-os/developer/system from the Elara source.

    python3 scripts/extract-system-map.py <elara.cpp repository> <commit or ref> [--refs] [--briefs DIR]

Reads every kernel (a program with a kernel() block) under elara-os/epa and standalone-apps, with its includes and
#ifdefs resolved, and writes docs/system/facts/<kernel id>.json: workers and the message types they accept, the access
list, the messages it sends, the shared-memory records it can reach and the modules it is built from. Only names,
types, limits, routes and file:line places are written: never source code, comments or values.

docs/system/source.json gets the commit and its date, the line of every `path@symbol` named in the written pages, and for
each page how many commits have touched its part of the source since the commit its text was checked against.

The repository is only read: the commit is exported to a temporary folder, whatever is checked out.

--briefs also writes a working summary per kernel, with the source's own notes, for whoever writes
docs/system/nodes/*.md. Briefs are private: keep them outside this repository.
"""
import bisect, glob, json, os, re, subprocess, sys, tempfile
from collections import Counter, defaultdict

REPO = sys.argv[1]
DOCS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "docs", "system"); OUT = os.path.join(DOCS, "facts")
git = lambda *a: subprocess.run(["git", "-C", REPO, *a], capture_output=True, check=True).stdout
COMMIT = git("rev-parse", "--short=9", sys.argv[2] + "^{commit}").decode().strip()
day = lambda c: git("show", "-s", "--format=%cs", c).decode().strip()
def find_line(path, symbol):
    """The line that defines `symbol`: an E declaration, a C or Python function or type, or else its first mention."""
    try: t = git("show", f"{COMMIT}:{path}").decode(errors="replace")
    except subprocess.CalledProcessError: return None
    q = re.escape(symbol)
    for pat in (r"^[ \t]*kernel\s*\(" if symbol == "kernel" else r"^[ \t]*(?:inline\s+)?(?:worker|function|type|router|enum|struct|class|def)\s+%s\b" % q,
                r"^[ \t]*#\s*define\s+%s\b" % q, r"^(?![ \t#/*]|return\b)[^\n;=]*\b%s\s*\([^;]*?\)[^;{]*\{" % q, r"^[^\n/#*]*\b%s\b" % q):
        m = re.search(pat, t, re.M)
        if m: return t.count("\n", 0, m.start()) + 1
    m = re.search(q, t)
    return t.count("\n", 0, m.start()) + 1 if m else None

def page_refs():
    """`path@symbol` as the written pages name it -> the line that defines the symbol."""
    refs = {}
    for f in sorted(glob.glob(os.path.join(DOCS, "*", "*.md"))):
        for path, symbol in re.findall(r"`([\w./+-]+)@([\w.-]+)`", open(f).read()):
            line = find_line(path, symbol)
            if line: refs[f"{path}@{symbol}"] = line
            else: print("cannot find", f"{path}@{symbol}", "named in", os.path.basename(f))
    return dict(sorted(refs.items()))

if "--refs" in sys.argv:  # quick: only the lines of the symbols the pages name, for someone writing pages
    p = os.path.join(DOCS, "source.json"); src = json.load(open(p))
    if COMMIT != src["commit"]: sys.exit(f"the facts are from {src['commit']}: use that commit with --refs")
    src["refs"] = page_refs(); json.dump(src, open(p, "w"), indent=1); print(len(src["refs"]), "symbols located"); sys.exit()

tmp = tempfile.TemporaryDirectory(); ROOT = os.path.realpath(tmp.name)
subprocess.run(["tar", "-x", "-C", ROOT], input=git("archive", COMMIT, "elara-os/epa", "elara-os/epa_config.json", "standalone-apps", "libElaraParallelAssembly/e/stdlib"), check=True)
BRIEFS = sys.argv[sys.argv.index("--briefs") + 1] if "--briefs" in sys.argv else None
STDLIB = os.path.join(ROOT, "libElaraParallelAssembly/e/stdlib")
BASES = [STDLIB, ROOT, os.path.join(ROOT, "elara-os"), os.path.join(ROOT, "elara-os/epa")]
rel = lambda p: os.path.relpath(p, ROOT)

TOKEN = re.compile(r'"(?:\\.|[^"\\\n])*"|//[^\n]*|/\*.*?\*/', re.S)
def strip_comments(t):
    return TOKEN.sub(lambda m: m.group(0) if m.group(0)[0] == '"' else re.sub(r"[^\n]", " ", m.group(0)), t)

cache = {}
def lines_of(path):
    if path not in cache:
        raw = open(path, errors="replace").read()
        # a #define continued with a backslash becomes one line (the blank ones keep the line count)
        join = lambda m: m.group(0).replace("\\\n", " ") + "\n" * m.group(0).count("\\\n")
        cache[path] = (re.sub(r"^[ \t]*#[ \t]*define[^\n]*\\\n(?:[^\n]*\\\n)*[^\n]*", join, strip_comments(raw), flags=re.M).split("\n"), raw)
    return cache[path][0]

def resolve(inc, frm):
    for b in [os.path.dirname(frm)] + BASES:
        p = os.path.normpath(os.path.join(b, inc))
        if os.path.isfile(p): return p
    return None

# The OS build's own configuration: which program each file is built into, with which flags, and where it is installed.
TARGETS = defaultdict(list)
cfg = os.path.join(ROOT, "elara-os/epa_config.json")
if os.path.isfile(cfg):
    for t in json.load(open(cfg))["targets"]:
        for f in t.get("files", []): TARGETS[os.path.realpath(os.path.join(ROOT, "elara-os", f))].append(t)

def expand(root):
    """The program text after includes and conditionals, as (text, [(line start offset, file, line)], defines, files, missing)."""
    defs, files, missing, out, marks, size = {}, [], [], [], [], 0
    for d in (TARGETS[root][-1].get("defines", []) if TARGETS.get(root) else []): defs[d.split("=")[0]] = d.partition("=")[2] or "1"
    def emit(line, path, no):
        nonlocal size
        marks.append((size, path, no)); out.append(line); size += len(line) + 1
    def run(path, depth):
        if depth > 60: return
        if path not in files: files.append(path)
        stack = []  # [active, any branch taken]
        for no, line in enumerate(lines_of(path), 1):
            s = line.lstrip()
            if s.startswith("#"):
                m = re.match(r"#\s*(\w+)\s*(.*)", s)
                if not m: continue
                d, arg = m.group(1), m.group(2).strip()
                if d in ("ifdef", "ifndef", "if"):
                    if d == "if":
                        v = defs.get(arg, arg); val = v not in ("0", "") and not (arg not in defs and not arg.isdigit())
                    else: val = (arg.split()[0] in defs) == (d == "ifdef")
                    stack.append([val, val]); continue
                if d == "else" and stack: stack[-1][0] = not stack[-1][1]; stack[-1][1] = True; continue
                if d == "endif" and stack: stack.pop(); continue
                if not all(x[0] for x in stack): continue
                if d == "define":
                    k = re.match(r"([A-Za-z_]\w*)\s*(.*)", arg)
                    if k: defs[k.group(1)] = k.group(2).strip()
                elif d == "include":
                    k = re.match(r'["<]([^">]+)[">]', arg)
                    p = k and resolve(k.group(1), path)
                    if p: run(p, depth + 1)
                    elif k: missing.append(k.group(1))
                continue
            if all(x[0] for x in stack): emit(line, path, no)
    run(root, 0)
    return "\n".join(out), marks, defs, files, missing

def match_close(t, i):
    """Index just past the bracket that closes the one at t[i]."""
    o = t[i]; c = {"{": "}", "(": ")"}[o]; n = 0; L = len(t)
    for m in re.compile(r'"(?:\\.|[^"\\\n])*"|[' + re.escape(o + c) + "]").finditer(t, i):
        g = m.group(0)
        if g == o: n += 1
        elif g == c:
            n -= 1
            if n == 0: return m.end()
    return L

def split_args(s):
    out, depth, cur, q = [], 0, "", False
    for ch in s:
        if ch == '"': q = not q
        if not q:
            if ch in "([{": depth += 1
            elif ch in ")]}": depth -= 1
            elif ch == "," and depth == 0: out.append(cur.strip()); cur = ""; continue
        cur += ch
    if cur.strip(): out.append(cur.strip())
    return out

NOTE = re.compile(r"ELARA_NOTE\s*\n(.*?)END_ELARA_NOTE", re.S)
def notes_of(path):
    lines_of(path); out = []
    for m in NOTE.finditer(cache[path][1]):
        body = [re.sub(r"^\s*(//|\*)? ?", "", l) for l in m.group(1).split("\n")]
        d, n = {}, []
        for i, l in enumerate(body):
            k = re.match(r"(title|keywords|task|notes):\s*(.*)", l)
            if k and k.group(1) == "notes": n = body[i + 1:]; break
            if k: d[k.group(1)] = k.group(2)
        out.append((d.get("title", ""), d.get("keywords", ""), " ".join(x.strip() for x in n if x.strip())))
    return out

def parse(root):
    text, marks, defs, files, missing = expand(root)
    k = re.search(r"^\s*(?:@[^\n]*\n\s*)?kernel\s*\(\s*\)\s*\{", text, re.M)
    if not k: return None
    kbody = text[k.end() - 1:match_close(text, k.end() - 1)]
    def const(v, n=0):
        v = v.strip()
        while v in defs and n < 8: v = defs[v].strip(); n += 1
        return v
    kid = re.search(r"\bkern[ae]lId\s*\(([^)]*)\)", kbody)
    if not kid: return None
    kid = const(kid.group(1)).strip('"')
    starts = [m[0] for m in marks]
    def where(off):
        _, path, no = marks[bisect.bisect_right(starts, off) - 1]
        return f"{rel(path)}:{no}"

    types, funcs, workers = {}, {}, []
    for m in re.finditer(r"^[ \t]*type\s+([A-Za-z_]\w*)\s*\(", text, re.M):
        end = match_close(text, m.end() - 1); fields = []
        for a in split_args(text[m.end():end - 1]):
            f = re.match(r"(.+?)\s+([A-Za-z_]\w*)\s*((?:\[[^\]]*\])*)$", " ".join(a.split()))
            if f:
                dim = "".join("[%s]" % const(x) for x in re.findall(r"\[([^\]]*)\]", f.group(3)))
                ty = re.sub(r"\[([^\]]*)\]", lambda q: "[%s]" % const(q.group(1)), f.group(1))
                fields.append({"name": f.group(2), "type": ty + dim})
        b = re.compile(r"\s*\{").match(text, end)
        if b:
            body = text[b.end() - 1:match_close(text, b.end() - 1)]
            a = re.search(r"\baudit\s*\{", body)
            if a:
                blk = body[a.end() - 1:match_close(body, a.end() - 1)]
                for f in fields:
                    q = re.search(r'"%s"\s*:\s*\{([^{}]*)\}' % re.escape(f["name"]), blk)
                    for key in ("min", "max"):
                        z = q and re.search(r'"%s"\s*:\s*(-?\d+)' % key, q.group(1))
                        if z: f[key] = int(z.group(1))
                    if f.get("min") == -2147483648 and f.get("max") == 2147483647: f.pop("min"); f.pop("max")
        types.setdefault(m.group(1), {"fields": fields, "at": where(m.start())})
    for m in re.finditer(r"^[ \t]*(?:inline\s+)?function\s+([A-Za-z_]\w*)\s*\(", text, re.M):
        p = match_close(text, m.end() - 1); b = text.find("{", p)
        if b > 0: funcs.setdefault(m.group(1), (text[m.end():match_close(text, b)], m.end()))
    for m in re.finditer(r"^[ \t]*router\s+([A-Za-z_]\w*)\s*\{", text, re.M):  # dispatch(router, event) reaches its targets
        funcs.setdefault(m.group(1), (text[m.end():match_close(text, m.end() - 1)], m.end()))
    for m in re.finditer(r"^[ \t]*((?:@[^\n]*\n\s*)*)worker\s+([A-Za-z_]\w*)\s*\(", text, re.M):
        p = match_close(text, m.end() - 1); b = text.find("{", p)
        sig = " ".join(text[m.end():p - 1].split())
        acc = [x.strip() for x in re.sub(r"\s+[A-Za-z_]\w*$", "", sig).split("|")] if sig else []
        box = re.search(r"signal_mail_box_size\s*:\s*(\w+)", m.group(1))
        workers.append({"name": m.group(2), "id": len(workers) + 1, "accepts": acc, "at": where(m.start(2)),
                        "body": text[m.end():match_close(text, b)], "base": m.end(), **({"mailbox": int(box.group(1))} if box and box.group(1).isdigit() else {})})
    byname = {w["name"]: w for w in workers}

    acl = []
    for m in re.finditer(r"^[ \t]*acl\s*\{", text, re.M):
        blk = text[m.end():match_close(text, m.end() - 1) - 1]
        for a, w in re.findall(r'("[^"]*"|[A-Za-z_]\w*)\s*->\s*([\w.*]+)\s*;', blk):
            e = (const(a).strip('"'), w)
            if e not in acl: acl.append(e)
    gsm = []
    for m in re.finditer(r"^[ \t]*gsm_acl\s*\{", text, re.M):
        blk = text[m.end():match_close(text, m.end() - 1) - 1]
        for loc, key, who, mode in re.findall(r'(local\s+)?("[^"]*"|[A-Za-z_]\w*)\s*->\s*("[^"]*"(?:\.\*|\.\w+)?|[\w.*]+)\s+(\w+)\s*;', blk):
            e = {"key": const(key).strip('"'), "who": who.replace('"', ""), "mode": mode, **({"local": True} if loc else {})}
            if e not in gsm: gsm.append(e)

    # what the kernel block and the workers can reach
    IDENT = re.compile(r"[A-Za-z_]\w*"); seen, todo, bodies = set(), [(kbody, k.end() - 1)] + [(w["body"], w["base"]) for w in workers], []
    macros = {}
    for d, v in defs.items():
        if v.startswith("(") and re.search(r"\bfar_|_send\s*\(", v):
            e = match_close(v, 0); macros[d] = ([x.strip() for x in v[1:e - 1].split(",")], v[e:])
    def with_macros(b, base):
        """The body followed by the expansion of every sending macro it calls, so its sends are seen with their arguments.
        Returns the text and a function from a position in it to the place in the source (a macro's is where it is called)."""
        segs = [(0, base, False)]
        def grow(text_, at, depth):
            nonlocal b
            for d in set(IDENT.findall(text_)) & macros.keys():
                params, mac = macros[d]
                for m in re.finditer(r"\b%s\s*\(" % d, text_):
                    a = dict(zip(params, split_args(text_[m.end():match_close(text_, m.end() - 1) - 1])))
                    ex = IDENT.sub(lambda q: a.get(q.group(0), q.group(0)), mac); call = base + m.start() if at is None and base is not None else at
                    segs.append((len(b) + 1, call, True)); b += "\n" + ex
                    if depth < 3: grow(ex, call, depth + 1)
        grow(b, None, 0)
        def place(off):
            st, at, fixed = segs[bisect.bisect_right([x[0] for x in segs], off) - 1]
            return None if at is None else where(at if fixed else at + off - st)
        return b, place
    only = {w["base"]: set(w["accepts"]) for w in workers if len(w["accepts"]) == 1}
    while todo:
        raw_b, base = todo.pop(); b, place = with_macros(raw_b, base); bodies.append((b, place, only.get(base, set())))
        for n in set(IDENT.findall(b)):
            if n in funcs and n not in seen: seen.add(n); todo.append(funcs[n])
            if n in defs and n not in seen:
                seen.add(n)
                if "(" in defs[n] or defs[n] in funcs: todo.append((defs[n], None))
    sends, dynamic, reads, replies = defaultdict(lambda: defaultdict(set)), 0, set(), defaultdict(set)
    def payload_types(pay, b):
        """The message types a payload argument can be: a variable declared in the same body, or a constructor call."""
        t = re.findall(r"\b([A-Z]\w*)\s+%s\s*(?:[(;=]|$)" % re.escape(pay), b) if IDENT.fullmatch(pay) else re.findall(r"^([A-Z]\w*)\s*\(", pay)
        return {x for x in t if x in types}
    for b, place, alone in bodies:
        for m in re.finditer(r"\b(far_signal(?:_with_defined_size|_current_payload)?|far_next|blocking_kernel_call|blocking_signal)\s*\(", b):
            a = split_args(b[m.end():match_close(b, m.end() - 1) - 1])
            handed = None; at = {place(m.start())} - {None}
            if m.group(1) == "far_next":  # hands on the message being handled, after ghs_recast possibly as another type
                handed = {x for x in re.findall(r"\bghs_recast\s*\([^;]*typeid\s*\(\s*(\w+)", b) if x in types} or alone
            ti = next((i for i, x in enumerate(a[:2]) if const(x).startswith('"')), None)
            if ti is None:
                dynamic += 1
                for ty in handed if handed is not None else payload_types(a[-2] if m.group(1).endswith("size") and len(a) > 1 else a[-1], b) if a else (): replies[ty] |= at
                continue
            target = const(a[ti]).strip('"'); rest = a[ti + 1:]
            if len(rest) >= 3: rest = rest[-2:] if not m.group(1).endswith("size") else rest[:2]
            worker = rest[0] if rest else ""; pay = rest[1] if len(rest) > 1 else ""
            if handed is not None and len(rest) > 1: worker = rest[-1]
            for ty in (payload_types(pay, b) if handed is None else handed) or {""}: sends[target][(const(worker) if worker in defs else worker, worker, ty)] |= at
        for m in re.finditer(r"\bgsm_get(?:_size)?\s*\(\s*([^,)]+)", b):
            v = const(m.group(1))
            if v.startswith('"'): reads.add(v.strip('"'))

    used, todo = set(), [t for w in workers for t in w["accepts"]] + list(replies)
    while todo:
        t = todo.pop()
        if t in types and t not in used:
            used.add(t); todo += [x for f in types[t]["fields"] for x in IDENT.findall(f["type"])]
    modules = Counter()
    for f in files:
        r = rel(f)
        m = re.match(r"elara-os/epa/lib/([^/]+)/", r) or re.match(r"libElaraParallelAssembly/e/stdlib/([^/]+)/", r)
        if m: modules[("lib/" if "epa/lib" in r else "std/") + m.group(1)] += 1
    own = os.path.dirname(rel(root)); built = TARGETS.get(root, [])
    paths = sorted({x for t in built for x in [t.get("install", {}).get("path") or t.get("executable", {}).get("attributes", {}).get("install_path")] if x})
    return {
        "kernel": kid, "entry": rel(root), "kernelAt": where(text.index("kernel", k.start())),
        **({"installed": paths} if paths else {}), "images": sorted({t["name"] for t in built if t["name"] in ("firmware", "kernel")}),
        "files": sum(1 for f in files if rel(f).startswith(own + "/")), "lines": sum(len(lines_of(f)) for f in files if rel(f).startswith(own + "/")),
        "builtFrom": sorted(modules),
        "workers": [{x: v for x, v in w.items() if x not in ("body", "base")} for w in workers],
        "types": {t: types[t] for t in sorted(used)},
        "acl": [{"from": a, "worker": w} for a, w in acl], "gsm": gsm, "gsmReads": sorted(reads),
        "sends": {t: [{"worker": raw, **({"workerId": int(w)} if re.fullmatch(r"\d+", w) else {}), **({"type": ty} if ty else {}), "at": sorted(at, key=byplace)}
                      for (w, raw, ty), at in sorted(c.items())] for t, c in sorted(sends.items())},
        "dynamicSends": dynamic, "replies": [{"type": t, "at": sorted(at, key=byplace)} for t, at in sorted(replies.items())],
        "_files": files, "_missing": missing, "_defs": {d: v for d, v in defs.items() if d.endswith("_worker_id") and v.isdigit()}, "_names": list(byname),
    }

byplace = lambda p: (p.rsplit(":", 1)[0], int(p.rsplit(":", 1)[1]))

def fnv(s):
    h = 0xcbf29ce484222325
    for b in s.encode(): h = ((h ^ b) * 0x100000001b3) & (1 << 64) - 1
    return "uid.%016x" % h

kernels = {}
for top in ("elara-os/epa", "standalone-apps"):
    for d, ds, fs in os.walk(os.path.join(ROOT, top)):
        ds[:] = sorted(x for x in ds if x not in ("tests", "test", "examples", "build"))
        for f in sorted(fs):
            p = os.path.join(d, f)
            if f.endswith(".e") and "test" not in f and not os.path.islink(p):
                r = parse(p)
                # several programs can share a kernel id: prefer one the system build uses, then the fuller one
                rank = lambda x: (bool(TARGETS.get(os.path.join(ROOT, x["entry"]))), len(x["workers"]))
                if r and r["kernel"] != "elara.app.example" and (r["kernel"] not in kernels or rank(r) > rank(kernels[r["kernel"]])): kernels[r["kernel"]] = r
uid = {fnv(k): k for k in kernels}
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith(".json"): os.remove(os.path.join(OUT, f))
bad = miss = 0
for kid, r in sorted(kernels.items()):
    for a in r["acl"]: a["from"] = uid.get(a["from"], a["from"])
    r["acl"] = [a for a in r["acl"] if not a["from"].startswith("uid.")]  # hashed names of kernels that no longer exist
    r["sends"] = {uid.get(t, t): v for t, v in r["sends"].items()}
    ids = {w["name"]: w["id"] for w in r["workers"]}
    for d, v in r["_defs"].items():
        if d[:-10] in ids and ids[d[:-10]] != int(v): bad += 1; print("worker id mismatch", kid, d, v, ids[d[:-10]])
    miss += len(r["_missing"])
    if r["_missing"]: print("unresolved includes", kid, sorted(set(r["_missing"]))[:5])
for kid, r in sorted(kernels.items()):
    for t, l in r["sends"].items():
        tw = {w["id"]: w["name"] for w in kernels[t]["workers"]} if t in kernels else {}
        for s in l:
            if s.get("workerId") in tw: s["worker"] = tw[s["workerId"]]
        merged = {}
        for x in l: merged.setdefault((x["worker"], x.get("type", "")), {**x, "at": []})["at"] += x["at"]
        l[:] = [{**x, "at": sorted(set(x["at"]), key=byplace)} for _, x in sorted(merged.items())]
    if BRIEFS:
        os.makedirs(BRIEFS, exist_ok=True); own = os.path.dirname(os.path.join(ROOT, r["entry"]))
        with open(os.path.join(BRIEFS, kid + ".md"), "w") as o:
            o.write(f"# {kid}\nentry {r['entry']} · {r['files']} files {r['lines']} lines · workers {len(r['workers'])} · modules {', '.join(r['builtFrom'])}\n")
            o.write("open to: " + "; ".join(sorted({f"{a['from']}->{a['worker']}" for a in r['acl']})[:40]) + "\n")
            o.write("workers: " + "; ".join(f"{w['name']}({'|'.join(w['accepts'])})" for w in r["workers"])[:3000] + "\n")
            o.write("sends: " + "; ".join(f"{t}: {','.join(sorted({s.get('type', '') or s['worker'] for s in l}))[:300]}" for t, l in r["sends"].items()) + "\n\n")
            for f in r["_files"]:
                if f == os.path.join(ROOT, r["entry"]) or os.path.dirname(f).startswith(own):
                    for ti, _, n in notes_of(f): o.write(f"- [{rel(f)}] {ti}: {n[:420]}\n")
    json.dump({k: v for k, v in r.items() if k[0] != "_"}, open(os.path.join(OUT, kid + ".json"), "w"), indent=1, ensure_ascii=False)
# Shared libraries: the functions each one offers. The big engines list only their files: their functions are internal.
LIBS = [("lib", "elara-os/epa/lib"), ("std", "libElaraParallelAssembly/e/stdlib")]
libs = 0
for pre, base in LIBS:
    for d in sorted(os.listdir(os.path.join(ROOT, base))):
        top = os.path.join(ROOT, base, d)
        if not os.path.isdir(top): continue
        out, briefs = [], []
        for dd, ds, fs in os.walk(top):
            ds[:] = sorted(x for x in ds if x not in ("tests", "test"))
            for f in sorted(fs):
                if not f.endswith(".em") or "test" in f: continue
                p = os.path.join(dd, f); t = "\n".join(lines_of(p)); fn = []
                for m in re.finditer(r"^(?:inline\s+)?function\s+([A-Za-z_]\w*)\s*\(", t, re.M):
                    e = match_close(t, m.end() - 1); r = re.match(r"\s*=>\s*(\w+)", t[e:e + 40])
                    fn.append({"name": m.group(1), "line": t.count("\n", 0, m.start()) + 1, "params": " ".join(t[m.end():e - 1].split()), **({"returns": r.group(1)} if r else {})})
                out.append({"file": rel(p), "lines": len(lines_of(p)), "functions": fn}); briefs += [(rel(p), *n) for n in notes_of(p)]
        if not out: continue
        total = sum(len(f["functions"]) for f in out); libs += 1
        if total > 400:
            for f in out: f["count"] = len(f.pop("functions"))
        json.dump({"library": f"{pre}/{d}", "entry": f"{base}/{d}", "functionCount": total, "files": out},
                  open(os.path.join(OUT, f"{pre}.{d}.json"), "w"), indent=1, ensure_ascii=False)
        if BRIEFS:
            with open(os.path.join(BRIEFS, f"{pre}.{d}.md"), "w") as o:
                o.write(f"# library {pre}/{d} ({base}/{d}): {len(out)} files, {total} functions\n")
                for f, ti, _, n in briefs: o.write(f"- [{f}] {ti}: {n[:300]}\n")
print(libs, "libraries")
print(len(kernels), "kernels;", sum(len(r["workers"]) for r in kernels.values()), "workers;", len({t for r in kernels.values() for t in r["types"]}), "message types;", bad, "id mismatches;", miss, "unresolved includes")

# ---- docs/system/source.json: the commit, the lines of the symbols the written pages name, and the age of each page
own_files = {k: sorted({os.path.relpath(f, ROOT) for f in r["_files"] if os.path.dirname(f).startswith(os.path.dirname(os.path.join(ROOT, r["entry"])))}) for k, r in kernels.items()}
refs, days, changed = page_refs(), {COMMIT: day(COMMIT)}, {}
for f in sorted(glob.glob(os.path.join(DOCS, "*", "*.md"))):
    t = open(f).read(); name = os.path.relpath(f, DOCS)[:-3]
    key = lambda k: (re.search(r"^%s: *(.+)$" % k, t.split("\n---", 1)[0], re.M) or [None, ""])[1].strip()
    c = key("commit")
    if not c: continue
    if c not in days: days[c] = day(c)
    paths = own_files.get(key("kernel")) or [p.strip() for p in (key("source") or ({"lib": "elara-os/epa/lib/", "std": "libElaraParallelAssembly/e/stdlib/"}.get(key("library")[:3], "") + key("library")[4:])).split(",") if p.strip()]
    if paths and c != COMMIT:
        n = int(git("rev-list", "--count", f"{c}..{COMMIT}", "--", *paths))
        if n: changed[name] = n
json.dump({"commit": COMMIT, "date": days[COMMIT], "commits": dict(sorted(days.items())), "changed": changed, "refs": refs},
          open(os.path.join(DOCS, "source.json"), "w"), indent=1)
print("commit", COMMIT, days[COMMIT], "·", len(refs), "symbols located ·", len(changed), "pages whose source changed since they were checked")
