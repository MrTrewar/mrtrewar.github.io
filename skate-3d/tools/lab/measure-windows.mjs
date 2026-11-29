// Jump windows and preview over generated courses (spec 4.2 and section 11, since gate C on
// 2026-11-22), in closed form (course-windows.mjs, checked against the simulation in
// tools/sim-obstacles.test.mjs): the window with the right input per flow stage, the share of jumps
// that need push or brake, and how early the next target and the push arrows are in view at Fire.
import { TEMPO } from "../../sim/constants.mjs";
import { stageAt, stageBase } from "../../sim/physics.mjs";
import {
  courseOf,
  inputTempo,
  jumpsOf,
  needsInput,
  stageWindows,
} from "./course-windows.mjs";
import { VIEW_WIDTHS, farEdge, forwardView, nearEdge } from "./run-copy.mjs";
import { dispersedSeeds, formatSummary, markdownTable, quantile } from "./stats.mjs";

const FLOW_NAMES = ["Cruise", "Flow", "Fire"];
const FIRE = 2;
const KINDS = Object.freeze({ push: "Push-Lücke", brake: "Bremsstein/-ziel", free: "frei" });
const kindOf = ({ target }) => target.demand ?? "free";

// Seconds before the take-off edge at which the near edge of the target enters the frame, and
// (push gaps) since when the arrows at the edge are in view, both at Fire with the right input.
// Phase 5: the right input is the one the target asks for (none for a free jump), not the one with
// the longest window (pushing towards a long free target gave a longer window and a faster, so
// shorter, preview).
function previewAt(jump, width) {
  const base = stageBase(stageAt(farEdge(jump.support)));
  const speed = inputTempo(base, FIRE, jump.target.demand ?? "none");
  const ahead = forwardView(width, base * TEMPO.flowFactors[FIRE]);
  const gap = nearEdge(jump.target) - farEdge(jump.support);
  return {
    near: (ahead - gap) / speed,
    // The arrows sit at the far edge: in view once the rider is `ahead` away from it (counted at
    // the pushed tempo, the fastest approach).
    cue: ahead / speed,
  };
}

function collect(seeds, stages) {
  const jumps = dispersedSeeds(seeds).flatMap((seed) =>
    jumpsOf(courseOf(seed, TEMPO.stageLength * stages)).filter(
      (jump) => stageAt(farEdge(jump.support)) < stages,
    ),
  );
  return { jumps, last: jumps.filter((jump) => stageAt(farEdge(jump.support)) === stages - 1) };
}

export function measureWindows({ seeds, stages = 6 }) {
  const { jumps, last } = collect(seeds, stages);
  const byStage = FLOW_NAMES.map((name, stage) => {
    const windows = jumps.map((jump) => ({ kind: kindOf(jump), ...stageWindows(jump, stage) }));
    return { name, windows };
  });
  const needing = jumps.filter(needsInput).length / jumps.length;
  const screens = Object.entries(VIEW_WIDTHS);
  const previews = screens.map(([screen, width]) => {
    const values = last.map((jump) => ({ kind: kindOf(jump), ...previewAt(jump, width) }));
    const near = (kinds) => quantile(values.filter((value) => kinds.includes(value.kind)).map((value) => value.near), 0.1);
    const cues = values.filter((value) => value.kind === "push").map((value) => value.cue);
    return { screen, width, free: near(["free", "brake"]), push: near(["push"]), cue: Math.min(...cues) };
  });
  const rows = byStage.flatMap(({ name, windows }) =>
    Object.entries(KINDS).map(([kind, label]) => {
      const list = windows.filter((window) => window.kind === kind).map((window) => window.ms);
      return [name, label, list.length, formatSummary(list), Math.round(Math.min(...list))];
    }),
  );
  const kindShare = Object.entries(KINDS).map(([kind, label]) => [
    label,
    `${Math.round((jumps.filter((jump) => kindOf(jump) === kind).length / jumps.length) * 1000) / 10} %`,
  ]);
  return {
    id: "windows",
    metrics: {
      minJumpWindowMs: Math.min(...byStage.flatMap(({ windows }) => windows.map((window) => window.ms))),
      needsInputShare: needing,
      previewNearTopP10: Math.min(...previews.map((preview) => preview.free)),
      previewPushCueMin: Math.min(...previews.map((preview) => preview.cue)),
    },
    markdown: [
      `### Sprungfenster mit der richtigen Eingabe (${seeds} Seeds, ${stages} Etappen, ${jumps.length} Sprünge)`,
      markdownTable(["Flow-Stufe", "Art", "Sprünge", "Fenster ms Median (p10-p90)", "Kleinstes ms"], rows),
      `Sprünge, die ohne Eingabe nicht zu schaffen sind: ${Math.round(needing * 1000) / 10} %.`,
      markdownTable(["Art", "Anteil der Sprünge"], kindShare),
      `### Vorschau bei Fire in Etappe ${stages} (Sekunden vor der Absprungkante)`,
      markdownTable(
        ["Bildschirm", "Sichtbreite", "Nahkante frei/Bremse p10", "Nahkante Push-Lücke p10", "Push-Pfeile im Bild, kleinster Wert"],
        previews.map((preview) => [preview.screen, preview.width.toFixed(1), preview.free.toFixed(2), preview.push.toFixed(2), preview.cue.toFixed(2)]),
      ),
    ].join("\n\n"),
  };
}
