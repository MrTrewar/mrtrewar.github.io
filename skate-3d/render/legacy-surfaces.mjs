// One scene group per surface for the worlds that still use the pre-relaunch builders
// (Neon District, Pharaoh Dunes) until phase 5 part 2 rebuilds them. Slopes and kickers are tilted
// about their middle, moving roofs and crumbling plates follow render/surface-pose.mjs.
import { surfacePose } from "./surface-pose.mjs";

const riseOf = (entity) => (entity.endY ?? entity.y) - entity.y;
export class LegacySurfaces {
  constructor(play) {
    this.play = play;
    this.groups = new Map();
  }

  release(id) {
    const group = this.groups.get(id);
    this.play.remove(group);
    group.traverse((child) => {
      if (child.isInstancedMesh) child.dispose();
    });
    this.groups.delete(id);
  }

  clear() {
    for (const id of [...this.groups.keys()]) this.release(id);
  }

  // build(entity) returns a new group for the active world; level marks which world built it.
  sync(entities, scroll, level, build, time = 0) {
    const live = new Set(entities.map((entity) => entity.id));
    for (const id of [...this.groups.keys()])
      if (!live.has(id) || this.groups.get(id).userData.level !== level)
        this.release(id);
    for (const entity of entities) {
      if (!this.groups.has(entity.id)) {
        const group = build(entity);
        this.play.add(group);
        this.groups.set(entity.id, group);
      }
      const group = this.groups.get(entity.id);
      const pose = surfacePose(entity, scroll, time);
      const rise = riseOf(entity);
      group.visible = pose.visible;
      group.rotation.x = Math.atan2(rise, entity.length);
      group.position.set(0, entity.y + rise / 2 + pose.drop, scroll - pose.at);
    }
  }

  get records() {
    return [...this.groups.entries()].map(([id, group]) => ({
      id,
      level: group.userData.level,
      type: group.userData.type,
      precision: Boolean(group.userData.precision),
      runwayLights: group.userData.runwayLights,
    }));
  }
}
