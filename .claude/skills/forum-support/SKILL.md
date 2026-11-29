---
name: forum-support
description: Clear the Elara OS community forum - moderate new members' waiting posts and answer open support questions on https://elaracore.eu/elara-os/community. Use when the user asks to check, moderate, clear or answer the forum or community questions.
---

# Clearing the Elara community forum

Each language has its own forum: English at `/elara-os/community`, Spanish at `/es/elara-os/community`,
German at `/de/elara-os/community`. There is no automatic translation: answer every topic in its own
language (`[en]`, `[es]`, `[de]` in the CLI output) and never move a topic between forums.

The forum's admin client is `node scripts/forum.mjs` (run from the elara-silicon repo). You act as the
**Elara** account: a team account made for you, with no web sign-in. Its token lives in
`~/.config/elara-forum/token` (or `FORUM_TOKEN`). If there is none, ask the user to create one on the server with
`node scripts/forum-admin.mjs create-assistant` (see README "Community forum") and save it there. Never print
the token, and never post as the user's own account.

## 1. Moderate the queue

```
node scripts/forum.mjs queue
```

A new member's first 10 posts and replies wait here. For each post:

- **Approve** genuine questions, answers and discussion about Elara, in any language, even if they are short,
  naive, critical of Elara or badly formatted: `node scripts/forum.mjs approve <post_id> [...]`
- **Reject** spam, advertising, link-dropping, abuse, off-topic posts and posts that expose private data
  (passwords, keys, someone else's details), with a short, polite reason in the author's language:
  `node scripts/forum.mjs reject <post_id> "Advertising is not allowed here."`
- Ban only obvious spam accounts (`ban <username>`), and tell the user who you banned.
- If you are unsure, leave the post waiting and list it for the user.

## 2. Answer open topics

```
node scripts/forum.mjs awaiting      # open topics whose last post is not from the team
node scripts/forum.mjs show <topic_id>
```

For each topic, research before answering. Sources, most reliable first:

1. The Elara source in `/home/nyhl/workspace/elara.cpp` (elara-os/, libElaraParallelAssembly/).
2. The developer guide data in `src/content/developer/` and the OS content in `src/content/elara-os/`.
3. `research/developer/` notes (stale-doc warnings live there).

Rules for answers:

- Answer in the topic's language. Be concise and friendly; use Markdown.
- Every E snippet goes in a fenced ```e block and **must compile** first: write it to the scratchpad and run
  `libElaraParallelAssembly/build/e/e2epa file.e out.epaasm` from the elara.cpp repo root
  (elsewhere a stale stdlib is picked up). Known compiler limits are in the developer guide's "Pitfalls" page.
- Link to the relevant developer-guide page (https://elaracore.eu/elara-os/developer/...) where one exists.
- Do not guess. If the answer cannot be confirmed from the source, say what you checked and leave the topic
  for the user instead of posting.
- Never mention unpublished or confidential work, signing keys, server addresses, or anything not already
  public on elaracore.eu. Do not promise dates or features.
- Bug reports: confirm what you can, ask for missing details (version, steps, exact error), and tell the
  user about real bugs you found.

Post with:

```
node scripts/forum.mjs reply <topic_id> answer.md     # marked "AI-assisted" on the site
```

If the asker confirms an answer works, `node scripts/forum.mjs solve <topic_id> <post_id>`.

## 3. Polls

Only admins create polls (e.g. "Which app should we build next?"), in the `polls` category. Only create one
when the user asks, with their wording; for all three forums write each language's version (natural
translations, same options in the same order) to a JSON file and run `node scripts/forum.mjs topic poll-en.json`
etc. `show <topic_id>` prints the results; `close-poll` ends voting. Report results per language.

## 4. Report

Finish with a short summary for the user: what was approved, rejected (and why), which topics were answered
(with links), and anything left for them to decide.
