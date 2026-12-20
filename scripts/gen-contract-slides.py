#!/usr/bin/env python3
"""Generate the "Elara Contract" slide data and its ElevenLabs prompts (English, Spanish, German).

Reads infomercials/09-contract-narration{,-es,-de}.md (format described at the top of the English file) and writes
src/content/slideshow/contract-1.ts and infomercials/Contract/prompts-v4[-es|-de].json. A language's sentence starts
are estimated until every one of its clips (public/audio/vc/vc[-es|-de]-slide-NN.mp3) is installed; then they are
measured from the recordings (scripts/align_sentences.py).

Each slide also carries the text the scene shows ("items") and its frames: an item appears when its first sentence
starts; a frame (a sub-heading or "~~~") replaces the previous one.

Run from the repo root:  python3 scripts/gen-contract-slides.py
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from align_sentences import align  # noqa: E402

OUT = ROOT / "src/content/slideshow/contract-1.ts"
AUDIO = ROOT / "public/audio/vc"
LEAD, GAP, PAUSE, TAIL = 0.4, 0.3, 0.9, 1.4

LANGS = {
    "en": dict(src="infomercials/09-contract-narration.md", prefix="vc-slide-", wps=2.5, suffix="",
               say=[(r"\bElara\b", "/ɛˈlɑːrə/"), (r"elaracore\.eu", "/ɛˈlɑːrə/ core dot E U"),
                    (r"€(\d+) per month each", r"\1 euros per month each"), (r"€(\d+)", r"\1 euros"),
                    (r"\bAI\b", "A.I."), (r"\b25-record\b", "twenty-five-record")]),
    "es": dict(src="infomercials/09-contract-narration-es.md", prefix="vc-es-slide-", wps=2.7, suffix="Es",
               say=[(r"elaracore\.eu", "elara core punto E U"), (r"(\d+) ?€", r"\1 euros"), (r"€ ?(\d+)", r"\1 euros"),
                    (r"\bIA\b", "I.A.")]),
    "de": dict(src="infomercials/09-contract-narration-de.md", prefix="vc-de-slide-", wps=2.2, suffix="De",
               say=[(r"elaracore\.eu", "elara core Punkt E U"), (r"(\d+) ?€", r"\1 Euro"), (r"€ ?(\d+)", r"\1 Euro"),
                    (r"\bKI\b", "K.I.")]),
}


def spoken(text, say):
    for pat, rep in say:
        text = re.sub(pat, rep, text)
    return re.sub(r"(\b[A-Z]\.)\.", r"\1", text)  # "I.A.." at a sentence end -> "I.A."


def split_sentences(text):
    return [x for x in re.split(r"(?<=[.?!])\s+", " ".join(text.split())) if x]


def parse(body):
    """Narration markdown -> list of (kind, display, extra, [sentences], new_frame, heading)."""
    items, frame_head, new_frame = [], None, False
    for block in re.split(r"\n\s*\n", body.strip()):
        lines = [l.rstrip() for l in block.strip().splitlines() if l.strip()]
        if not lines:
            continue
        if lines == ["~~~"]:
            new_frame, frame_head = True, None
            continue
        if lines[0].startswith("#### "):
            h = lines[0][5:].strip()
            items.append(("h", h.rstrip(".:"), None, [h], True))
            new_frame = False
            lines = lines[1:]
            if not lines:
                continue
        if all(l.startswith("- ") for l in lines):
            for l in lines:
                items.append(("b", l[2:].strip(), None, split_sentences(l[2:]), new_frame)); new_frame = False
        elif all(re.match(r"\d+\. ", l) for l in lines):
            for l in lines:
                t = re.sub(r"^\d+\. ", "", l).strip()
                items.append(("s", t, None, split_sentences(t), new_frame)); new_frame = False
        elif all(l.startswith("|") for l in lines):
            for l in lines:
                k, v = [c.strip() for c in l.strip("|").split("|")]
                items.append(("r", k, v, [f"{k}: {v}."], new_frame)); new_frame = False
        else:
            for x in split_sentences(" ".join(lines)):
                items.append(("p", x, None, [x], new_frame)); new_frame = False
    return items


def build(cfg):
    slides = []
    text = (ROOT / cfg["src"]).read_text(encoding="utf-8")
    sections = re.split(r"^## Slide (\d+) — (.+)$", text, flags=re.M)
    for i in range(1, len(sections), 3):
        n, title, body = int(sections[i]), sections[i + 1].strip(), sections[i + 2]
        parts = re.split(r"^### (.+)$", body, flags=re.M)
        blocks = {parts[j].strip(): parts[j + 1] for j in range(1, len(parts), 2)}
        head = re.search(r"\*\*(.+?)\*\*", blocks.get("On-screen text", ""), flags=re.S)
        sentences, at, shown, frames, prompt = [], [], [], [], []
        t = LEAD
        prev_kind = None
        for kind, disp, extra, sents, newf in parse(blocks.get("Narration", "")):
            first = len(sentences)
            if newf or not frames:
                if frames:
                    t += PAUSE
                    prompt.append(" [pause]\n\n")
                frames.append({"s": first})
            elif prev_kind is not None and (kind != prev_kind or kind == "p"):
                prompt.append("\n\n")
            else:
                prompt.append("\n")
            shown.append({"k": kind, "t": disp, **({"v": extra} if extra else {}), "s": first, "f": len(frames) - 1})
            for x in sents:
                sentences.append(x)
                at.append(round(t, 1))
                t += len(x.split()) / cfg["wps"] + GAP
            prompt.append(spoken(" ".join(sents), cfg["say"]))
            prev_kind = kind
        slides.append({
            "n": n, "title": title, "headline": " ".join(head.group(1).split()) if head else "",
            "sentences": sentences, "at": at, "words": sum(len(x.split()) for x in sentences),
            "seconds": round(t - GAP + TAIL, 1), "file": f"{cfg['prefix']}{n:02d}.mp3",
            "items": shown, "frames": frames, "_prompt": "".join(prompt).strip(),
        })
    measured = all((AUDIO / s["file"]).exists() for s in slides)
    if measured:
        for s in slides:
            a, secs = align(str(AUDIO / s["file"]), s["sentences"])
            s["seconds"] = secs
            if a is None:
                print(f"NOTE {cfg['prefix']}{s['n']:02d}: could not place every sentence; estimate scaled to the clip")
                k = secs / (s["at"][-1] + 1.5)
                s["at"] = [round(x * k, 2) for x in s["at"]]
            else:
                s["at"] = a
    return slides, measured


data = {}
for lang, cfg in LANGS.items():
    if (ROOT / cfg["src"]).exists():
        data[lang] = build(cfg)
for lang in data:
    if lang == "en":
        continue
    for a, b in zip(data["en"][0], data[lang][0]):
        if len(a["sentences"]) != len(b["sentences"]) or len(a["items"]) != len(b["items"]):
            print(f"WARNING {lang} slide {a['n']}: {len(a['sentences'])}/{len(a['items'])} English vs "
                  f"{len(b['sentences'])}/{len(b['items'])} sentences/items")
    if len(data["en"][0]) != len(data[lang][0]):
        print(f"WARNING {lang}: {len(data[lang][0])} slides vs {len(data['en'][0])} English")


def ts(slides):
    return json.dumps([{k: v for k, v in s.items() if not k.startswith("_")} for s in slides], indent=2, ensure_ascii=False)


out = ["// Generated by scripts/gen-contract-slides.py from infomercials/09-contract-narration*.md. Do not edit by hand.",
       "// `at` = sentence starts (s) and `seconds` = clip length: measured from the clips for "
       + (", ".join(l for l in data if data[l][1]) or "no language") + ", estimated for the rest.",
       'import type { Slide } from "./security-1";', "",
       "/** What a scene shows: k = h(eading) p(rose) b(ullet) s(tep) r(ow, t: v); s = first sentence; f = frame. */",
       "export type ContractItem = { k: \"h\" | \"p\" | \"b\" | \"s\" | \"r\"; t: string; v?: string; s: number; f: number };",
       "export type ContractSlide = Slide & { headline: string; items: ContractItem[]; frames: { s: number }[] };", "",
       'export const CONTRACT_AUDIO_DIR = "/audio/vc";', ""]
for lang, cfg in LANGS.items():
    name = f"CONTRACT_SECONDS{'_' + cfg['suffix'].upper() if cfg['suffix'] else ''}"
    out.append(f"export const {name} = {round(sum(x['seconds'] for x in data[lang][0]), 1) if lang in data else 'CONTRACT_SECONDS'};")
out.append("")
for lang, cfg in LANGS.items():
    out.append(f"export const contractSlides{cfg['suffix']}: ContractSlide[] = {ts(data[lang][0]) if lang in data else 'contractSlides'};\n")
OUT.write_text("\n".join(out), encoding="utf-8")
for lang, (sl, measured) in data.items():
    pf = ROOT / f"infomercials/Contract/prompts-v4{'' if lang == 'en' else '-' + lang}.json"
    pf.parent.mkdir(parents=True, exist_ok=True)
    pf.write_text(json.dumps({f"{x['n']:02d}": x["_prompt"] for x in sl}, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"{lang}: {len(sl)} slides, {sum(len(x['sentences']) for x in sl)} sentences, {sum(x['seconds'] for x in sl) / 60:.1f} min"
          f" ({'measured' if measured else 'estimated'}), {sum(len(x['_prompt']) for x in sl)} prompt characters")
