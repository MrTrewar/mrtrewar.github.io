// Loudness of the phase-6 sound in the game's mix (default volumes: effects 80 %, music 60 %):
// every piece per flow stage, every effect and the angel's fire stream per rate, rendered offline
// in Chrome (OfflineAudioContext), plain and A-weighted.
// node skate-3d/tools/audio/levels.mjs [--out datei.md]     (server on 4173 or TEST_URL)
import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import { ANGEL_GROUP, SONG_DATA } from "../../audio/songs/index.mjs";
import { ensureServer, launchBrowser } from "../browser/launch.mjs";

const LAB_URL = new URL("tools/audio/lab.html", process.env.TEST_URL || "http://127.0.0.1:4173/skate-3d/");
// Every piece at its quietest and fullest mix; the first piece also in between. Measured over
// one whole run of the form, so both parts count.
const RIDE = Object.freeze([
  ["Cruise", { flowStage: 0 }],
  ["Fire", { flowStage: 2 }],
]);
const FIRST = Object.freeze([
  ["Cruise", { flowStage: 0 }],
  ["Flow", { flowStage: 1 }],
  ["Fire", { flowStage: 2 }],
  ["SPECIAL", { flowStage: 2, special: true }],
  ["Startbild-Mix (Filter offen gemessen)", { scene: "menu" }],
]);
const FLIGHT = Object.freeze([
  ["Start", { scene: "angel", angelTime: 0 }],
  ["ab 12 s", { scene: "angel", angelTime: 20 }],
]);
const formSeconds = (song) => (song.bars * song.beatsPerBar * 60) / song.bpm;
const CASES = Object.values(SONG_DATA).flatMap((song, index) => {
  const mixes = song.group === ANGEL_GROUP ? FLIGHT : index === 0 ? FIRST : RIDE;
  return mixes.map(([label, options]) => [song.id, label, options, formSeconds(song)]);
});

const { values } = parseArgs({ options: { out: { type: "string" } } });
await ensureServer(LAB_URL.href);
const browser = await launchBrowser();
const page = await browser.newPage();
await page.goto(LAB_URL.href);
const { songs, effects, fire } = await page.evaluate(async (cases) => {
  const levels = await import("./levels-page.mjs");
  const songs = [];
  for (const [song, label, options, seconds] of cases)
    songs.push([song, label, await levels.songLevels(song, options, seconds)]);
  return { songs, effects: await levels.effectLevels(), fire: await levels.fireLevels() };
}, CASES);
await browser.close();

const number = (value) => value.toFixed(1).replace(".", ",");
const lines = [
  "# Pegel Phase 6, Runde 2 (Effekte 80 %, Musik 60 %, nach dem Limiter)",
  "",
  "Lautheit = RMS über 50-ms-Fenster (Mittel über hörbare Fenster und 95. Perzentil), Spitze in dBFS. „RMS (A)“ ist dieselbe Messung mit A-Bewertung: So gewichtet das Ohr, und so klingt es auf kleinen Lautsprechern (tiefe Töne wie die Landung verlieren, helle Ticks nicht).",
  "",
  "## Stücke",
  "",
  "| Stück | Stufe | Spitze | RMS | RMS p95 | RMS (A) |",
  "| --- | --- | --- | --- | --- | --- |",
  ...songs.map(([song, label, level]) => `| ${SONG_DATA[song].title} | ${label} | ${number(level.peak)} | ${number(level.rms)} | ${number(level.p95)} | ${number(level.weighted)} |`),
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
