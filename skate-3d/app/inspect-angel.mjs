// Read-only diagnostics of the angel section for browser QA and captures (spec 16).
import { angelView } from "../render/angel-scene.mjs";
import { flight } from "./angel-flow.mjs";

// What the bots and the browser checks need of an enemy (tools/lab/angel-bots.mjs).
const enemyFacts = (enemy) => {
  const { kind, x, y, velX, velY, armed, warn, danger, halfWidth, halfHeight, form, step } = enemy;
  return { kind, x, y, velX, velY, armed, warn, danger, halfWidth, halfHeight, form, step };
};

export function angelFacts() {
  const run = flight.run;
  return {
    angel: {
      step: flight.step,
      posed: flight.posed,
      switched: flight.switched,
      active: angelView.active,
      grid: angelView.active ? angelView.grid : null,
      field: run ? { width: run.width, height: run.height } : null,
      time: run?.time ?? 0,
      x: run?.x ?? null,
      y: run?.y ?? null,
      score: run?.score ?? 0,
      kills: run?.kills ?? 0,
      chain: run?.chain ?? 0,
      over: run?.over ?? false,
      cause: run?.cause ?? null,
      invulnerable: run?.invulnerable ?? false,
      world: run?.world ?? null,
      enemies: run?.enemies.map(enemyFacts) ?? [],
      enemyShots:
        run?.enemyShots.map(({ kind, x, y, vx, vy, ay }) => ({ kind, x, y, vx, vy, ay })) ?? [],
      beams: run?.beams.map(({ step, x, y, dx, dy, width }) => ({ step, x, y, dx, dy, width })) ?? [],
      pickups: run?.pickups.map(({ kind, x, y }) => ({ kind, x, y })) ?? [],
      power: run ? { ...run.power } : null,
      drawnMeshes: angelView.actors?.drawnMeshes ?? 0,
      particles: angelView.actors?.activeParticles ?? 0,
    },
  };
}
