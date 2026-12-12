---
kernel: org.elara.office.sheets.v0.1.x
title: Elara Sheets
group: packages
status: partial
summary: The spreadsheet: a sparse cell store, named sheets, charts and CSV export. Formulas are stored but not calculated yet.
summary_es: La hoja de cálculo: almacén disperso de celdas, hojas con nombre, gráficos y exportación CSV. Las fórmulas se guardan, pero aún no se calculan.
summary_de: Die Tabellenkalkulation: sparsamer Zellspeicher, benannte Blätter, Diagramme und CSV-Export. Formeln werden gespeichert, aber noch nicht berechnet.
related: app-model, office-word, lib-chart, std-num, lib-font, app-software-centre
app: elara-sheets
commit: 36742b3a8
---
## What it does

Holds tables of text, numbers and true/false values on several sheets, draws charts from them and exports CSV.

## How it works

Built like [[office-word]]: a form for the frame and menus, rich-text surfaces for the content, and an engine that does no input or output itself.

- **Cells** live in a hash table, so the full grid of 1,048,576 rows by 16,384 columns can be addressed while only filled cells use memory. Each cell keeps the text you typed, plus a 64-bit floating-point value if it is a number.
- **Sheets** have a permanent id besides their position. Charts refer to the id, so renaming a sheet does not lose them.
- **The grid view** draws only the visible cells. The sheet tabs and every chart are surfaces of their own, floating over the grid.
- **Charts** come from [[lib-chart]], which turns a data range into shapes and text.

Keys, menus and buttons become the same command codes. As in Word, bursts of input are collected into one frame, and the next frame waits until [[os-window-manager]] has handled the last one.

## Good to know

- A typed formula is kept as text and not evaluated. There is no XLSX and no Open or Save. CSV export of the current sheet is the only way to get data out, and closing the window discards the rest.
- The CSV goes to your Documents folder, named after the sheet, and replaces a file of that name.
- The formula bar does not follow your typing until you finish the cell. Updating it on each key would send the whole form again.
- Up to 255 sheets. Names follow Excel's rules, with at most 31 characters.
- Sum, average and count in the status bar cover the current selection.

## Where to start

- `standalone-apps/elara-office/sheets/engine/cell_store.em@cs_init`: the data structure, with its reasoning.
- `standalone-apps/elara-office/sheets/sheet_commands.em@sk_key`: keyboard behaviour and CSV.
- `standalone-apps/elara-office/sheets/entry.e@kernel`: the app around it.
- `standalone-apps/elara-office/sheets/SHEETS_CHECKLIST.md`: the roadmap.
