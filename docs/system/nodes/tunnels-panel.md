---
kernel: org.elara.tunnels.panel.v0.1.x
title: Tunnels settings page
title_es: Página de ajustes de Tunnels
title_de: Einstellungsseite für Tunnels
group: packages
app: elara-tunnels
status: working
summary: The Tunnels page in Settings: shows every tunnel and lets you switch and tune it.
summary_es: La página Tunnels de Settings: muestra cada túnel y permite activarlo y ajustarlo.
summary_de: Die Seite „Tunnels“ in Settings: zeigt jeden Tunnel und lässt dich ihn schalten und anpassen.
related: tunnels-service, app-control-panel, tor-service
commit: 40117c5d4
---
## What it does

It is a plug-in of [[app-control-panel]], installed with Elara Tunnels. One page lists the service, its identity key and the tunnels. A second one shows a single tunnel with its traffic, route and encryption layers.

## How it works

The Control Panel launches this program when you open the page and sends it a `ControlPanelPluginAttach`. The plug-in reads the records that [[tunnels-service]] publishes, sends rows of text and buttons back, and ends with a commit. A click returns as a `ControlPanelPluginAction` with the button's number.

It has no timer. It asks the service for one notice at the next change, redraws when that arrives and asks again.

## Talk to it

You do not. It accepts the attach only from the Control Panel that launched it, and results only from the tunnels service. To write a page of your own, use it as an example: `register panel` in the install script adds the page, and the plug-in messages do the rest.

## Good to know

- It stores nothing. The layer editor keeps your changes until you press Apply; the service checks and saves them.
- A row holds at most 32 bytes of text, so long keys and addresses take two rows.
- Tor buttons are active only while [[tor-service]] has a circuit ready.
- It cannot create a tunnel. Edit the file and press Reload.

## Where to start

- `standalone-apps/elara-tunnels/panel/entry.e@kernel`: the whole plug-in.
- `standalone-apps/elara-tunnels/protocol/tunnels_protocol.em@TunnelsTunnelStatus`: the records it reads and the commands it sends.
