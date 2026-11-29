// Camera variants against the preview goal of spec section 11 ("Nahkante im Bild ≥ 0,8 s" at Fire):
// seconds before the take-off edge at which the near edge of the next target enters the frame, per
// view width and rider anchor, split by obstacle kind. Phase 3 used it to choose the anchor 30→22 %,
// gate C (2026-11-22) to choose 30→15 % over 13→20.9 m/s. Closed form over the generated course
// (course-windows.mjs). node skate-3d/tools/lab/camera-variants.mjs [--seeds 200]
import { parseArgs } from "node:util";

import { riderAnchor } from "../../side-camera.mjs";
import { TEMPO } from "../../sim/constants.mjs";
import { stageAt, stageBase } from "../../sim/physics.mjs";
import { courseOf, inputTempo, jumpsOf, stageWindows } from "./course-windows.mjs";
import { farEdge, nearEdge } from "./run-copy.mjs";
import { dispersedSeeds, markdownTable, quantile } from "./stats.mjs";

const FIRE = 2;
const STAGES = 6;
const linear = (slow, fast, from, to) => (tempo) =>
  slow + (fast - slow) * Math.min(1, Math.max(0, (tempo - from) / (to - from)));
const PHASE_3 = linear(0.3, 0.22, 9.5, 18);
// Widths are the whole-scale widths of the reference screens (1440×900 at ratio 2: 36 or 45,
// 844×390 at ratio 3: 39.5).
export const VARIANTS = Object.freeze([
  ["36 Einheiten, 30→22 % (Phase 3)", 36, PHASE_3],
  ["36 Einheiten, 30→22 % über 13→21 m/s", 36, linear(0.3, 0.22, 13, 20.9)],
  ["36 Einheiten, 30→15 % über 13→21 m/s (gewählt, Desk)", 36, riderAnchor],
  ["36 Einheiten, 30→12 % über 13→21 m/s", 36, linear(0.3, 0.12, 13, 20.9)],
  ["39,5 Einheiten, 30→22 % (Phase 3)", 39.5, PHASE_3],
  ["39,5 Einheiten, 30→15 % (gewählt, 844×390)", 39.5, riderAnchor],
  ["45 Einheiten, 30→22 % (Phase 3)", 45, PHASE_3],
  ["45 Einheiten, 30→12 %", 45, linear(0.3, 0.12, 13, 20.9)],
]);

// Preview seconds of every jump in the last stage at Fire, per variant and kind.
export function measureVariants(seeds) {
  const previews = VARIANTS.map(() => ({ free: [], push: [] }));
  for (const seed of dispersedSeeds(seeds))
    for (const jump of jumpsOf(courseOf(seed, TEMPO.stageLength * STAGES))) {
      if (stageAt(farEdge(jump.support)) !== STAGES - 1) continue;
      const base = stageBase(STAGES - 1);
      const speed = inputTempo(base, FIRE, stageWindows(jump, FIRE).best);
      const cruise = base * TEMPO.flowFactors[FIRE];
      const gap = nearEdge(jump.target) - farEdge(jump.support);
      const kind = jump.target.demand === "push" ? "push" : "free";
      VARIANTS.forEach(([, width, anchor], index) =>
        previews[index][kind].push(((1 - anchor(cruise)) * width - gap) / speed),
      );
    }
  return previews;
}

function main() {
  const { values } = parseArgs({ options: { seeds: { type: "string", default: "200" } } });
  const previews = measureVariants(Number(values.seeds));
  const rows = VARIANTS.map(([label], index) => {
    const { free, push } = previews[index];
    const p10 = quantile(free, 0.1);
    return [
      label,
      p10.toFixed(2),
      Math.min(...free).toFixed(2),
      quantile(push, 0.1).toFixed(2),
      p10 >= 0.8 ? "erreicht" : "verfehlt",
    ];
  });
  process.stdout.write(
    `Vorschau bei Fire in Etappe ${STAGES}, ${values.seeds} Seeds (Sekunden vor der Absprungkante)\n\n` +
      markdownTable(
        ["Kamera", "Nahkante frei/Bremse p10", "kleinste", "Nahkante Push-Lücke p10", "Ziel ≥ 0,8 s (frei/Bremse)"],
        rows,
      ) +
      "\n",
  );
}

if (import.meta.url === `file://${process.argv[1]}`) main();
