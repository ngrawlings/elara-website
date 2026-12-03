---
title: Run a command in the terminal
title_es: Ejecutar una orden en la terminal
title_de: Einen Befehl im Terminal ausführen
summary: From the Enter key in a terminal to the output of the command and its exit code.
summary_es: Desde la tecla Intro en una terminal hasta la salida de la orden y su código de salida.
summary_de: Von der Enter-Taste im Terminal bis zur Ausgabe des Befehls und seinem Exit-Code.
order: 5
commit: 40117c5d4
---
You type `cat notes.txt` and press Enter. [[bin-bash]] is already running for this terminal. It never runs a command
itself: it starts a second, short-lived bash for the line, and that one starts the command. This keeps a misbehaving command
away from the prompt.

Every command follows the same pattern, described in [[command-model]]: launch, start message, output events, exit event.

1. app-terminal -> os-shell | ShellSessionInput | The key press, with the secret token of this terminal session.
2. os-shell ~> bin-bash | CommandStdinEvent | The session router checks the token and passes the key to the bash of this session. Bash echoes it and, at Enter, has a complete line.
3. bin-bash -> os-process | ProcessPathLaunchRequest | The interactive bash asks for another `/usr/bin/bash`.
4. os-process ~> bin-bash | ProcessPathLaunchResult | It is running and has a PID.
5. bin-bash ~> bin-bash | CommandStartRequest | The new bash gets the line, the working folder and the address for its output.
6. bin-bash -> os-process | ProcessPathLaunchRequest | The one-shot bash recognises the word `cat` and asks for `/usr/bin/cat`. The process authority notes the sender's user: the command will run as the same one.
7. os-process -> os-filesystem | FileIoOpenRequest | First the installation manifest of the command is opened and checked, then the program file itself.
8. os-filesystem -> os-process | FileIoResponse | The file is open and its size is known, so a buffer can be reserved.
9. os-process -> os-filesystem | FileIoRequest | The program is read in pieces. Only one program is read at a time in the whole system.
10. os-filesystem -> os-process | FileIoLargeDataResponse | A piece of up to 64 KiB. This and the step before repeat until the image is complete.
11. os-process -> vm | | If the image is signed, the signatures must be valid. The VM creates the process; owner, parent and session are set; then it is activated.
12. os-process ~> bin-bash | ProcessPathLaunchResult | Status 0 and the PID. A refusal arrives here too, and bash prints "command not found" or the reason.
13. bin-bash ~> bin-cat | CommandStartRequest | The arguments, the working folder and where output, errors and input go. Only now does `cat` begin.
14. bin-cat ~> bin-bash | CommandStdoutEvent | Up to 512 bytes of output. How `cat` got them is the flow "Open and read a file".
15. bin-bash ~> bin-bash | CommandStdoutEvent | The one-shot bash passes the output to the interactive one. With `> file` it would collect it and write the file instead.
16. bin-bash ~> os-shell | CommandStdoutEvent | The interactive bash sends it on to the session router.
17. os-shell ~> app-terminal | ShellSessionOutput | The terminal draws the text.
18. bin-cat ~> bin-bash | CommandExitEvent | `cat` is done and reports its exit code. The one-shot bash reports the same code upwards and ends too.
19. bin-cat -> os-process | ProcessTerminateRequest | A command does not simply stop: it asks the process authority to end its own process.
20. vm -> os-entry | ProcessLifecycleEvent | The VM reports that the process is gone.
21. os-entry -> os-filesystem | ProcessLifecycleEvent | Anything the process left open is freed. The interactive bash, which has received the exit code, prints a new prompt.
