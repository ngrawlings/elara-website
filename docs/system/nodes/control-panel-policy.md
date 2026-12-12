---
kernel: elara.control_panel.policy
title: Policy page tool
title_es: Herramienta de la página Policy
title_de: Werkzeug der Seite Policy
group: apps
status: working
app: control-panel
summary: The process behind the Control Panel's Policy page: shows which remote media features the installation denies, and lets root allow or deny them.
summary_es: El proceso tras la página Policy del Panel de control: muestra qué funciones multimedia remotas deniega la instalación y permite a root activarlas o denegarlas.
summary_de: Der Prozess hinter der Seite Policy der Systemsteuerung: Er zeigt, welche Remote-Medienfunktionen die Installation verbietet, und lässt root sie erlauben oder verbieten.
related: app-control-panel, bin-policy, service-remote-desktop, service-indexed-records
commit: 36742b3a8
---
## What it does

The page lists the five features of the mainframe policy (sound out, microphone, camera, video streams, audio compression), each with Allow and Deny, and a profile row with Allow all and Deny all. It is the page form of [[bin-policy]]; both edit the same row.

## How it works

It is one of the Control Panel's two built-in plugins: [[app-control-panel]] launches it by path the first time the page is selected and sends `ControlPanelPluginAttach`. The tool describes its page as data: rows with a label, a value and up to two buttons, sent as `ControlPanelPluginRow` messages and shown together once `ControlPanelPluginCommit` arrives. A button press comes back as `ControlPanelPluginAction`.

Run by root, the tool reads the policy row from [[service-indexed-records]] and writes it on each button. After a save it asks its own session's [[service-remote-desktop]] relay to read the policy again, so the change holds there at once; other sessions take it with their next media message. The page shows a change only once the records service has stored it.

Run by anyone else, the page has no buttons. It shows what the session's relay publishes that it enforces, because only root's processes can read the row.

## Good to know

- The attach is taken only from the process that launched the tool, actions only from that process for its slot, and records replies only from the root-owned records service and only for the request waited for.
- A click while a read or a save runs is ignored.
- A row that cannot be read is shown as everything denied, which is what the relays enforce then. Saving from that state writes a readable row again.

## Where to start

- `elara-os/epa/app/control_panel/tools/policy/entry.e@policy_tool_ingress`: attach, actions and records replies.
- `elara-os/epa/app/control_panel/control_panel_plugin_protocol.em@ControlPanelPluginRow`: how a plugin describes its page.
