---
kernel: elara.app.control_panel
title: Control Panel
group: apps
status: working
summary: The Settings window: built-in pages that each talk to the part they configure, plus pages supplied by separate tool and plugin processes.
summary_es: La ventana Settings: páginas propias que hablan con la parte que configuran, más páginas que aportan procesos de herramientas y complementos.
summary_de: Das Fenster Settings: eingebaute Seiten, die direkt mit dem zuständigen Systemteil sprechen, dazu Seiten aus eigenen Tool- und Plugin-Prozessen.
related: app-model, control-panel-users, tunnels-panel, os-shell, service-network-manager, os-frame-io, os-secure-devices, app-assistant
app: control-panel
commit: 40117c5d4
---
## What it does

Hosts every settings page in one window. It holds little itself: each page reads a published record and sends its change to the part that owns the setting.

## How it works

| Page | Who it talks to |
| --- | --- |
| Users | [[control-panel-users]], a separate process |
| Display | [[os-frame-io]]: reads the published mode list, requests a mode |
| Performance | the session shell ([[os-shell]]), which saves and applies the switches |
| Network | [[service-network-manager]] |
| Language & Keyboard | the shell for the running session, plus `~/.config/locale.json` |
| Themes | a private draft, saved and exported as files |
| Elara | the assistant's settings file, and Anthropic's sign-in over [[os-tcp]] |
| Secure devices | [[os-secure-devices]] |

Most pages are drawn by hand; the themes page runs on [[lib-ui]]. The dispatch worker knows which process may send each kind of reply and checks that before anything else, see [[app-model]].

**Plugins.** An installed package can add a page with `register panel` in its install script, which writes `/etc/control-panel/plugins.json`. The first time you select the page, the panel launches the plugin through [[os-process]]. The plugin never draws. It describes its page as rows, and the panel paints them. [[tunnels-panel]] is the working example.

## Talk to it

A plugin process answers three messages:

1. `ControlPanelPluginAttach` arrives when the page is opened. Push the page back as `ControlPanelPluginRow` messages followed by one `ControlPanelPluginCommit` with the same revision number.
2. `ControlPanelPluginAction` arrives when the user presses a button. It carries the action id you put in the row.
3. Send a new revision whenever something changes. Rows show only after their commit, so a page is never half updated.

## Good to know

- Four plugins at most, 14 rows each, 32 bytes per label and value, two buttons per row. A plugin translates its own text.
- The Users tool has an older protocol of its own that only carries user state. New pages should use the plugin protocol.
- A display mode is checked again at the moment of the click, so an outdated list cannot request a wrong mode.
- Theme changes are drafts in this process until you save or export them.

## Where to start

- `elara-os/epa/app/control_panel/control_panel_plugin_protocol.em@ControlPanelPluginAttach`: read this to write a plugin.
- `elara-os/epa/app/control_panel/entry.e@control_panel_state_ingress`: the host and the simple pages.
- `elara-os/epa/app/control_panel/control_panel_locale.em@control_panel_send_locale_panel` and the other `control_panel_*.em` files: one page each.
