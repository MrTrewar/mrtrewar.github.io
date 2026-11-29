// Hands the simulated surfaces to the active world. The scroll is snapped to the pixel grid,
// so every surface moves by whole game pixels and keeps its sub-pixel offset (no shimmer).
// Since phase 5 the course props (beats, cassette, posts, obstacles, gate) follow the same scroll.
import { session } from "../app/session.mjs";
import { snapToGrid } from "./pixel-grid.mjs";
import { view } from "./scene.mjs";

export function releaseAllEntities() {
  view.world.releaseSurfaces();
  view.props.clear();
}

export function updateEntities() {
  const { run } = session;
  const scroll = snapToGrid(run.distance);
  view.world.syncSurfaces(run.entities, scroll, run.time);
  view.props.sync(run.props, scroll, run.time, view.world.index);
}

export const surfaceRecords = () => view.world?.surfaceRecords || [];
