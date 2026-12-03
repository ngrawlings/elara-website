# The Elara OS system map

Everything behind <https://elaracore.eu/elara-os/developer/system>, as plain files. Humans read the site; an AI can read
these files, or the same content as Markdown from the site, starting at
<https://elaracore.eu/elara-os/developer/system/md/index.md>.

| Folder | What | Who writes it |
| --- | --- | --- |
| `facts/*.json` | Workers, message types, access lists, message routes, library functions | `scripts/extract-system-map.py`, never by hand |
| `nodes/*.md` | One file per part of the system: what it is, how it works, how to use it | People and AI, checked against the source |
| `flows/*.md` | What happens, step by step, when something common happens | People and AI, every step checked against the facts |
| `source.json` | The source commit and its date, the lines of symbols named in the pages, how far each page is behind | The same script |
| `groups.json` | The layers of the chart, top to bottom | By hand |

Check everything: `node scripts/check-system-map.mjs`. The site build runs the same checks and fails on an error.

Refresh the facts after the OS changes (the repository is only read, whatever is checked out; about three minutes):

    python3 scripts/extract-system-map.py /path/to/elara.cpp <commit or ref>

## Age

Every page has `commit:`, the elara.cpp commit its text was last checked against. The site shows it with its date. After
a refresh, a page whose part of the source has changed since says in how many commits. To bring such a page up to date,
read what changed (`git log -p <its commit>..<new commit> -- <its folder>`), correct the text, set `commit:` to the new
commit and run the script again. Never move `commit:` forward without checking the text.

## Pointing to the source

Pages never quote source code or configuration. They name a place as `` `path@symbol` `` (a worker, function, type,
router, define, or `kernel` for the kernel block) and the site shows `path:line`. The script finds the line again at every
refresh, so it stays right when code moves. After adding references, run the script with `--refs`: it takes a second.

## A node: `nodes/<id>.md`

The file name is the node's id and its address. For a kernel it is the kernel id without `elara.` and with dashes:
`elara.os.dns` is `os-dns`. Also: `_` becomes `-`, `elara.cli.x` is `bin-x`, `modules.font` is `modules-font`,
`org.elara.tor.service.v0.1.x` is `tor-service`, the library `lib/net` is `lib-net` and `std/common` is `std-common`.
Parts without facts: `host`, `vm`, `e-compiler`, `native-compiler`, `app-model`, `command-model`.

    ---
    commit: 40117c5d4
    kernel: elara.os.dns
    title: DNS resolver
    group: network
    status: working
    summary: Turns host names into IPv4 addresses for any program that asks.
    summary_es: …
    summary_de: …
    related: os-udp, bin-dig
    ---
    ## What it does
    ## How it works
    ## Talk to it
    ## Good to know
    ## Where to start

- `kernel:` names a kernel's facts; `library:` a library's (`lib/net`, `std/common`). A part that is neither (the host,
  the VM) has no facts; `source:` lists its folders, so its age can still be counted.
- `title_es` / `title_de` are optional; product names stay as they are. `app:` is the slug of its page under
  `/elara-os/apps`.
- `status` is `working`, `partial` or `planned`, judged from the source. Be conservative.
- `summary` is one sentence, at most 160 characters: it is what the chart shows (Spanish and German may run to 200).
- Link to another node as `[[os-udp]]`. Markdown: paragraphs, `##`/`###`, lists, tables, code fences, `code`, **bold**.
- Do not repeat worker lists, field tables or routes: the page shows those from the facts. Explain what they mean.
- Use only the sections that have something to say.

## A flow: `flows/<id>.md`

    ---
    commit: 40117c5d4
    title: Look up a host name
    title_es: …
    title_de: …
    summary: …
    summary_es: …
    summary_de: …
    order: 5
    ---
    One or two paragraphs of context.

    1. bin-dig -> os-dns | DnsResolveARequest | What happens and why.
    2. os-dns ~> bin-dig | DnsResolveAResult | …

- `->` is a message to a kernel named in the sender's source: it must be in the sender's facts.
- `~>` is a message to an address known only at run time (a reply route, a process id).
- Either way the receiver must accept that message type. Leave the type empty (`| |`) only for a step that is not an E
  message: the host, the VM, a library call inside one process.

## What never goes in here

No source code, no unfixed security weaknesses or ways around a check, no keys, passwords, internal addresses or
test credentials, and nothing about unpublished projects.
