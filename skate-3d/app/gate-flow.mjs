// World change at the stage gate (spec 4.3): when the rider passes the boundary, the last frame
// of the old world is frozen and dissolves into the new one (gate-dissolve.mjs); the palette
// blends over in updatePalette. The "Erste Line" stays in the jungle.
import { GateDissolve } from "../gate-dissolve.mjs";
import { view } from "../render/scene.mjs";
import { showWorldArrival } from "../ui/hud.mjs";
import { audio, session } from "./session.mjs";
import { settings } from "./settings.mjs";

export const gate = new GateDissolve();

const targetWorld = () => (session.tutorial ? 0 : session.run.worldIndex);

function freezeFrame() {
  const { renderer, post } = view;
  const canvas = renderer.domElement;
  // The frozen texture must not be read while it is written.
  post.setFade(1);
  post.freeze(
    renderer,
    { backdrop: view.backdrop, play: view.scene, overlay: view.overlay, camera: view.camera },
    canvas.width,
    canvas.height,
  );
}

// Called once per frame before the world update; switches when the stage has a new world.
export function updateGate(playing) {
  if (playing && targetWorld() !== view.world.index) {
    if (!settings.reducedMotion) {
      freezeFrame();
      gate.start(session.visualTime);
    }
    view.world.setLevel(targetWorld());
    showWorldArrival();
    audio.hit("bank");
  }
  if (gate.active) view.post.setFade(gate.update(session.visualTime));
}

export function resetGate() {
  gate.reset();
  view.post?.setFade(1);
}
