// Read-only diagnostics of the angel section for browser QA and captures (spec 16).
import { angelView } from "../render/angel-scene.mjs";
import { flight } from "./angel-flow.mjs";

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
      enemies: run?.enemies.map(({ kind, x, y, vx, vy }) => ({ kind, x, y, vx, vy })) ?? [],
      enemyShots: run?.enemyShots.map(({ x, y, vx, vy }) => ({ x, y, vx, vy })) ?? [],
      particles: angelView.actors?.activeParticles ?? 0,
    },
  };
}
