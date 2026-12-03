---
kernel: elara.app.assistant
title: Elara (assistant chat)
group: apps
status: partial
summary: The chat window of the built-in assistant: keeps the conversation, calls the Claude API itself and draws the answers as bubbles.
summary_es: La ventana de chat de la asistente integrada: guarda la conversación, llama a la API de Claude y dibuja las respuestas como burbujas.
summary_de: Das Chatfenster der eingebauten Assistentin: Es hält das Gespräch, ruft die Claude-API selbst auf und zeichnet die Antworten als Sprechblasen.
related: app-model, app-control-panel, app-persona, app-taskbar, lib-claude, bin-claude
app: elara-assistant
commit: 40117c5d4
---
## What it does

Shows a conversation with Claude. The tray icon, the desktop mascot ([[app-persona]]) and the Start menu all open this same window. It answers and explains; it does not operate the system yet.

## How it works

The window is a form (see [[app-model]]). One state worker owns the conversation and works through phases: read the settings, load the certificate root store, idle, ask, wait for the answer.

A question takes this path:

1. The settings file is read again, so a sign-in made a moment ago counts. An expired token is refreshed first and the new one saved.
2. [[lib-claude]] builds the request. The app resolves the host through [[os-dns]] and talks TLS over [[os-tcp]] in its own process.
3. The answer is kept twice: as plain text for the window, and as the API's original content, which is sent back unchanged with the next question.
4. The bubbles are laid out with [[lib-font]] metrics and published to [[os-window-manager]] as rich text.

A failed question is rolled back out of the conversation, so the next one starts from a valid history.

The app also sets a mood (such as thinking) in the session settings, which the mascot follows.

## Talk to it

Any app in the session may open it: send the session shell ([[os-shell]]) a `ShellAppKeyLaunchRequest` with the key `assistant`. The shell raises the open window or starts one, never a second. There is no message for asking a question from another program; in a terminal use [[bin-claude]].

## Good to know

- Model and sign-in live in `~/.config/elara-assistant.json`, created readable by the user only and written by [[app-control-panel]].
- A question is given up after 120 seconds. Only one can be out at a time.
- The transcript holds up to 96 entries and 48 KiB of text; then you start a new chat. Closing the window ends the conversation.
- Answers are requested as plain text. Markdown is not drawn and nothing streams.

## Where to start

- `elara-os/epa/app/assistant/entry.e@assistant_state_ingress`: the phases and the network events.
- `elara-os/epa/app/assistant/assistant_view.em@av_layout`: bubble layout.
- `elara-os/epa/app/assistant/assistant_settings.em@as_parse`: the settings file, shared with the Control Panel.
