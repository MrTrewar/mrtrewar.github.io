// One run of ride-v5: world position, tempo, jump arc, tricks, landings, grinds, combo and flow.
// Inputs arrive as actions (setAction) and take effect on the next tick, so a recorded input
// log (sim/replay.mjs) replays to the same state.
import { STRINGS } from "../i18n/strings.de.mjs";
import { levelForScore } from "../levels.mjs";
import { ACTIONS, PHYSICS, TEMPO } from "./constants.mjs";
import { flowStage, newFlow, specialActive, tickFlow } from "./flow.mjs";
import { extendCourse, startCourse } from "./generator.mjs";
import {
  applyLanding,
  bankCombo,
  dropCombo,
  stageGoal,
  startGrind,
  tickGrind,
} from "./run-events.mjs";
import {
  approach,
  bailFactor,
  baseTarget,
  nextPush,
  stageAt,
} from "./physics.mjs";
import {
  comboValue,
  holdRing,
  newCombo,
  startRing,
  tickRing,
} from "./scoring.mjs";
import { newAir, updateTricks } from "./tricks.mjs";

const LONG_AGO = 1e9;

export class Run {
  constructor(seed = 1, onEvent = () => {}) {
    this.seed = seed >>> 0 || 1;
    this.initialSeed = this.seed;
    this.onEvent = onEvent;
    this.ticks = 0;
    this.time = this.distance = this.y = this.vy = 0;
    this.base = TEMPO.rampFrom;
    this.flowFactor = TEMPO.flowFactors[0];
    this.push = this.launchPush = 1;
    this.speed = this.launchBase = this.base;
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
    this.stats = {
      lands: 0,
      perfect: 0,
      clean: 0,
      sketchy: 0,
      bails: 0,
      rails: 0,
      specials: 0,
      banks: 0,
      airTime: 0,
      grindTime: 0,
      longestGrind: 0,
    };
    this.dead = false;
    this.deathReason = "";
    this.entities = [];
    this.serial = 0;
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
  get biome() {
    return levelForScore(this.score);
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

  overlaps(surface) {
    return (
      Math.abs(this.distance - surface.at) <=
      surface.length / 2 + PHYSICS.overlap
    );
  }

  surfaceById(id) {
    return this.entities.find((entity) => entity.id === id) || null;
  }

  groundBase() {
    const grind = this.rail !== null ? TEMPO.grindFactor : 1;
    return this.base * this.flowFactor * bailFactor(this.sinceBail) * grind;
  }

  updateTempo(dt) {
    this.base = approach(
      this.base,
      baseTarget(this.time, this.distance),
      TEMPO.baseRate * dt,
    );
    const flowTarget = TEMPO.flowFactors[flowStage(this.flow)];
    this.flowFactor = approach(
      this.flowFactor,
      flowTarget,
      TEMPO.flowRate * dt,
    );
    this.sinceBail += dt;
    this.push = nextPush(
      this.push,
      this.axis,
      this.airborne,
      this.launchPush,
      dt,
    );
    const base = this.airborne ? this.launchBase : this.groundBase();
    this.speed = base * this.push;
    this.distance += this.speed * dt;
  }

  launch(jumpHeld) {
    this.launchBase = this.groundBase();
    this.launchPush = this.push;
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
    this.vy = PHYSICS.jumpVelocity;
    this.buffer = this.coyote = this.jumpTime = 0;
    this.didJump = true;
    this.onEvent({ type: "jump" });
  }

  land(surface) {
    const air = this.air;
    const onRail = surface.type === "rail";
    this.y = surface.y;
    this.vy = 0;
    this.support = surface.id;
    this.lastSurfaceY = surface.y;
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
    for (const entity of this.entities) {
      if (!this.overlaps(entity)) continue;
      if (previousY < entity.y - 0.001 || this.y > entity.y) continue;
      if (!landing || entity.y > landing.y) landing = entity;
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
    if (this.support !== null && (!supported || !this.overlaps(supported)))
      this.leaveSupport();
    if (this.buffer > 0 && (this.support !== null || this.coyote > 0))
      this.takeoff();
    this.buffer = Math.max(0, this.buffer - dt);
    this.coyote = Math.max(0, this.coyote - dt);
    if (this.didJump) this.jumpTime += dt;
    if (this.support === null) this.airStep(dt);
    else if (this.rail !== null) tickGrind(this, supported, dt);
    else this.y = supported.y;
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
