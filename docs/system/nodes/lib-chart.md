---
library: lib/chart
title: lib/chart
group: libraries
status: working
summary: Draws column, bar, line, area, pie, doughnut and scatter charts.
summary_es: Dibuja gráficos de columnas, barras, líneas, áreas, circulares, de anillo y de dispersión.
summary_de: Zeichnet Säulen-, Balken-, Linien-, Flächen-, Kreis-, Ring- und Punktdiagramme.
related: office-sheets, lib-ui, lib-pdf, std-num
commit: 40117c5d4
---
## What it does

The charts of [[office-sheets]], written so that any app could use them. A chart is described once and then turned into a list of shapes that can go to the screen or to a PDF, so both look the same.

## Talk to it

1. `ch_init`, then `ch_set_title`, `ch_add_series`, `ch_add_category` and `ch_add_point` describe the chart.
2. `ch_render` works out axes, legend and labels and writes the list of shapes.
3. `cd_emit_rtc` draws the list on a rich text surface from [[lib-ui]], or `cd_emit_pdf` on a page from [[lib-pdf]].

## Good to know

At most 16 series of 512 points. Values are 64-bit floats and an empty cell becomes a gap. Axis steps, colours and the position of the legend imitate Excel. Text is measured with the fixed widths in [[lib-font]], so the drawing side never has to measure. There is no interaction: hover and selection are up to the app.
