---
kernel: elara.os.partition_io
title: Partition IO
group: storage
status: working
summary: Publishes where each partition begins and ends, so the block authority can turn partition sectors into disk sectors.
summary_es: Publica dónde empieza y termina cada partición, para que la autoridad de bloques convierta sus sectores en sectores del disco.
summary_de: Veröffentlicht Anfang und Ende jeder Partition, damit die Block-Befugnis Partitionssektoren in Plattensektoren umrechnen kann.
related: os-io-chipset-block, os-ext4-driver, os-entry, host
commit: 36742b3a8
---
## What it does

Each partition gets a drive number of its own, 256 or higher, as if it were a separate disk. This kernel keeps the table
that says which real disk and which sectors are behind such a number.

## How it works

The partition table on the disk is read by the [[host]], not here. At start-up [[os-entry]] passes the result on as one
`PartitionRegistration` per partition. Partition IO writes each into one of eight shared records,
`elara.gpt.partition.0` to `.7`, which only [[os-io-chipset-block]] may read.

When the root partition has been recorded, it tells [[os-ext4-driver]] to start reading it
(`FileSystemBootAssetRequest`). Doing it in this order makes sure the first disk read can already be translated.

If a drive is attached later, the host sends the same registration. When it is detached, `PartitionRelease` frees its records.

## Talk to it

Only [[os-entry]] and the host do. There is nothing to ask and no reply.

## Good to know

- Eight partitions fit. When the table is full, a new one may push out a partition of another disk that is not ext4.
  Partitions known from start-up are never replaced.
- `PartitionScanRequest` only registers the kernel with [[os-entry]]. Despite its name it scans nothing.
- A partition's drive number is the disk number times 256 plus its index.

## Where to start

- `elara-os/epa/io/block/partition/partition_io_authority.e@register_partition`: `register_partition`.
- `elara-os/epa/io/block/partition/partition_io_protocol.em@partition_device_drive_id`: the record other kernels read.
