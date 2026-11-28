// What the game's events sound like (spec 9 and 16, phase 6) and where Android vibrates: run events
// (jump, landing per quality, grind, bank, gate, SPECIAL, props, crash), angel events (kills, hits,
// power-ups, shield, big enemies, final hit) and watchers that read the state every frame for what
// has no event (push and brake presses, trick pieces locking in, flow stage, rail end, own fire,
// warnings, lost power levels and wingmen, arm strokes). The simulations stay untouched.
import { ENEMIES } from "../angel/constants.mjs";
import { firePitch, fireTick } from "../audio/fire-sound.mjs";
import { flipTurns, grabScores, spinHalves } from "../sim/tricks.mjs";
import { buzz } from "./haptics.mjs";
import { audio } from "./session.mjs";

const LANDINGS = Object.freeze({
  perfect: "land.perfect",
  clean: "land.clean",
  sketchy: "land.sketchy",
  bail: "bail",
});
const SIMPLE = Object.freeze({
  jump: "jump",
  grind: "grind.start",
  bank: "bank",
  stage: "gate",
  gap: "gap",
  bump: "bump",
  bounce: "bounce",
  crash: "crash",
});
const WARNINGS = Object.freeze({ subway: "warn.subway", pyramid: "warn.laser", rocket: "warn.rocket" });
// Power-ups with a sign of their own (2026-11-28); rate and spread keep the plain pickup sound.
const POWER_SOUNDS = Object.freeze({
  wing: "power.wing",
  pierce: "power.pierce",
  homing: "power.homing",
  shock: "power.shock",
  slow: "power.slow",
  double: "power.double",
});
// Every further shield layer sounds this much higher.
const SHIELD_STEP = 0.12;
const PUSH_REPEAT = 0.5;
const RAIL_END_HZ = 7.5;
// Arm stroke sound shortly before the lowest point of the stroke (render/angel-figure.mjs).
const FLAP_PHASE = 0.6;

function onLanding(event) {
  const quality = event.landing?.quality ?? "clean";
  if (event.surface === "rail" && quality !== "bail") return;
  audio.play(LANDINGS[quality] ?? "land.clean");
  if (quality === "bail") {
    audio.bail();
    buzz("bail");
  } else buzz(quality === "perfect" ? "perfect" : "land");
}

export function soundOfRunEvent(event) {
  if (event.type === "land") return onLanding(event);
  if (event.type === "special") {
    if (!event.active) return;
    audio.play("special");
    buzz("special");
    return;
  }
  const id = SIMPLE[event.type];
  if (id) audio.play(id);
  if (event.type === "crash") buzz("crash");
}

function onPower({ kind, level = 1, full }) {
  if (full) return audio.play("power.full");
  if (kind === "shield") return audio.play("shield.up", { rate: 1 + SHIELD_STEP * (level - 1) });
  audio.play(POWER_SOUNDS[kind] ?? "power.up");
  if (kind === "shock") buzz("shock");
}

export function soundOfAngelEvent(event) {
  const { type, kind } = event;
  if (type === "kill") audio.play(ENEMIES[kind]?.big ? "kill.big" : "kill");
  else if (type === "hit") audio.play("hit");
  else if (type === "enemy-shot") audio.play("enemy.shot");
  else if (type === "big") audio.play("big");
  else if (type === "power") onPower(event);
  else if (type === "shield") {
    audio.play("shield.break");
    buzz("shield");
  } else if (type === "over") {
    audio.play("angel.over");
    buzz("angelOver");
  }
}

const ride = { push: false, brake: false, pushAt: 0, locks: 0, stage: 0, beats: 0, cassettes: 0, ringStep: -1 };

export function resetRideWatch(run) {
  Object.assign(ride, {
    push: false,
    brake: false,
    pushAt: 0,
    locks: 0,
    stage: run?.flowStage ?? 0,
    beats: run?.stats.beats ?? 0,
    cassettes: run?.stats.cassettes ?? 0,
    ringStep: -1,
  });
}

const lockCount = (air) =>
  air ? flipTurns(air) + spinHalves(air) + Number(grabScores(air)) : 0;

// time: the page's visual seconds (push repeats, rail-end pings).
export function watchRide(run, time) {
  const grounded = run.support !== null && run.rail === null;
  const pushing = run.held.push && grounded;
  if (pushing && (!ride.push || time - ride.pushAt >= PUSH_REPEAT)) {
    audio.play("push");
    ride.pushAt = time;
  }
  ride.push = pushing;
  const braking = run.held.brake && grounded;
  if (braking && !ride.brake) audio.play("brake");
  ride.brake = braking;
  const locks = lockCount(run.air);
  if (locks > ride.locks) audio.play("trick.lock", { rate: 1 + 0.08 * Math.min(locks, 8) });
  ride.locks = locks;
  const stage = run.flowStage;
  if (stage !== ride.stage && !run.special) audio.play(stage > ride.stage ? "flow.up" : "flow.down");
  ride.stage = stage;
  if (run.stats.beats > ride.beats) audio.play("beat");
  if (run.stats.cassettes > ride.cassettes) audio.play("cassette");
  ride.beats = run.stats.beats;
  ride.cassettes = run.stats.cassettes;
  const ringStep = run.grind?.ending ? Math.floor(time * RAIL_END_HZ) : -1;
  if (ringStep >= 0 && ringStep !== ride.ringStep) audio.play("rail.end");
  ride.ringStep = ringStep;
}

const angel = { volleys: 0, warned: new Set(), rate: 0, spread: 0, wings: 0, flap: -1 };

export function resetAngelWatch() {
  Object.assign(angel, { volleys: 0, rate: 0, spread: 0, wings: 0, flap: -1 });
  angel.warned.clear();
}

// Arm strokes, in the rise (period 0.36 s) and in flight (0.5 s).
export function watchFlap(time, period) {
  const stroke = Math.floor(time / period - FLAP_PHASE);
  if (angel.flap >= 0 && stroke !== angel.flap) audio.play("flap");
  angel.flap = stroke;
}

function watchWarnings(run) {
  const warned = new Set();
  for (const enemy of run.enemies) {
    if (!enemy.warn) continue;
    warned.add(enemy);
    if (!angel.warned.has(enemy)) audio.play(WARNINGS[enemy.kind] ?? "warn.other");
  }
  angel.warned = warned;
}

// Own fire: at most one soft tick per volley, the stream never louder at a faster rate
// (audio/fire-sound.mjs).
export function watchAngel(run, interval) {
  const level = run.volleys > angel.volleys ? fireTick(run.volleys, interval) : 0;
  if (level) audio.play("fire", { level, rate: firePitch(interval) });
  angel.volleys = run.volleys;
  watchWarnings(run);
  const { power } = run;
  // A level that ran out or wingmen that leave; the timed kinds end silently (the HUD counts down).
  const lost = power.rate < angel.rate || power.spread < angel.spread || power.wings < angel.wings;
  if (lost) audio.play("power.down");
  Object.assign(angel, { rate: power.rate, spread: power.spread, wings: power.wings });
}
