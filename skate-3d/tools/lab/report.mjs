// Balancing lab: measures the current rules and compares them with the goals of spec section 11.
// node skate-3d/tools/lab/report.mjs [--quick] [--detail] [--only windows,survival,tricks,rhythm,economy] [--out datei.md]
import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import { RULESET } from "../../simulation.mjs";
import { measureEconomy } from "./measure-economy.mjs";
import { measureRhythm } from "./measure-rhythm.mjs";
import { measureSurvival } from "./measure-survival.mjs";
import { measureTricks } from "./measure-tricks.mjs";
import { measureWindows } from "./measure-windows.mjs";
import { markdownTable } from "./stats.mjs";
import {
  TARGETS,
  evaluateTarget,
  formatGoal,
  formatMetric,
} from "./targets.mjs";

// Seed counts as used for the evidence of 2026-11-14; --quick is for smoke tests only.
const MEASUREMENTS = Object.freeze({
  windows: {
    run: measureWindows,
    full: { seeds: 60, seconds: 60 },
    quick: { seeds: 4, seconds: 30 },
  },
  survival: { run: measureSurvival, full: { seeds: 80 }, quick: { seeds: 4 } },
  tricks: {
    run: measureTricks,
    full: { seeds: 300, seconds: 120 },
    quick: { seeds: 6, seconds: 40 },
  },
  rhythm: {
    run: measureRhythm,
    full: { seeds: 300, seconds: 60 },
    quick: { seeds: 6, seconds: 30 },
  },
  economy: {
    run: measureEconomy,
    full: { seeds: 300, seconds: 120 },
    quick: { seeds: 4, seconds: 60 },
  },
});

function readOptions() {
  const { values } = parseArgs({
    options: {
      quick: { type: "boolean", default: false },
      detail: { type: "boolean", default: false },
      only: { type: "string", default: Object.keys(MEASUREMENTS).join(",") },
      out: { type: "string" },
    },
  });
  const only = values.only
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  const unknown = only.filter((name) => !MEASUREMENTS[name]);
  if (unknown.length)
    throw new Error(`Unbekannte Messung: ${unknown.join(", ")}`);
  return { ...values, only };
}

export function runMeasurements(names, quick) {
  return names.map((name) => {
    const measurement = MEASUREMENTS[name];
    const started = Date.now();
    const result = measurement.run(
      quick ? measurement.quick : measurement.full,
    );
    return { ...result, seconds: (Date.now() - started) / 1000 };
  });
}

export function targetTable(metrics) {
  return markdownTable(
    ["Kennzahl", "Ziel v5", "Laut Spezifikation", "Gemessen", "Status"],
    TARGETS.map((target) => {
      const value = metrics[target.metric];
      const status =
        target.from && !Number.isFinite(value)
          ? `erst mit ${target.from}`
          : evaluateTarget(target, value);
      const note = target.phase ? ` (hängt von Phase ${target.phase} ab)` : "";
      return [
        target.label,
        formatGoal(target),
        target.today,
        formatMetric(target, value),
        status + note,
      ];
    }),
  );
}

async function main() {
  const options = readOptions();
  const results = runMeasurements(options.only, options.quick);
  const metrics = Object.assign({}, ...results.map((result) => result.metrics));
  const sections = [
    `# Labor-Bericht (Regelversion ${RULESET}${options.quick ? ", Schnellmodus" : ""})`,
    `Messungen: ${results.map((result) => `${result.id} ${result.seconds.toFixed(1)} s`).join(", ")}.`,
    "## Zielwerte aus Abschnitt 11",
    targetTable(metrics),
  ];
  if (options.detail)
    sections.push(
      "## Einzelmessungen",
      ...results.map((result) => result.markdown),
    );
  const text = `${sections.join("\n\n")}\n`;
  if (options.out) await writeFile(options.out, text);
  process.stdout.write(text);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    process.stderr.write(`${error.stack || error}\n`);
    process.exit(1);
  });
}
