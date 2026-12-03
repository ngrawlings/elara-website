---
library: lib/autoproject
title: lib/autoproject
group: libraries
status: working
summary: The text protocol with which the IDE keeps an AI agent working through a task list.
summary_es: El protocolo de texto con el que el IDE mantiene a un agente de IA trabajando en una lista de tareas.
summary_de: Das Textprotokoll, mit dem die IDE einen KI-Agenten eine Aufgabenliste abarbeiten lässt.
related: app-ide, lib-claude
commit: 40117c5d4
---
## What it does

The Auto Project tab of [[app-ide]] gives an agent one task at a time. This library writes the standard instructions and reads the one line that says how it went: `DONE:`, `QUESTION:` or `CHOSEN:`. It never judges the work.

## Talk to it

`ap_put_system` writes the rules the agent must follow, `ap_put_task` and `ap_put_start` a task, `ap_put_choose` and `ap_put_open_task` the list to pick from. All append text to a buffer and return the new end. `ap_scan_reply` finds the result line in an answer, and `ap_read_task_id` the task an agent chose.

## Good to know

A reply without a result line gets one reminder, `ap_put_nudge`; after that the IDE parks the task as blocked. The library knows nothing about the IDE, the network or files, so it can be tested alone. The requests to the model go through [[lib-claude]].
