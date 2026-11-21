// Hands the simulated surfaces to the active world. The scroll is snapped to the pixel grid,
// so every surface moves by whole game pixels and keeps its sub-pixel offset (no shimmer).
import { session } from "../app/session.mjs";
import { snapToGrid } from "./pixel-grid.mjs";
import { view } from "./scene.mjs";

export function releaseAllEntities() {
  view.world.releaseSurfaces();
}

export function updateEntities() {
  const { run } = session;
  view.world.syncSurfaces(run.entities, snapToGrid(run.distance));
}

export const surfaceRecords = () => view.world?.surfaceRecords || [];
