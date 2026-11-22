// Camera variants against the preview goal of spec section 11 ("Nahkante im Bild ≥ 0,8 s" at Fire):
// seconds before the take-off edge at which the near edge of the next target enters the frame,
// for fixed widths and anchors. Phase 3 used it to choose the camera; the game camera itself is
// measured by report.mjs (windows). node skate-3d/tools/lab/camera-variants.mjs [--seeds 200]
import { parseArgs } from "node:util";

import { ANCHOR, riderAnchor } from "../../side-camera.mjs";
import { TEMPO } from "../../sim/constants.mjs";
import { planTakeoff } from "./plan.mjs";
import {
  FIXED_STEP,
  Run,
  cruiseTempo,
  farEdge,
  forceFlow,
  nearEdge,
  nextRequired,
  supportOf,
} from "./run-copy.mjs";
import { dispersedSeeds, markdownTable, quantile } from "./stats.mjs";

const FIRE = 2;
const STAGES = 6;
const fixed = (anchor) => () => anchor;
// Widths are the whole-scale widths of the reference screens (1440×900 at ratio 1: 30 or 45,
// ratio 2: 30, 36 or 45; 844×390 at ratio 3: 31.6 or 39.5).
export const VARIANTS = Object.freeze([
  ["30 Einheiten, 30 % (Stand Teil 1)", 30, fixed(ANCHOR.slow)],
  ["30 Einheiten, 22 % fest", 30, fixed(ANCHOR.fast)],
  ["30 Einheiten, 12 % fest", 30, fixed(0.12)],
  ["30 Einheiten, 30→22 % nach Tempo", 30, riderAnchor],
  ["31,6 Einheiten, 30→22 % nach Tempo", 31.625, riderAnchor],
  ["36 Einheiten, 30 % fest", 36, fixed(ANCHOR.slow)],
  ["36 Einheiten, 30→22 % nach Tempo (gewählt, Desk)", 36, riderAnchor],
  ["39,5 Einheiten, 30→22 % nach Tempo (gewählt, 844×390)", 39.5, riderAnchor],
  ["45 Einheiten, 30 % fest", 45, fixed(ANCHOR.slow)],
  ["45 Einheiten, 30→22 % nach Tempo", 45, riderAnchor],
]);

// Preview seconds of every measured take-off in the last stage, per variant.
export function measureVariants(seeds) {
  const previews = VARIANTS.map(() => []);
  for (const seed of dispersedSeeds(seeds)) {
    const run = new Run(seed);
    let measured = null;
    while (!run.dead && run.distance < TEMPO.stageLength * STAGES) {
      forceFlow(run, FIRE);
      const support = supportOf(run);
      if (support && measured !== support.id && run.landingTime > 0.05) {
        measured = support.id;
        const target = nextRequired(run, support);
        if (target && support.motif !== "start" && run.stage === STAGES - 1) {
          const gap = nearEdge(target) - farEdge(support);
          VARIANTS.forEach(([, width, anchor], index) => {
            const ahead = (1 - anchor(cruiseTempo(run))) * width;
            previews[index].push((ahead - gap) / run.speed);
          });
        }
      }
      const plan = support ? planTakeoff(run) : null;
      run.setAction("jump", Boolean(plan && run.distance >= plan.pressAt));
      run.tick(FIXED_STEP);
    }
  }
  return previews;
}

function main() {
  const { values } = parseArgs({
    options: { seeds: { type: "string", default: "200" } },
  });
  const previews = measureVariants(Number(values.seeds));
  const rows = VARIANTS.map(([label], index) => {
    const values = previews[index];
    const p10 = quantile(values, 0.1);
    return [
      label,
      p10.toFixed(2),
      Math.min(...values).toFixed(2),
      quantile(values, 0.5).toFixed(2),
      p10 >= 0.8 ? "erreicht" : "verfehlt",
    ];
  });
  process.stdout.write(
    `Vorschau bei Fire in Etappe ${STAGES}, ${values.seeds} Seeds, ${previews[0].length} Absprünge (Sekunden vor der Absprungkante)\n\n` +
      markdownTable(
        ["Kamera", "Nahkante p10", "kleinste", "Median", "Ziel ≥ 0,8 s"],
        rows,
      ) +
      "\n",
  );
}

if (import.meta.url === `file://${process.argv[1]}`) main();
