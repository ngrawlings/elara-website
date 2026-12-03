---
kernel: elara.bin.agent
title: agent
group: commands
status: working
summary: Command-line client of the window manager’s agent UI, which lets an approved AI agent see and operate app windows.
summary_es: Cliente de línea de comandos de la interfaz de agentes del administrador de ventanas, que permite a un agente de IA aprobado ver y controlar las ventanas de las apps.
summary_de: Kommandozeilen-Client der Agenten-Oberfläche des Fenstermanagers, über die ein genehmigter KI-Agent App-Fenster sehen und bedienen kann.
related: command-model
commit: 40117c5d4
---
## What it does

Command-line client of the window manager’s agent UI, which lets an approved AI agent see and operate app windows.

## Usage

```text
agent windows
agent request PID
agent snapshot PID
agent click PID WIDGET
agent type PID TEXT
```

## Good to know

Guarded by an access-decision gate and a consent prompt.
