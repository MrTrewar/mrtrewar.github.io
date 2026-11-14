// Keeps one scene object per simulated surface, rebuilt when the world theme changes.
import { session } from "../app/session.mjs";
import { view } from "./scene.mjs";

export const objectMeshes = new Map();

function releaseEntity(object) {
  view.scene.remove(object);
  object.traverse((child) => {
    if (child.isInstancedMesh) child.dispose();
  });
}

export function releaseAllEntities() {
  for (const object of objectMeshes.values()) releaseEntity(object);
  objectMeshes.clear();
}

export function updateEntities() {
  const { run } = session;
  const live = new Set(run.entities.map((entity) => entity.id));
  for (const [id, object] of objectMeshes) {
    if (live.has(id)) continue;
    releaseEntity(object);
    objectMeshes.delete(id);
  }
  for (const entity of run.entities) {
    let object = objectMeshes.get(entity.id);
    if (object && object.userData.level !== view.world.index) {
      releaseEntity(object);
      objectMeshes.delete(entity.id);
      object = null;
    }
    if (!object) {
      object = view.world.surface(entity);
      view.scene.add(object);
      objectMeshes.set(entity.id, object);
    }
    object.position.set(0, entity.y, entity.z);
  }
}
