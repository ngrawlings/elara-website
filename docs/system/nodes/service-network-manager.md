---
kernel: elara.service.network_manager
title: Network manager
group: services
status: working
summary: Applies the saved network settings to eth0, keeps a DHCP lease and saves changes.
summary_es: Aplica a eth0 la configuración de red guardada, mantiene la concesión DHCP y guarda los cambios.
summary_de: Wendet die gespeicherten Netzwerkeinstellungen auf eth0 an, holt die DHCP-Adresse und speichert Änderungen.
related: os-network, app-control-panel, app-taskbar, bin-ip, bin-dhcp
commit: 36742b3a8
---
## What it does

The network kernel, [[os-network]], forgets its settings at every restart. This service owns the saved ones in `/etc/networking/interfaces.json`, applies them at boot and changes them when an administrator asks.

## How it works

At start it reads the file. Missing keys fall back to DHCP, prefix 24, an MTU of 1500 and a retry every 60 seconds.

- **Static:** it sends the address to [[os-network]] and reports "started" once that answers.
- **DHCP:** it asks for a lease and reports "started" at once. A failed lease leaves the service running, and a repeating timer asks again until one is valid.

After each change it publishes `elara.service.network_manager.status`: mode, lease state, address, gateway, MTU and the last error. The addresses come from what the network kernel applied, not from what was requested.

## Talk to it

Send to `elara.service.network_manager`, worker 1:

- `NetworkManagerConfigSetRequest` with a mode and, for static, the address, prefix, gateway and MTU. The service applies it to eth0, writes the file and then replies.
- `NetworkManagerInterfaceSetRequest` switches eth0 on or off.

Both are for administrators: root, members of the root group and users in `/etc/sudoers`. The service checks the owner of the sending process; anyone else is answered `denied`. The reply goes only to the sender's own process.

To show the state, read the status record instead of asking. The network page of [[app-control-panel]] and the network menu of [[app-taskbar]] do both.

## Good to know

- Only eth0 can be configured. The loopback entry is always written back as 127.0.0.1/8.
- The interface changes before the file is saved. A `persist_failed` answer therefore means "applied, but gone after a restart".
- The file is written from scratch each time, so extra keys or comments you add are lost.
- One change at a time; a second one is answered `busy`.
- After a switch to static, a DHCP answer still on its way is ignored, so it cannot replace the address you set.
- Stopping the service leaves the address in place.
- There is no DNS setting: [[os-dns]] uses a fixed server.

## Where to start

- `elara-os/epa/app/service/network_manager/entry.e@network_manager_parse_config`: parsing, applying and saving.
- `elara-os/epa/app/service/service_protocol.em@NetworkManagerConfigSetRequest`: the requests, result codes and the status record.
- `elara-os/epa/app/control_panel/control_panel_network.em@control_panel_net_apply`: a complete client.
