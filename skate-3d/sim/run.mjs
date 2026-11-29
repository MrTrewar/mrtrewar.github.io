// One run of ride-v5: world position, tempo, jump arc, tricks, landings, grinds, combo and flow.
// Inputs arrive as actions (setAction) and take effect on the next tick, so a recorded input
// log (sim/replay.mjs) replays to the same state.
import { STRINGS } from "../i18n/strings.de.mjs";
import { ACTIONS, PHYSICS, TEMPO } from "./constants.mjs";
import { flowStage, newFlow, specialActive, tickFlow } from "./flow.mjs";
import { updateFrame } from "./frame.mjs";
import { worldIndexOfStage } from "./chunks/sequencer.mjs";
import { carries, rollOnto, standOn } from "./ground.mjs";
import { extendCourse, startCourse } from "./generator.mjs";
import {
  applyLanding,
  bankCombo,
  dropCombo,
  newStats,
  stageGoal,
  startGrind,
  tickGrind,
} from "./run-events.mjs";
import { stageAt } from "./physics.mjs";
import { tickProps } from "./props.mjs";
import {
  comboValue,
  holdRing,
  newCombo,
  startRing,
  tickRing,
} from "./scoring.mjs";
import { isGone, surfaceHeight } from "./surfaces.mjs";
import { holdLaunchTempo, updateTempo } from "./tempo.mjs";
import { newAir, updateTricks } from "./tricks.mjs";

const LONG_AGO = 1e9;

// options.script: fixed motif order instead of the random cycles (tutorial "Erste Line", spec 10).
// options.tempoScale: assist mode (spec 10: tempo 80 %); the course scales with it, so every window
// keeps its length in seconds. options.worldShift (phase 5 part 2, `?world=` of measurement and
// capture runs): the first stage is that many worlds further (1 Neon, 2 Dunes); tempo, remix and
// gates stay those of the stage. All default to the normal run.
export class Run {
  constructor(seed = 1, onEvent = () => {}, options = {}) {
    this.seed = seed >>> 0 || 1;
    this.initialSeed = this.seed;
    this.onEvent = onEvent;
    this.script = options.script ? [...options.script] : null;
    this.tempoScale = options.tempoScale ?? 1;
    this.worldShift = options.worldShift ?? 0;
    this.ticks = 0;
    this.time = this.distance = this.y = this.vy = 0;
    this.base = TEMPO.rampFrom * this.tempoScale;
    this.flowFactor = TEMPO.flowFactors[0];
    this.push = this.launchBail = this.launchPush = 1;
    // Rider ahead (+) or behind (−) his resting point in the frame, world units (sim/frame.mjs).
    this.offset = 0;
    this.boost = 0;
    this.speed = this.launchTempo = this.base;
    this.sinceBail = LONG_AGO;
    this.held = Object.fromEntries(ACTIONS.map((action) => [action, false]));
    this.pressed = {};
    this.buffer = this.coyote = this.jumpTime = 0;
    this.support = this.rail = this.grind = this.air = null;
    this.didJump = false;
    this.landingTime = 1;
    this.landingQuality = "";
    this.lastLanding = null;
    this.stance = 0;
    this.lastSurfaceY = 0;
    this.points = this.lostCombo = this.bestLine = this.bestCombo = 0;
    this.combo = newCombo();
    this.flow = newFlow();
    this.stats = newStats();
    this.dead = false;
    this.deathReason = "";
    this.entities = [];
    // Low obstacles, beats, cassettes, track posts and gates (sim/props.mjs).
    this.props = [];
    this.serial = 0;
    // Take-off factor of the surface under (or last under) the rider: kicker, mushroom.
    this.lift = 0;
    this.support = startCourse(this).id;
    extendCourse(this);
  }

  random() {
    this.seed = (1664525 * this.seed + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  get axis() {
    return Number(this.held.push) - Number(this.held.brake);
  }
  get pending() {
    return comboValue(this.combo);
  }
  get score() {
    return Math.floor(this.distance + this.points);
  }
  // World of the stage (spec 4.3): changes at the gate, never by points.
  get worldIndex() {
    return worldIndexOfStage(this.stage + this.worldShift);
  }
  get stage() {
    return stageAt(this.distance);
  }
  get flowStage() {
    return flowStage(this.flow);
  }
  get special() {
    return specialActive(this.flow);
  }
  get airborne() {
    return this.support === null;
  }

  // action: push, brake, jump, flip or grab. Takes effect on the next tick.
  setAction(action, down) {
    if (this.dead || !(action in this.held)) return;
    if (down && !this.held[action]) this.pressed[action] = true;
    this.held[action] = Boolean(down);
  }

  releaseAll() {
    for (const action of ACTIONS) this.setAction(action, false);
  }

  addSurface(type, { at, y = 0, width = 3, length = 20, ...details }) {
    const entity = {
      id: ++this.serial,
      type,
      at,
      y,
      width,
      length,
      ...details,
    };
    this.entities.push(entity);
    return entity;
  }

  addProp(type, details) {
    const prop = { id: ++this.serial, type, length: 0, ...details };
    this.props.push(prop);
    return prop;
  }

  overlaps(surface) {
    return (
      Math.abs(this.distance - surface.at) <=
      surface.length / 2 + PHYSICS.overlap
    );
  }

  surfaceById(id) {
    return this.entities.find((entity) => entity.id === id) || null;
  }

  updateTempo(dt) {
    updateTempo(this, dt);
    updateFrame(this, dt);
  }

  launch(jumpHeld) {
    holdLaunchTempo(this);
    this.air = newAir({
      jumpHeld,
      special: specialActive(this.flow),
      stance: this.stance,
    });
  }

  leaveSupport() {
    if (this.rail !== null) this.onEvent({ type: "rail-end" });
    this.launch(false);
    this.support = this.rail = this.grind = null;
    this.coyote = PHYSICS.coyoteTime;
  }

  takeoff() {
    if (this.support !== null) this.launch(this.held.jump);
    else this.air = newAir({ ...this.air, jumpHeld: this.held.jump });
    this.support = this.rail = this.grind = null;
    this.vy = PHYSICS.jumpVelocity * (1 + this.lift);
    this.buffer = this.coyote = this.jumpTime = 0;
    this.didJump = true;
    this.onEvent({ type: "jump" });
  }

  land(surface) {
    const air = this.air;
    const onRail = surface.type === "rail";
    this.y = surfaceHeight(surface, this.distance);
    this.vy = 0;
    standOn(this, surface);
    this.landingTime = this.coyote = 0;
    this.didJump = false;
    this.air = null;
    this.deathReason = "";
    const landing = air ? applyLanding(this, air, onRail) : null;
    this.landingQuality = landing?.quality || "";
    this.lastLanding = landing;
    if (onRail) startGrind(this, surface);
    else startRing(this.combo);
    this.onEvent({ type: "land", surface: surface.type, landing });
    // A mushroom throws the rider up again at once (spec 4.1: spring, high flight).
    if (!surface.bounce) return;
    this.onEvent({ type: "bounce" });
    this.takeoff();
  }

  airStep(dt) {
    const previousY = this.y;
    // Exact for constant gravity, so the arc matches airtime() in physics.mjs.
    this.y += this.vy * dt - (PHYSICS.gravity * dt * dt) / 2;
    this.vy -= PHYSICS.gravity * dt;
    this.stats.airTime += dt;
    if (this.air) {
      updateTricks(
        this.air,
        {
          held: this.held,
          pressed: this.pressed,
          axis: this.axis,
          rising: this.vy > 0,
        },
        dt,
      );
      if (this.air.started) holdRing(this.combo);
    }
    if (this.vy > 0) return;
    let landing = null;
    let landingY = -Infinity;
    for (const entity of this.entities) {
      if (!this.overlaps(entity) || isGone(entity, this.time)) continue;
      const height = surfaceHeight(entity, this.distance);
      if (previousY < height - 0.001 || this.y > height) continue;
      if (height > landingY) {
        landing = entity;
        landingY = height;
      }
    }
    if (landing) this.land(landing);
  }

  die() {
    this.dead = true;
    this.deathReason ||= STRINGS.death.gap;
    dropCombo(this);
    this.air = null;
    this.didJump = false;
    this.releaseAll();
    this.onEvent({ type: "crash", reason: this.deathReason });
  }

  tick(dt) {
    if (this.dead) return;
    this.ticks += 1;
    this.time += dt;
    this.landingTime += dt;
    const stageBefore = this.stage;
    if (this.pressed.jump) this.buffer = PHYSICS.jumpBuffer;
    this.updateTempo(dt);
    const supported =
      this.support === null ? null : this.surfaceById(this.support);
    if (this.support !== null && !carries(this, supported)) {
      const next = rollOnto(this);
      if (next) standOn(this, next);
      else this.leaveSupport();
    }
    if (this.buffer > 0 && (this.support !== null || this.coyote > 0))
      this.takeoff();
    this.buffer = Math.max(0, this.buffer - dt);
    this.coyote = Math.max(0, this.coyote - dt);
    if (this.didJump) this.jumpTime += dt;
    if (this.support === null) this.airStep(dt);
    else if (this.rail !== null) tickGrind(this, supported, dt);
    else this.y = surfaceHeight(this.surfaceById(this.support), this.distance);
    tickProps(this);
    this.pressed = {};
    stageGoal(this, stageBefore);
    if (this.rail === null && tickRing(this.combo, dt)) bankCombo(this);
    if (tickFlow(this.flow, dt))
      this.onEvent({ type: "special", active: false });
    if (this.y < PHYSICS.deathY) {
      this.die();
      return;
    }
    extendCourse(this);
  }
}
