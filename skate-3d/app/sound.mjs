// When which sound plays (spec 9, phase 6). Sound is on by default and starts with the first
// gesture on the page (spec 15: "nach dem ersten Tippen"); the switch in the settings stays and is
// stored. Start screen: the world's piece behind the closed headphone filter; a run opens it,
// flow stage and SPECIAL pick the voices; the angel section has its own piece. Pause, the 3-2-1, a
// crash, the angel transition, the result card and a hidden tab are silent (every source ends).
// iOS: the context starts in the gesture; after "interrupted" the next gesture resumes it.
import { fireInterval } from "../angel/power.mjs";
import { mixFor } from "../audio/mix.mjs";
import { songOfWorld } from "../audio/songs/index.mjs";
import { view } from "../render/scene.mjs";
import { flight } from "./angel-flow.mjs";
import { audio, session } from "./session.mjs";
import { storedSettings } from "./settings.mjs";
import {
  resetAngelWatch,
  resetRideWatch,
  watchAngel,
  watchFlap,
  watchRide,
} from "./sound-events.mjs";

const GESTURES = Object.freeze(["pointerup", "touchend", "keydown", "click"]);
const FLAP = Object.freeze({ rise: 0.36, flight: 0.5 });

const watched = { run: null, angel: null, rising: false };

export function applySoundSettings() {
  const stored = storedSettings();
  audio.setEnabled(stored.sound);
  audio.setVolumes({ effects: stored.effects / 100, music: stored.music / 100 });
}

// From a gesture (also the click on the sound switch): starts or resumes the context.
export async function unlockSound() {
  if (!storedSettings().sound || document.hidden) return false;
  const ok = await audio.unlock();
  if (ok) updateSound();
  return ok;
}

export function wireSound() {
  applySoundSettings();
  for (const type of GESTURES)
    document.addEventListener(type, unlockSound, { capture: true, passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) audio.engine.suspend();
    else if (session.state === "intro") unlockSound();
  });
}

function sceneNow() {
  const { state, run } = session;
  if (state === "intro") return { scene: "menu", song: songOfWorld(view.world?.index ?? 0), mix: mixFor({ scene: "menu" }) };
  if (state === "playing")
    return {
      scene: "ride",
      song: songOfWorld(session.tutorial ? 0 : view.world.index),
      mix: mixFor({ flowStage: run.flowStage, special: run.special }),
    };
  if (state === "angel" && flight.run)
    return { scene: "angel", song: "angel", mix: mixFor({ scene: "angel", angelTime: flight.run.time }) };
  return { scene: "silent" };
}

function watch() {
  const { run, state, visualTime } = session;
  if (run !== watched.run) {
    watched.run = run;
    resetRideWatch(run);
  }
  if (state === "playing") watchRide(run, visualTime);
  const rising = flight.step === "transition" && flight.posed;
  if (rising && !watched.rising) audio.play("angel.rise");
  watched.rising = rising;
  if (rising) watchFlap(visualTime, FLAP.rise);
  if (flight.run !== watched.angel) {
    watched.angel = flight.run;
    resetAngelWatch();
  }
  if (state === "angel" && flight.run) {
    watchFlap(visualTime, FLAP.flight);
    watchAngel(flight.run, fireInterval(flight.run.power));
  }
}

// Every frame from the loop.
export function updateSound() {
  if (!audio.running) return;
  const { scene, song, mix } = sceneNow();
  audio.setScene(scene, { song, mix });
  audio.ride(session.run, session.state === "playing");
  watch();
  audio.pump();
}

export const soundFacts = () => audio.facts();
