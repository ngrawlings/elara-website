---
title: Start a service
title_es: Iniciar un servicio
title_de: Einen Dienst starten
summary: At boot, the service manager reads its list, has each service launched as its user and asks it to start.
summary_es: Al arrancar, el gestor de servicios lee su lista, hace lanzar cada servicio con su usuario y le pide que empiece.
summary_de: Beim Booten liest der Dienstmanager seine Liste, lässt jeden Dienst unter seinem Benutzer starten und stößt ihn an.
order: 9
commit: 40117c5d4
---
Launching a service and starting it are two separate things. First the process authority creates a process from the executable. Then that process gets a `ServiceStartRequest`, does its set-up, and answers when it is ready.

The steps follow the boot. The Elara Tunnels service is the example, because it runs under an account of its own. `service start tunnels` does the same without the service manager: the `service` command reads the same file and sends the same lookup, launch and start messages itself.

1. service-service-manager -> service-service-manager | ServiceStartRequest | The manager begins by sending itself a start request.
2. service-service-manager -> os-filesystem | FileIoOpenRequest | It opens `/etc/services.json`.
3. os-filesystem ~> service-service-manager | FileIoResponse | It gets a handle and the file's size.
4. service-service-manager -> os-filesystem | FileIoRequest | It reads the file, at most 4096 bytes.
5. os-filesystem ~> service-service-manager | FileIoDataResponse | The entries marked `boot` go into a table of up to 16 services. The next steps run for one entry at a time, in file order.
6. service-service-manager -> os-user | UserLookupRequest | This entry names the user `tunnels`. An entry without a user skips this and runs as root.
7. os-user ~> service-service-manager | UserLookupResult | The uid comes back. If the user does not exist, nothing is launched.
8. service-service-manager -> os-process | ProcessQueryRequest | Is the service already running? The manager walks the process table, one record per request.
9. os-process ~> service-service-manager | ProcessQueryResult | A process with the same path and the same owner would be taken over. Here there is none.
10. service-service-manager -> os-process | ProcessPathLaunchInternalRequest | The manager asks for the launch as that uid. Only a root sender may choose the owner.
11. os-process -> os-filesystem | FileIoOpenRequest | The process authority opens the app's manifest and executable and reads them.
12. os-filesystem -> os-process | FileIoLargeDataResponse | The image is checked against the manifest and the signature rules.
13. os-process -> vm | | The virtual machine creates the process and loads its kernels. The owner is now fixed.
14. os-process ~> service-service-manager | ProcessPathLaunchResult | The manager learns the process id and records it. It also goes on to the next entry at this point.
15. service-service-manager ~> tunnels-service | ServiceStartRequest | The new process is asked to start, at its worker 1.
16. tunnels-service -> os-filesystem | FileIoOpenRequest | It does its own set-up: here, reading its tunnels.
17. tunnels-service -> os-tcp | TcpListenRequest | It opens its ports.
18. tunnels-service ~> service-service-manager | ServiceStartResult | It answers that it runs. Only the process that was launched may give this answer.
19. service-service-manager -> os-io-chipset-timer | IoChipsetTimerRequest | If a launch or start fails and the entry allows retries, a timer is set. After a success, any waiting timer is cancelled.
20. service-service-manager -> host | | When the last service has been launched, the manager tells the host that this boot worked.
