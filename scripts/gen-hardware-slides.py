#!/usr/bin/env python3
"""Generate the "Beyond Hardware Trust" slide data and ElevenLabs prompts (English, Spanish, German).

Each "## Slide NN — Title" section gives the slide title, its on-screen line (the bold text under
"### On-screen text") and its narration paragraphs. Sentence start times are estimates at about
2.4 words per second, with short pauses between sentences and longer ones between paragraphs.
A trailing sentence with no closing punctuation (the script was cut off) is left out.
Once every clip of a language is installed in public/audio/vo2, its sentence starts and clip lengths
are measured from the recordings instead (scripts/align_sentences.py).

Run from the repo root:  python3 scripts/gen-hardware-slides.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANGS = {
    "en": {"src": "infomercials/05-hardware-security-narration.md", "wps": 2.4, "prefix": "vo2-slide-",
           "doc": "infomercials/06-elevenlabs-voiceover-2-prompt.md"},
    "es": {"src": "infomercials/05-hardware-security-narration-es.md", "wps": 2.6, "prefix": "vo2-es-slide-",
           "doc": "infomercials/06-elevenlabs-voiceover-2-prompt-es.md"},
    "de": {"src": "infomercials/05-hardware-security-narration-de.md", "wps": 2.2, "prefix": "vo2-de-slide-",
           "doc": "infomercials/06-elevenlabs-voiceover-2-prompt-de.md"},
}
SUFFIX = {"en": "", "es": "Es", "de": "De"}
OUT = ROOT / "src/content/slideshow/hardware-1.ts"

LEAD = 0.4       # silence before the first word
SENT_GAP = 0.35  # natural pause between sentences
NATURAL = 0.3    # natural pause the voice adds around a <break>
TAIL = 1.4       # hold after the last word


def brk(a: str, b: str) -> float:
    """Pause tag between two paragraphs: shorter between the beats of a list."""
    return 0.6 if len(a.split()) <= 5 and len(b.split()) <= 5 else 1.0


def parse(lang: str):
    cfg = LANGS[lang]
    text = (ROOT / cfg["src"]).read_text(encoding="utf-8")
    sections = re.split(r"^## Slide (\d+) — (.+)$", text, flags=re.M)
    slides = []
    for i in range(1, len(sections), 3):
        n, title, body = int(sections[i]), sections[i + 1].strip(), sections[i + 2]
        parts = re.split(r"^### (.+)$", body, flags=re.M)
        blocks = {parts[j].strip(): parts[j + 1] for j in range(1, len(parts), 2)}
        head = re.search(r"\*\*(.+?)\*\*", blocks.get("On-screen text", ""), flags=re.S)
        narration = re.split(r"^---$|<!--", blocks.get("Narration", ""), flags=re.M)[0]
        paras = []
        for p in re.split(r"\n\s*\n", narration):
            sents = [x for x in re.split(r"(?<=[.?!])\s+", " ".join(p.split())) if re.search(r"[.?!]$", x)]
            if sents:  # a trailing sentence with no closing punctuation (script cut off) is dropped
                paras.append(sents)
        sentences, at, t, words, clip = [], [], LEAD, 0, []
        for pi, para in enumerate(paras):
            for x in para:
                w = len(x.split())
                sentences.append(x)
                at.append(round(t, 1))
                t += w / cfg["wps"] + SENT_GAP
                words += w
            joined = " ".join(para)
            if pi + 1 < len(paras):
                b = brk(joined, " ".join(paras[pi + 1]))
                clip.append(f'{joined} <break time="{b:.1f}s" />')
                t += b + NATURAL - SENT_GAP
            else:
                clip.append(joined)
        slides.append({
            "n": n,
            "title": title,
            "headline": " ".join(head.group(1).split()) if head else "",
            "sentences": sentences,
            "at": at,
            "words": words,
            "seconds": round(t - SENT_GAP + TAIL, 1),
            "file": f"{cfg['prefix']}{n:02d}.mp3",
            "_clip": "\n\n".join(clip),
        })
    return slides


def mmss(x: float) -> str:
    return f"{int(x // 60)}:{x % 60:04.1f}"


data = {lang: parse(lang) for lang in LANGS if (ROOT / LANGS[lang]["src"]).exists()}
for lang in data:
    for k, sl in enumerate(data["en"]):
        other = data[lang][k]
        if len(other["sentences"]) != len(sl["sentences"]):
            print(f"WARNING {lang} slide {sl['n']}: {len(sl['sentences'])} English vs {len(other['sentences'])} {lang} sentences")


def ts(slides):
    return json.dumps([{k: v for k, v in s.items() if not k.startswith("_")} for s in slides], indent=2, ensure_ascii=False)


tot = {lang: round(sum(s["seconds"] for s in sl), 1) for lang, sl in data.items()}


def measured(lang: str):
    """Sum of the recorded clips' lengths when every clip for this language is installed, else None."""
    import subprocess
    total = 0.0
    for x in data[lang]:
        f = ROOT / "public/audio/vo2" / x["file"]
        if not f.exists():
            return None
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)], capture_output=True, text=True)
        total += float(out.stdout.strip() or 0)
    return round(total, 1)


runtime = {lang: measured(lang) or tot[lang] for lang in data}


def remeasure(lang: str) -> bool:
    """Replace the estimated sentence starts and clip lengths with ones measured from the clips."""
    import sys
    sys.path.insert(0, str(ROOT / "scripts"))
    from align_sentences import align
    for x in data[lang]:
        at, secs = align(str(ROOT / "public/audio/vo2" / x["file"]), x["sentences"])
        x["seconds"] = secs
        if at is None:
            print(f"NOTE {lang} slide {x['n']}: too few pauses to place every sentence; kept the estimate scaled to the clip")
            k = secs / (x["at"][-1] + 1.0) if x["at"] else 1
            x["at"] = [round(a * k, 2) for a in x["at"]]
        else:
            x["at"] = at
    return True


timed = {lang: measured(lang) is not None and remeasure(lang) for lang in data}
OUT.write_text(
    "// Generated by scripts/gen-hardware-slides.py from infomercials/05-hardware-security-narration*.md.\n"
    "// Do not edit by hand. `at` = sentence starts (s), `seconds` = clip length: measured from the clips for "
    + (", ".join(l for l in data if timed[l]) or "no language") + ", estimated for the rest.\n"
    "// Scene cues follow the English `at`; other languages map them sentence by sentence.\n"
    'import type { Slide } from "./security-1";\n\n'
    "export type HwSlide = Slide & { headline: string };\n\n"
    'export const HW_AUDIO_DIR = "/audio/vo2";\n\n'
    "/** Runtime (s): measured from the installed clips when all exist, else estimated. */\n"
    + "".join(f"export const HW_SECONDS{('_' + SUFFIX[l].upper()) if SUFFIX[l] else ''} = {runtime.get(l, runtime['en'])};\n" for l in LANGS)
    + "\n"
    + "\n\n".join(f"export const hwSlides{SUFFIX[l]}: HwSlide[] = {ts(data[l]) if l in data else 'hwSlides'};" for l in LANGS)
    + "\n",
    encoding="utf-8",
)

DOC = {
"en": dict(
head="""# Voice-over 2: ElevenLabs prompt for "Beyond Hardware Trust"

Generated by `scripts/gen-hardware-slides.py` from `05-hardware-security-narration.md`. Do not edit by hand: change the script and re-run.
One slide = one clip.

## 1. Voice

Voice: **Imogen** (ElevenLabs library), model **Eleven v4**. All English Elara narration uses Imogen so the series sounds like one narrator. If Imogen is ever unavailable, a fallback brief for Voices > Voice Design:

```
A calm, mature narrator with a low, warm voice and a neutral international English accent. Measured and unhurried, like a premium engineering documentary: confident without selling, precise without sounding technical, with clean diction and natural pauses. Close-microphone studio recording, no reverb, no background noise, no music.
```

Direction for this piece: cinematic, minimalist, authoritative. Slightly slower and graver than voice-over 1; the opening questions should sound genuinely open, not rhetorical.

## 2. Settings (same for every clip)

| Setting | Value |
|---|---|
| Model | The model you used for voice-over 1 (keep one model for the whole set). It must honour `<break>` tags; if yours reads them aloud or ignores them, delete the tags and keep the blank lines. |
| Stability | 0.60 (a little higher than voice-over 1: long, even delivery) |
| Similarity | 0.80 |
| Style exaggeration | 0.10 |
| Speaker boost | on |
| Speed | 0.90 |
| Output | MP3 44.1 kHz 192 kbps (or WAV if you plan to edit) |

Name the files `vo2-slide-01.mp3` to `vo2-slide-29.mp3` and drop them in `public/audio/vo2/`. No rebuild is needed: each slide plays its clip as soon as the file is there and advances when the clip ends. Missing clips run on a timer with captions.

## 3. Pronunciation

| Word | Say | Note |
|---|---|---|
| Elara | /ɛˈlɑːrə/, "E" as in *echo*, then "Lara" | as confirmed for voice-over 1; keep it in your pronunciation dictionary |
| substrate | SUB-strate | |
| ciphertext | SY-fer-text | |
| firmware | FIRM-ware | |
| authorised, recognisable, centres, defence | British spelling, neutral accent | spelling does not change the sound |

## 4. Pauses

`<break time="1.0s" />` sits between paragraphs, and a shorter `0.6s` between the one-line beats of a list ("Less functionality. Less complexity."). Do not add breaks inside a sentence. Too many tags in one clip can make some models unstable (speed-ups, artefacts): if a long clip (slides 14, 20, 22) misbehaves, generate it in two halves at a paragraph boundary and join them, or swap the 0.6 s tags for plain full stops.

## 5. Clips (paste each block on its own)
""",
check="""## 6. Checking the takes

- Keep loudness and pace even between clips; regenerate a single clip rather than the set.
- The questions in slides 1 and 4 should rise, not fall.
- If a line sounds rushed, lower Speed to 0.86 for that clip only, or lengthen its break.
- Lists (slides 2, 3, 11, 20, 22) should sound like separate beats, each with its own weight.
""",
sheet="## 7. Timing sheet (estimates at about 2.4 words per second)\n\nThe slide show cues its pictures to these sentence starts; a real clip stretches them to its own length, so small differences do not matter.\n",
total="Expected total: about {m:.1f} minutes ({w} words).",
),
"es": dict(
head="""# Voz en off 2: instrucciones para ElevenLabs, «Más allá de la confianza en el hardware»

Generado por `scripts/gen-hardware-slides.py` a partir de `05-hardware-security-narration-es.md`. No lo edites a mano: cambia el guion y vuelve a ejecutarlo.
Una diapositiva = un clip. Mismo número de frases que el inglés, para que las imágenes caigan en su frase.

## 1. Voz

Voz: **Heidicheeks** (biblioteca de ElevenLabs, acento gallego suave), modelo **Eleven v4**. Toda la narración española de Elara usa esta voz. Eleven v4 no usa `<break>`: los clips instalados se generaron cambiando `<break time=\"1.0s\" />` por `[pause]` y `0.6s` por `[short pause]` (ver `infomercials/Hardware-security/es/prompts-v4.json`). Si Heidicheeks dejara de estar disponible, una descripción de respaldo para Voices > Voice Design:

```
Un narrador sereno y maduro, con voz grave y cálida y acento neutro de España (castellano peninsular). Pausado y sin prisas, como un documental de ingeniería de alta gama: seguro sin sonar comercial, preciso sin sonar técnico, con dicción limpia y pausas naturales. Grabación de estudio con micrófono cercano, sin reverberación, sin ruido de fondo, sin música.
```

Dirección: cinematográfica, minimalista, con autoridad. Algo más lenta y grave que la voz en off 1; las preguntas del principio deben sonar abiertas, no retóricas.

## 2. Ajustes (iguales para todos los clips)

| Ajuste | Valor |
|---|---|
| Modelo | Eleven v4 (pausas con `[pause]` / `[short pause]`; en modelos v2 usa las etiquetas `<break>` tal cual) |
| Language | Spanish (si el modelo permite fijarlo) |
| Stability | 0,60 |
| Similarity | 0,80 |
| Style exaggeration | 0,10 |
| Speaker boost | activado |
| Speed | 0,90 |
| Salida | MP3 44,1 kHz 192 kbps (o WAV si vas a editar) |

Nombra los archivos `vo2-es-slide-01.mp3` a `vo2-es-slide-29.mp3` y ponlos en `public/audio/vo2/`. No hace falta recompilar: cada diapositiva reproduce su clip en cuanto existe el archivo. Si falta un clip español, suena el inglés de esa diapositiva; si tampoco existe, la diapositiva va con temporizador y subtítulos.

## 3. Pronunciación

| Palabra | Pronunciación | Nota |
|---|---|---|
| Elara | e-LA-ra | acento en la «la», como en el mito |
| firmware | «FÍRM-guer» | anglicismo; si la voz lo lee letra a letra, escribe «fírmuer» en el clip |
| hardware / software | «JÁRD-guer» / «SÓFT-guer» | pronunciación española habitual |
| internet | in-ter-NET | sin artículo, como en el guion |
| Elara Parallel Assembly | no aparece en este guion | |

## 4. Pausas

`<break time="1.0s" />` entre párrafos y uno más corto, de `0.6s`, entre los golpes de una enumeración («Menos funciones. Menos complejidad.»). No pongas pausas dentro de una frase. Demasiadas etiquetas en un clip pueden desestabilizar algunos modelos: si un clip largo (diapositivas 14, 20, 22) se acelera o mete ruidos, genéralo en dos mitades por un cambio de párrafo y únelas, o cambia las pausas de 0,6 s por puntos.

## 5. Clips (pega cada bloque por separado)
""",
check="""## 6. Revisión de las tomas

- Mantén el volumen y el ritmo parejos entre clips; repite un solo clip, no el conjunto.
- Las preguntas de las diapositivas 1 y 4 deben subir al final.
- Si una frase suena atropellada, baja Speed a 0,86 solo en ese clip o alarga su pausa.
- Las enumeraciones (diapositivas 2, 3, 11, 20, 22) deben sonar como golpes separados.
""",
sheet="## 7. Hoja de tiempos (estimación a unas 2,6 palabras por segundo)\n\nLa presentación sitúa las imágenes en estos comienzos de frase; un clip real los ajusta a su duración, así que las pequeñas diferencias no importan.\n",
total="Duración prevista: unos {m:.1f} minutos ({w} palabras).",
),
"de": dict(
head="""# Voice-over 2: ElevenLabs-Anleitung für „Jenseits des Hardware-Vertrauens“

Erzeugt von `scripts/gen-hardware-slides.py` aus `05-hardware-security-narration-de.md`. Nicht von Hand bearbeiten: Skript ändern und neu ausführen.
Eine Folie = ein Clip. Gleiche Satzzahl wie im Englischen, damit die Bilder auf ihren Satz fallen.

## 1. Stimme

Stimme: **Sarah - Storyteller** (ElevenLabs-Bibliothek, akzentfreies Hochdeutsch), Modell **Eleven v4**. Die gesamte deutsche Elara-Erzählung verwendet diese Stimme. Eleven v4 nutzt keine `<break>`-Tags: die installierten Clips wurden mit `[pause]` statt `<break time=\"1.0s\" />` und `[short pause]` statt `0.6s` erzeugt (siehe `infomercials/Hardware-security/de/prompts-v4.json`).

Regie: filmisch, minimalistisch, mit ruhiger Autorität. Die Fragen am Anfang sollen offen klingen, nicht rhetorisch.

## 2. Einstellungen (für alle Clips gleich)

| Einstellung | Wert |
|---|---|
| Modell | Eleven v4 (Pausen mit `[pause]` / `[short pause]`; bei v2-Modellen die `<break>`-Tags unverändert verwenden) |
| Ausgabe | MP3 44,1 kHz |

Dateinamen `vo2-de-slide-01.mp3` bis `vo2-de-slide-29.mp3` in `public/audio/vo2/`. Fehlt ein deutscher Clip, läuft der englische dieser Folie; fehlt auch der, läuft die Folie mit Timer und Untertiteln.

## 3. Aussprache

| Wort | Aussprache | Hinweis |
|---|---|---|
| Elara | E-LA-ra | Betonung auf „la“, wie im Mythos |
| Firmware / Hardware / Software | englisch | übliche deutsche Aussprache der Lehnwörter |
| FPGA | F-P-G-A | buchstabiert |

## 4. Pausen

`[pause]` zwischen Absätzen, `[short pause]` zwischen den kurzen Schlägen einer Aufzählung. Keine Pausen innerhalb eines Satzes.

## 5. Clips (jeden Block einzeln einfügen)
""",
check="""## 6. Prüfung der Takes

- Lautstärke und Tempo zwischen den Clips gleich halten; einzelne Clips neu erzeugen, nicht das ganze Set.
- Die Fragen in Folie 1 und 4 sollen am Ende steigen.
- Aufzählungen (Folien 2, 3, 11, 20, 22) als getrennte Schläge.
""",
sheet="## 7. Zeitplan (Schätzung bei etwa 2,2 Wörtern pro Sekunde; nach der Aufnahme gemessen)\n\nDie Diashow setzt ihre Bilder auf diese Satzanfänge.\n",
total="Erwartete Gesamtdauer: etwa {m:.1f} Minuten ({w} Wörter).",
),
}
for lang, sl in data.items():
    d = DOC[lang]
    out = [d["head"]]
    for x in sl:
        out.append(f"### {x['n']:02d}. {x['title']}  ·  `{x['file']}`\n\nOn-screen: *{x['headline']}*\n\n```\n{x['_clip']}\n```\n")
    out.append(d["check"])
    out.append(d["total"].format(m=tot[lang] / 60, w=sum(x["words"] for x in sl)) + "\n")
    out.append(d["sheet"])
    for x in sl:
        out.append(f"### {x['n']:02d}. {x['title']} ({x['seconds']} s)\n")
        out.append("\n".join(f"- `{mmss(a)}` {t}" for a, t in zip(x["at"], x["sentences"])) + "\n")
    (ROOT / LANGS[lang]["doc"]).write_text("\n".join(out), encoding="utf-8")

print(f"{len(data['en'])} slides; " + ", ".join(f"{l} {runtime[l] / 60:.1f} min ({'measured' if timed[l] else 'estimated'})" for l in data)
      + f" -> {OUT.relative_to(ROOT)} + {len(data)} prompt docs")
