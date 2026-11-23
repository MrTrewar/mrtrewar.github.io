// The angel section in the run lifecycle (spec 16.1, 16.2): after the crash the rider rises as
// an angel in the skate picture, the frame freezes and dissolves into the angel sky, the shooter
// runs on a fixed step until the first hit, then the summed result card. Space, Enter or a tap
// skip from 0.4 s until the shooter starts. `?angel=off` keeps the old crash of spec 3.7.
import { AngelRun } from "../angel/angel-run.mjs";
import { ANGEL_STEP, PLAYER } from "../angel/constants.mjs";
import { totalResult } from "../angel/score.mjs";
import {
  HIT_EFFECT,
  TRANSITION,
  dissolveAmount,
  riseHeight,
} from "../angel/transition.mjs";
import {
  angelAxis,
  clearAngelInput,
  dragTarget,
  keepDragInside,
} from "../input/angel-input.mjs";
import {
  enterAngelPose,
  flapAngel,
  leaveAngelPose,
} from "../render/angel-figure.mjs";
import {
  CHEST_HEIGHT,
  angelScreenPoint,
  angelView,
  enterAngelScene,
  leaveAngelScene,
  renderAngelFrame,
} from "../render/angel-scene.mjs";
import { ANCHOR_TEXEL, SPRITE_TEXELS } from "../render/rider-sprite.mjs";
import { riderView, toGamePixel } from "../render/rider.mjs";
import { view } from "../render/scene.mjs";
import { rig } from "../rider/rig.mjs";
import {
  hideAngelHud,
  showAngelTitle,
  showSkipHint,
  updateAngelHud,
} from "../ui/angel-hud.mjs";
import { $ } from "./dom.mjs";
import { angelFromQuery } from "./query-options.mjs";
import { audio, session } from "./session.mjs";
import { settings } from "./settings.mjs";

const MAX_BACKLOG = 0.15;
const SEED_MIX = 0x5bd1e995;
// Flap periods (s): quick while rising, steady in flight, slower with reduced motion.
const FLAP = Object.freeze({ rise: 0.36, flight: 0.5, calm: 0.8 });
const BLINK = 0.1;
// Skate panels that make no sense over the angel sky.
const SKATE_PANELS = Object.freeze(["hud", "rider-tags"]);
const START = Object.freeze({ glide: 0.45, climbSpeed: 6 });

export const flight = {
  step: null,
  posed: false,
  switched: false,
  run: null,
  skate: null,
  accumulator: 0,
  glideFrom: null,
  climb: 0,
  downAt: 0,
  finish: () => {},
};

export const angelEnabled = () => angelFromQuery(location.search);
export const angelStep = () => flight.step;
const age = () => session.visualTime - session.crashAt;

// skate: the booked skate result; finish(angelResult | null) shows the summed card.
export function beginAngel(skate, finish) {
  Object.assign(flight, {
    step: "transition",
    posed: false,
    switched: false,
    run: null,
    skate,
    accumulator: 0,
    glideFrom: null,
    climb: 0,
    finish,
  });
}

function end(angelResult) {
  flight.step = "card";
  showSkipHint(false);
  showAngelTitle(false);
  flight.finish(totalResult(flight.skate, angelResult));
}

export function skipAngel() {
  if (flight.step !== "transition") return false;
  end(null);
  return true;
}

function onAngelEvent(event) {
  const { actors } = angelView;
  if (event.type === "kill") {
    actors.burst(event.kind, event.x, event.y, 16, 8);
    audio.hit("aftershock");
  } else if (event.type === "hit")
    actors.burst(event.kind, event.x, event.y, 3, 4);
  else if (event.type === "over") {
    actors.burst("angel", event.x, event.y, 40, 10);
    audio.hit("crash");
  }
}

// The frozen skate frame (without the rider) dissolves into the angel sky; the rider glides on
// from where it was on screen.
function switchToAngel() {
  const { renderer, post } = view;
  const rise = riseHeight(age());
  const [skateX, skateY] = toGamePixel(
    riderView.anchor.position.z,
    riderView.anchor.position.y + rise + CHEST_HEIGHT,
  );
  const skateScale = view.grid.scale;
  post.setFrame({ shift: 0, rider: null, shadow: null });
  const canvas = renderer.domElement;
  const layers = {
    backdrop: view.backdrop,
    play: view.scene,
    overlay: view.overlay,
    camera: view.camera,
  };
  post.freeze(renderer, layers, canvas.width, canvas.height);
  const field = enterAngelScene();
  const { grid } = angelView;
  const units = (pixels) => (pixels * skateScale) / grid.scale / 16;
  flight.glideFrom = {
    x: units(skateX) - angelView.width / 2,
    y: units(skateY - view.grid.gameHeight) + angelView.height,
  };
  flight.run = new AngelRun({
    seed: (session.run.initialSeed ^ SEED_MIX) >>> 0,
    width: field.width,
    height: field.height,
    onEvent: onAngelEvent,
  });
  flight.switched = true;
  for (const id of SKATE_PANELS) $(id).hidden = true;
}

function updateTransition() {
  const time = age();
  showSkipHint(time >= TRANSITION.hintAt);
  if (time >= TRANSITION.riseFrom && !flight.posed) {
    enterAngelPose(riderView.clips);
    flight.posed = true;
  }
  view.rise = flight.switched ? 0 : riseHeight(time) * 0.85;
  if (time >= TRANSITION.dissolveFrom && !flight.switched) switchToAngel();
  if (!flight.switched) return;
  const share = settings.reducedMotion
    ? Number(time >= TRANSITION.dissolveFrom + 0.25)
    : dissolveAmount(time);
  view.post.setFade(share);
  showAngelTitle(true);
  if (time < TRANSITION.total) return;
  flight.step = "shooter";
  session.state = "angel";
  showSkipHint(false);
}

function stepShooter(dt) {
  const { run } = flight;
  flight.accumulator = Math.min(flight.accumulator + dt, MAX_BACKLOG);
  while (flight.accumulator >= ANGEL_STEP && !run.over) {
    const target = dragTarget();
    run.setTarget(target);
    if (!target) run.setAxis(...angelAxis());
    run.tick(ANGEL_STEP);
    flight.accumulator -= ANGEL_STEP;
  }
  keepDragInside({
    left: -run.width / 2 + PLAYER.side,
    right: run.width / 2 - PLAYER.side,
    bottom: PLAYER.bottom,
    top: run.height - PLAYER.top,
  });
  if (run.time > PLAYER.invulnerable) showAngelTitle(false);
  if (!run.over) return;
  flight.step = "down";
  flight.downAt = session.visualTime;
}

// Called every frame from the loop.
export function updateAngelFlow(dt) {
  if (flight.step === "transition" && session.state === "crashing")
    updateTransition();
  if (flight.step === "shooter" && session.state === "angel") stepShooter(dt);
  if (
    flight.step === "down" &&
    session.visualTime - flight.downAt >= HIT_EFFECT
  )
    end(flight.run.result());
  if (flight.switched && session.state !== "paused")
    flight.climb +=
      dt *
      START.climbSpeed *
      (flight.run ? flight.run.pace / flight.run.scale : 1);
}

// While the angel rises in the skate picture: draws it at the crash point plus the rise.
export function drawRisingAngel(renderer) {
  if (flight.step !== "transition" || !flight.posed || flight.switched)
    return null;
  const bob = flapAngel(
    session.visualTime,
    settings.reducedMotion ? FLAP.calm : FLAP.rise,
  );
  riderView.sprite.render(renderer, rig.scene);
  const { position } = riderView.anchor;
  const [x, y] = toGamePixel(
    position.z,
    position.y + riseHeight(age()) + bob,
  );
  return {
    rider: {
      texture: riderView.sprite.target.texture,
      origin: [x - ANCHOR_TEXEL[0], y - ANCHOR_TEXEL[1]],
      size: SPRITE_TEXELS,
      visible: true,
    },
    shadow: null,
  };
}

function figurePlace() {
  const { run } = flight;
  if (flight.step === "transition") {
    const share = Math.min(1, (age() - TRANSITION.dissolveFrom) / START.glide);
    const eased = share * (2 - share);
    const from = flight.glideFrom;
    return {
      x: from.x + (run.x - from.x) * eased,
      y: from.y + (run.y - from.y) * eased,
      visible: true,
    };
  }
  const blink = run.invulnerable && Math.floor(run.time / BLINK) % 2 === 1;
  return { x: run.x, y: run.y, visible: !run.over && !blink };
}

export function renderAngel(dt) {
  const { run } = flight;
  const paused = session.state === "paused";
  const bob = flapAngel(
    session.visualTime,
    settings.reducedMotion ? FLAP.calm : FLAP.flight,
  );
  const figure = figurePlace();
  renderAngelFrame({
    figure: { ...figure, y: figure.y + bob },
    climb: flight.climb,
    altitude: run.altitude,
    run,
    dt: paused ? 0 : dt,
  });
  if (flight.step === "shooter" || flight.step === "down")
    updateAngelHud(
      flight.skate.score,
      run,
      angelScreenPoint(run.x, run.y + 2.8),
    );
}

export function teardownAngel() {
  flight.step = null;
  flight.posed = false;
  flight.switched = false;
  flight.run = null;
  view.rise = 0;
  leaveAngelPose();
  leaveAngelScene();
  hideAngelHud();
  clearAngelInput();
}
