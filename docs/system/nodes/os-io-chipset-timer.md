---
kernel: elara.os.io_chipset.timer
title: Timers and wall clock
title_es: Temporizadores y reloj
title_de: Timer und Uhrzeit
group: devices
status: working
summary: Wakes a worker after a delay or at an interval, and publishes the current time once a second.
summary_es: Despierta a un worker tras un retardo o cada cierto intervalo y publica la hora actual una vez por segundo.
summary_de: Weckt einen Worker nach einer Wartezeit oder regelmäßig und veröffentlicht jede Sekunde die aktuelle Zeit.
related: host, app-taskbar, app-persona, os-tcp
commit: 40117c5d4
---
## What it does

A worker in Elara OS does not sleep. If it wants to do something later, it asks this kernel for a timer and receives a message when the time has come. The same kernel keeps the system's clock.

## How it works

The [[host]] runs the real timers. This kernel checks each request, counts how many timers the sender has and forwards the request. When a timer fires, the host sends an `IoChipsetTimerEvent` directly to the worker named in the request. It does not pass through this kernel again.

The clock is a repeating timer of one second that this kernel sets for itself. On every tick it writes two shared records that any program may read:

- `elara.os.io_chipset.timer.wall_clock` holds Unix time, calendar date and time of day in UTC, and a millisecond counter that only goes up.
- `elara.os.io_chipset.timer.tick_sample` holds the tick number and nanoseconds, for finer timing between ticks.

## Talk to it

Send `IoChipsetTimerRequest` to `io_chipset_timer_request_ingress` with:

- the start opcode and a request id of your choice;
- your own process id, kernel uid and the worker that should be woken;
- a delay, and an interval with the repeat flag if it should go on.

Compare the event's `request_id` with yours and check `status`: anything but ok means that the timer did not fire normally. To stop a timer, send the cancel opcode with the same request id and worker. The fields `arg0` and `arg1` come back unchanged, which is handy for a counter or a slot number.

For the time of day, read the clock record. No message is needed.

## Good to know

- A timer can only be aimed at the kernel that asks for it.
- The shortest repeat interval is 10 ms and the longest delay is 24 hours.
- A program kernel may have 32 timers, a user 256 in all. A request over a limit is dropped without a reply.
- If your worker's queue is full when the timer fires, that tick is missed.
- The same request id and worker used again replaces the earlier timer.

## Where to start

- `elara-os/epa/io/chipset/io_chipset_protocol.em@IoChipsetTimerRequest`: messages, limits and the clock record.
- `elara-os/epa/io/chipset/io_chipset_authority.e@io_chipset_timer_request_ingress`: the checks and the clock.
- `elara-os/epa/app/persona/entry.e@persona_start_timer`: `persona_start_timer` is a short example of a client.
