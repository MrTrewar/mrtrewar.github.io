// Jump windows per flow stage without push or brake, and how early the next target is in view
// (spec 4.2 guarantees, section 11 "kleinstes Sprungfenster" and "Nahkante im Bild").
import {
  FIXED_STEP,
  MS_PER_TICK,
  Run,
  VIEW_WIDTHS,
  cloneRun,
  cruiseTempo,
  farEdge,
  forceFlow,
  forwardView,
  nearEdge,
  nextRequired,
  supportOf,
} from "./run-copy.mjs";
import { planTakeoff } from "./plan.mjs";
import { dispersedSeeds, formatSummary, markdownTable, quantile } from "./stats.mjs";
import { TEMPO } from "../../sim/constants.mjs";

const FLIGHT_TICKS = 200;
const FLOW_NAMES = ["Cruise", "Flow", "Fire"];

function landsForward(walker, support, stage) {
  const probe = cloneRun(walker);
  probe.setAction("jump", true);
  for (let tick = 0; tick < FLIGHT_TICKS && !probe.dead; tick++) {
    forceFlow(probe, stage);
    probe.tick(FIXED_STEP);
    if (tick === 0) probe.setAction("jump", false);
    if (probe.support !== null && tick > 2) {
      const surface = supportOf(probe);
      return nearEdge(surface) >= farEdge(support) - 0.01;
    }
  }
  return false;
}

// Longest run of press ticks (no push, no brake) that carries the rider to a forward surface.
export function jumpWindowMs(run, stage) {
  const support = supportOf(run);
  const walker = cloneRun(run);
  const scanFrom = farEdge(support) - walker.speed * 1.8;
  let longest = 0;
  let current = 0;
  for (let tick = 0; tick < 600 && !walker.dead; tick++) {
    const stillThere = walker.support === support.id || (walker.support === null && walker.coyote > 0);
    if (!stillThere) break;
    if (walker.distance >= scanFrom) {
      current = landsForward(walker, support, stage) ? current + 1 : 0;
      longest = Math.max(longest, current);
    }
    forceFlow(walker, stage);
    walker.tick(FIXED_STEP);
  }
  return longest * MS_PER_TICK;
}

// Seconds before the take-off edge at which the near and the far edge of the target come into view.
// The forward view follows the game camera: the rider moves from 30 to 22 % with the cruise tempo.
function preview(run, support, target, viewWidth) {
  const ahead = forwardView(viewWidth, cruiseTempo(run));
  const edge = farEdge(support);
  return {
    near: (ahead - (nearEdge(target) - edge)) / run.speed,
    far: (ahead - (farEdge(target) - edge)) / run.speed,
  };
}

function measureRun(seed, stage, stages) {
  const run = new Run(seed);
  const jumps = [];
  let measured = null;
  while (!run.dead && run.distance < TEMPO.stageLength * stages) {
    forceFlow(run, stage);
    const support = supportOf(run);
    if (support && measured !== support.id && run.landingTime > 0.05) {
      measured = support.id;
      const target = nextRequired(run, support);
      if (target && support.motif !== "start")
        jumps.push({
          stage: run.stage,
          window: jumpWindowMs(run, stage),
          preview: Object.fromEntries(
            Object.entries(VIEW_WIDTHS).map(([name, width]) => [name, preview(run, support, target, width)]),
          ),
        });
    }
    const plan = support ? planTakeoff(run) : null;
    run.setAction("jump", Boolean(plan && run.distance >= plan.pressAt));
    run.tick(FIXED_STEP);
  }
  return { jumps, died: run.dead };
}

export function measureWindows({ seeds, stages = 6 }) {
  const byStage = [0, 1, 2].map((stage) => {
    const runs = dispersedSeeds(seeds).map((seed) => measureRun(seed, stage, stages));
    return { stage, jumps: runs.flatMap((result) => result.jumps), deaths: runs.filter((result) => result.died).length };
  });
  const windows = byStage.flatMap((entry) => entry.jumps.map((jump) => jump.window));
  const top = byStage[2].jumps.filter((jump) => jump.stage === stages - 1);
  const screens = Object.keys(VIEW_WIDTHS);
  const nearP10 = Object.fromEntries(screens.map((name) => [name, quantile(top.map((jump) => jump.preview[name].near), 0.1)]));
  const farP10 = Object.fromEntries(screens.map((name) => [name, quantile(top.map((jump) => jump.preview[name].far), 0.1)]));
  const rows = byStage.map((entry) => [
    FLOW_NAMES[entry.stage],
    entry.jumps.length,
    formatSummary(entry.jumps.map((jump) => jump.window)),
    Math.round(Math.min(...entry.jumps.map((jump) => jump.window))),
    entry.deaths,
  ]);
  const previewRows = screens.map((name) => [name, VIEW_WIDTHS[name].toFixed(1), nearP10[name].toFixed(2), farP10[name].toFixed(2)]);
  return {
    id: "windows",
    metrics: {
      minJumpWindowMs: Math.min(...windows),
      previewNearTopP10: Math.min(...Object.values(nearP10)),
      previewFarTopP10: Math.min(...Object.values(farP10)),
    },
    markdown: [
      `### Sprungfenster ohne Pushen oder Bremsen (${seeds} Seeds, ${stages} Etappen)`,
      markdownTable(["Flow-Stufe", "Sprünge", "Fenster ms Median (p10-p90)", "Kleinstes ms", "Stürze des Bots"], rows),
      `### Vorschau bei Fire in Etappe ${stages} (p10, Sekunden vor der Absprungkante)`,
      markdownTable(["Bildschirm", "Sichtbreite", "Nahkante", "Fernkante"], previewRows),
    ].join("\n\n"),
  };
}
