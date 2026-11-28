# German (de) translation guide for elaracore.eu

German lives under `/de`. English (root) is the source of truth; the Spanish files (`…/es/…`) are a useful
structural reference (they show exactly which fields are translated and which stay English), but translate
from the English, not from the Spanish.

## Register and style
- Standard German as used in Germany (Hochdeutsch), new spelling (ß where required, "dass").
- Address the reader with **du** (lowercase "du/dein"), matching the Spanish «tú». Imperatives in du-form ("Öffne", "Drücke").
- Calm, precise, technical-but-readable. No marketing exaggeration; keep every hedge and status claim exactly as strong
  as the English ("planned", "not yet", "aims to" must stay planned / noch nicht / soll / zielt darauf ab). Never make a claim stronger.
- German quotation marks „…“ and ‚…‘ in prose; keep straight quotes inside code. Use "–" (Halbgeviertstrich) with spaces for dashes.
- Decimal comma in prose numbers ("1,5 s"), but never change numbers inside code, commands, versions, file names or units in code.
- Nouns capitalised as German requires; compounds with hyphens when they contain an English or proper name ("Elara-Kern", "Host-Substrat", "Worker-Pool").

## Never translate
- Slugs, URLs, ids, object keys, TypeScript identifiers, `category`/`group`/`status` enum values, `distribution` values.
- Real Elara OS UI labels, app names, menu items, key names, button labels, command names, file paths, code, shell output
  (same rule as Spanish: keep them in English, e.g. "Control Panel", "Start", "Login screen", "Enter", "Backspace").
- Product names: Elara, Elara OS, EPA (Elara Parallel Assembly), FPGA.

## Glossary (use consistently)
| English | Deutsch |
|---|---|
| worker | Worker (der Worker, die Worker) |
| kernel | Kernel |
| message / message passing | Nachricht / Nachrichtenaustausch |
| handle | Handle (das Handle) |
| scheduler | Scheduler |
| pipeline | Pipeline |
| core (Elara core) | Kern (Elara-Kern) |
| object | Objekt |
| ownership / owner | Besitz / Besitzer |
| capability | Fähigkeit |
| authority | Befugnis |
| boundary | Grenze |
| isolation / isolated | Isolation / isoliert |
| trusted adapter | vertrauenswürdiger Adapter |
| trusted bridge / trusted device bridge | vertrauenswürdige Brücke / vertrauenswürdige Gerätebrücke |
| host substrate | Host-Substrat |
| endpoint | Endpunkt |
| tunnel | Tunnel |
| pairing | Kopplung (koppeln) |
| ciphertext | Chiffretext |
| fail closed | im Fehlerfall sperren („fail closed“ only if needed once) |
| backdoor | Hintertür |
| digital sovereignty | digitale Souveränität |
| sandbox | Sandbox |
| firmware / hardware / software | Firmware / Hardware / Software |
| virtual machine | virtuelle Maschine |
| instruction set | Befehlssatz |
| verification | Verifikation |
| status: working / partial / planned | funktioniert / teilweise / geplant |
| user guide | Benutzerhandbuch |
| feature | Funktion |
| app | App (die App) |
| command line | Kommandozeile |
| slide show | Diashow |
| narrated | mit Erzählstimme |
| captions | Untertitel |
