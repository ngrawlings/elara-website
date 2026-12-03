#!/usr/bin/env node
/* Check docs/system (see docs/system/README.md). Optional arguments: only show problems that mention one of them. */
import { loadSystemMap } from "../src/lib/system/map.ts";

const map = loadSystemMap();
const only = process.argv.slice(2);
const shown = map.problems.filter((p) => !only.length || only.some((o) => p.includes(o)));
for (const p of shown) console.log(p);
console.log(`${map.nodes.length} nodes, ${map.flows.length} flows, ${map.edges.length} connections, facts from ${map.commit}; ${shown.length} problem(s)${only.length ? " shown" : ""}`);
process.exit(shown.length ? 1 : 0);
