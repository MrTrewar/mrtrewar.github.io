// Loudness of the phase-6 sound in the game's mix (default volumes: effects 80 %, music 60 %):
// every piece per flow stage, every effect and the angel's fire stream per rate, rendered offline
// in Chrome (OfflineAudioContext), plain and A-weighted.
// node skate-3d/tools/audio/levels.mjs [--out datei.md]     (server on 4173 or TEST_URL)
import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import { ensureServer, launchBrowser } from "../browser/launch.mjs";

const LAB_URL = new URL("tools/audio/lab.html", process.env.TEST_URL || "http://127.0.0.1:4173/skate-3d/");
const CASES = Object.freeze([
  ["jungle", "Cruise", { flowStage: 0 }],
  ["jungle", "Flow", { flowStage: 1 }],
  ["jungle", "Fire", { flowStage: 2 }],
  ["jungle", "SPECIAL", { flowStage: 2, special: true }],
  ["jungle", "Startbild-Mix (Filter offen gemessen)", { scene: "menu" }],
  ["neon", "Cruise", { flowStage: 0 }],
  ["neon", "Fire", { flowStage: 2 }],
  ["dunes", "Cruise", { flowStage: 0 }],
  ["dunes", "Fire", { flowStage: 2 }],
  ["angel", "Start", { scene: "angel", angelTime: 0 }],
  ["angel", "ab 12 s", { scene: "angel", angelTime: 20 }],
]);

const { values } = parseArgs({ options: { out: { type: "string" } } });
await ensureServer(LAB_URL.href);
const browser = await launchBrowser();
const page = await browser.newPage();
await page.goto(LAB_URL.href);
const { songs, effects, fire } = await page.evaluate(async (cases) => {
  const levels = await import("./levels-page.mjs");
  const songs = [];
  for (const [song, label, options] of cases) songs.push([song, label, await levels.songLevels(song, options)]);
  return { songs, effects: await levels.effectLevels(), fire: await levels.fireLevels() };
}, CASES);
await browser.close();

const number = (value) => value.toFixed(1).replace(".", ",");
const lines = [
  "# Pegel Phase 6 (Effekte 80 %, Musik 60 %, nach dem Limiter)",
  "",
  "Lautheit = RMS über 50-ms-Fenster (Mittel über hörbare Fenster und 95. Perzentil), Spitze in dBFS. „RMS (A)“ ist dieselbe Messung mit A-Bewertung: So gewichtet das Ohr, und so klingt es auf kleinen Lautsprechern (tiefe Töne wie die Landung verlieren, helle Ticks nicht).",
  "",
  "## Stücke",
  "",
  "| Stück | Stufe | Spitze | RMS | RMS p95 | RMS (A) |",
  "| --- | --- | --- | --- | --- | --- |",
  ...songs.map(([song, label, level]) => `| ${song} | ${label} | ${number(level.peak)} | ${number(level.rms)} | ${number(level.p95)} | ${number(level.weighted)} |`),
  "",
  "## Effekte",
  "",
  "| Effekt | Spitze | RMS | RMS p95 | RMS (A) |",
  "| --- | --- | --- | --- | --- |",
  ...Object.entries(effects).map(([id, level]) => `| ${id} | ${number(level.peak)} | ${number(level.rms)} | ${number(level.p95)} | ${number(level.weighted)} |`),
  "",
  "## Dauerfeuer des Engels je Schussrate (ganzer Strom, Pausen mitgezählt)",
  "",
  "| Stufe | Abstand der Salven | Ticks je Sekunde | Spitze | Pegel | Pegel (A) |",
  "| --- | --- | --- | --- | --- | --- |",
  ...fire.map((row) => `| ${row.level} | ${String(row.interval).replace(".", ",")} s | ${number(row.perSecond)} | ${number(row.peak)} | ${number(row.stream)} | ${number(row.weighted)} |`),
  "",
];
const text = lines.join("\n");
if (values.out) await writeFile(values.out, text);
process.stdout.write(text);
