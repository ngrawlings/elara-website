---
kernel: elara.os.entropy
title: Entropy authority
group: core
status: working
summary: Gives any process random bytes for keys and nonces, and gives none until it is properly seeded.
summary_es: Da a cualquier proceso bytes aleatorios para claves y nonces, y no entrega ninguno hasta tener una semilla adecuada.
summary_de: Gibt jedem Prozess Zufallsbytes für Schlüssel und Nonces, aber erst, wenn es ordentlich initialisiert ist.
related: lib-crypto, os-user, os-io-chipset-timer, os-filesystem
commit: 36742b3a8
---
## What it does

Elara OS has no hardware random source. This authority collects randomness in software, keeps it in one pool and hands
out bytes on request. Use it for anything secret: keys, nonces, salts, tokens.

## How it works

[[os-entry]] starts it when the root file system is mounted. It mixes four inputs into the pool (the code is in
[[lib-crypto]]):

- the [[host]]'s own random generator
- the wall clock
- a 32-byte seed file kept from the previous run, which only system kernels can read
- the exact times of 16 timer events from [[os-io-chipset-timer]], which vary with how busy the machine is

Before it gives out a single byte it derives the next seed and writes it over the file. A restart can therefore never
repeat an earlier state, even if the other inputs do. While running, it mixes in fresh input every minute and stores a
new seed every ten minutes and after every 64 answers.

Two workers share the work. The public one checks the request and adds who sent it; the private one owns the pool.

## Talk to it

Send `EntropyRequest` to worker 1, `entropy_request_ingress`. Set your request id, the worker that should get the
answer, and a length from 1 to 64. Leave the other fields at 0. The reply is `EntropyResponse`, and it goes to the
process that asked: you cannot direct it elsewhere.

Check `status` before using `data`:

| Status | Meaning |
| --- | --- |
| 0 | `length` bytes are valid |
| 1 | not seeded yet: ask again a little later |
| 2 | length outside 1 to 64 |
| 3 | the seed could not be stored: no bytes will be given in this run |

## Good to know

- Requests are limited per second: 32 from one process, 128 from one user, 512 in total. A request over the limit, or
  with a reply worker outside 1 to 255, gets no answer at all. Ask for 64 bytes once rather than for 4 bytes 16 times.
- If your mailbox is full, the answer is lost. Do not wait for it forever.
- A failed seed file at start-up is a hard failure on purpose. It refuses rather than give out bytes a restart could repeat.
- For shuffling or animation, the `rng_fill` of [[std-common]] needs no message.

## Where to start

- `elara-os/epa/registry/entropy/entropy_protocol.em@EntropyRequest`: the request, the response and the status codes.
- `elara-os/epa/registry/entropy/entropy_authority.e@ELARA_NOTE`: the note at the top explains the design.
- `elara-os/epa/lib/crypto/entropy_pool.em@entropy_pool_extract`: the pool itself.
