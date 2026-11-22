// The help dialog states the ride-v5 rules with the values of sim/constants.mjs. Rewritten in
// phase 3: the ride-v4 help (random trick pool, SHIFT for pro tricks, E to land, 130 km/h) is gone.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { STRINGS } from "../i18n/strings.de.mjs";
import {
  AIR,
  BOOST,
  COMBO,
  FLOW,
  GRIND,
  LANDING,
  PUSH,
  TEMPO,
  TRICK,
} from "../sim/constants.mjs";

// Phase 4: the help dialog is built from ui/views/dialog-view.mjs instead of index.html.
const helpMarkup = readFileSync(
  new URL("../ui/views/dialog-view.mjs", import.meta.url),
  "utf8",
);
const flatten = (value) =>
  typeof value === "string" ? [value] : Object.values(value).flatMap(flatten);
const help = flatten(STRINGS.help).join("\n");
const decimal = (value) => String(value).replace(".", ",");
const percent = (factor) => `${Math.round(Math.abs(factor - 1) * 100)} %`;

test("help states the ride-v5 controls and timing", () => {
  for (const key of ["D / Pfeil rechts", "A / Pfeil links", "SPACE", "W / Pfeil hoch", "S / Pfeil runter"])
    assert.ok(help.includes(key), key);
  assert.ok(help.includes(`bis ${percent(PUSH.max)} über`));
  assert.ok(help.includes(`bis ${percent(PUSH.min)} unter`));
  // Gate C, second showing: A/D move the rider in the frame and correct the flight in the air.
  assert.ok(help.includes("A/D fährst du im Bild nach vorn und zurück, auch in der Luft"));
  assert.ok(help.includes(`streckt den Sprung um bis zu ${Math.round(AIR.span * 100)} %`));
  assert.ok(help.includes(`kürzt den Sprung um bis zu ${Math.round(AIR.span * 100)} %`));
  assert.ok(help.includes(`${decimal(TRICK.grabPointsFrom)} Sekunden`));
  assert.ok(help.includes(`letzten ${decimal(LANDING.perfectRelease)} Sekunden`));
  assert.ok(help.includes(`${decimal(COMBO.ringSeconds.toFixed(1))} Sekunden nach einer Landung`));
  assert.ok(help.includes(`bis ×${COMBO.maxLinks}`));
  assert.ok(help.includes(`${FLOW.specialSeconds} Sekunden SPECIAL`));
  assert.ok(help.includes(`${GRIND.entryPoints} Punkte zum Einstieg und ${GRIND.pointsPerSecond} pro Sekunde`));
  assert.ok(help.includes(`Alle ${TEMPO.stageLength} Meter`));
  assert.ok(help.includes(`von ${Math.round(TEMPO.stageBase * 3.6)} bis ${Math.round(TEMPO.stageMax * 3.6)} km/h`));
  const flowShares = TEMPO.flowFactors.slice(1).map((factor) => Math.round((factor - 1) * 100));
  assert.ok(help.includes(`FLOW und FIRE legen ${flowShares.join(" und ")} % drauf`));
  const share = (value) => `${Math.round(value * 100)} %`;
  assert.ok(help.includes(`PERFECT ${share(BOOST.perfect)}, sauber ${share(BOOST.clean)}, SKETCHY ${share(BOOST.sketchy)}, höchstens ${share(BOOST.max)}`));
  assert.ok(help.includes(`um ${FLOW.decayPerSecond} pro Sekunde`));
  assert.ok(help.includes("R startet niemals neu"));
});

test("the quick help says that A/D move the rider, also in the air", () => {
  assert.ok(STRINGS.intro.quickKeys[0].includes("[A] [D] bewegen, auch in der Luft"));
  assert.ok(STRINGS.intro.quickTouch[0].includes("[←] [→] bewegen, auch in der Luft"));
});

// Gate C (2026-11-22): "Weiter Transfer" became "Push-Lücke" (orange arrows); "Bremssteine" is new.
test("help explains push gaps, brake stones, precision targets, cosmetics and local-only progress", () => {
  for (const text of ["Gelbe Streifen", "Kurzes Ziel", "Push-Lücke", "Orange Pfeile", "Bremssteine", "Blaue Steine", "innerhalb eines einzigen Runs", "Freischaltung erfolgt am Run-Ende", "rein kosmetisch", "gleiche Sprungweite", "Kein globales Leaderboard"]) {
    assert.ok(help.includes(text), text);
  }
  assert.match(helpMarkup, /id: "deck-status"[^}]+role: "status"/);
  assert.match(
    helpMarkup,
    /id: "help-close-top"[^}]+"data-i18n-attr": "aria-label:help.closeLabel"/,
  );
  assert.equal(STRINGS.help.closeLabel, "Hilfe schließen");
  for (const list of ["controls", "course"])
    assert.match(helpMarkup, new RegExp(`helpList\\("${list}"\\)`));
});
