// Pharaoh dunes kinds of the angel section: a zigzagging scarab swarm, an obelisk gun firing a
// fan of stones straight down, a rocket that is marked at the bottom and then launches up its
// column, and two big ones: the laser pyramid (spins, charges a beam at the angel, fires along
// it) and the sphinx (announces sand waves with one gap). Each kind: move, fire → shots.
import { ENEMIES } from "./constants.mjs";
import {
  FAN_TURN,
  due,
  shot,
  sinkTo,
  spin,
  unit,
  weaveAround,
  zigzag,
} from "./foe-kit.mjs";

const NONE = Object.freeze([]);
const active = (enemy, run) =>
  enemy.step !== "leave" && enemy.y < run.height - 0.5;

// Sinks to the hover line, holds there (swaying when `period` is given), then leaves.
function hoverAndLeave(enemy, run, dt, { speed, period, up }) {
  if (enemy.step === "enter") {
    if (sinkTo(enemy, run, dt, speed)) enemy.step = "hold";
  } else if (enemy.step === "hold") {
    if (period) weaveAround(enemy, dt, period);
    enemy.holdLeft -= dt;
    if (enemy.holdLeft <= 0) enemy.step = "leave";
  } else if (up) {
    enemy.y += speed * run.pace * dt;
    if (enemy.y > run.height + 3) enemy.gone = true;
  } else enemy.y -= speed * run.pace * dt;
}

const scarab = {
  move(enemy, run, dt) {
    const spec = ENEMIES.scarab;
    enemy.y -= spec.speed * run.pace * dt;
    enemy.phase += dt / spec.period;
    enemy.x = enemy.baseX + enemy.weave * zigzag(enemy.phase);
  },
};

const obelisk = {
  move: (enemy, run, dt) =>
    hoverAndLeave(enemy, run, dt, { speed: ENEMIES.obelisk.speed }),
  // Three stones straight down in a fan of ±0.3 rad, wherever the angel is.
  fire(enemy, run, dt) {
    if (!active(enemy, run) || !due(enemy, dt, ENEMIES.obelisk.fireEvery))
      return NONE;
    const y = enemy.y - ENEMIES.obelisk.halfHeight;
    const speed = 8 * run.shotPace;
    const { cos, sin } = FAN_TURN;
    return [
      shot("stone", enemy.x, y, -sin, -cos, speed),
      shot("stone", enemy.x, y, 0, -1, speed),
      shot("stone", enemy.x, y, sin, -cos, speed),
    ];
  },
};

const rocket = {
  init(enemy) {
    const spec = ENEMIES.rocket;
    Object.assign(enemy, {
      step: "warn",
      left: spec.warn,
      armed: false,
      warn: true,
    });
    enemy.danger = {
      type: "band",
      axis: "x",
      at: enemy.x,
      half: spec.halfWidth + 0.4,
    };
  },
  move(enemy, run, dt) {
    const spec = ENEMIES.rocket;
    if (enemy.step === "warn") {
      enemy.left -= dt;
      if (enemy.left > 0) return;
      Object.assign(enemy, {
        step: "launch",
        armed: true,
        warn: false,
        vy: spec.speed * run.pace,
      });
    }
    enemy.vy = Math.min(
      spec.top * run.pace,
      enemy.vy + spec.thrust * run.scale * dt,
    );
    enemy.y += enemy.vy * dt;
  },
};

// The laser pyramid's cycle: spin, charge (a harmless aiming line), fire (deadly), spin again.
function startBeam(enemy, run) {
  const spec = ENEMIES.pyramid;
  const [dx, dy] = unit(run.x - enemy.x, run.y - enemy.y);
  const charge = run.time >= 60 ? spec.fastCharge : spec.charge;
  const beam = {
    owner: enemy.id,
    x: enemy.x,
    y: enemy.y,
    dx,
    dy,
    step: "charge",
    left: charge,
    width: spec.beamWidth,
  };
  Object.assign(enemy, { dirX: dx, dirY: dy, cycle: "beam", warn: true, beam });
  run.beams.push(beam);
}

export function endBeam(enemy, run) {
  if (!enemy.beam) return;
  const index = run.beams.indexOf(enemy.beam);
  if (index >= 0) run.beams.splice(index, 1);
  Object.assign(enemy, {
    beam: null,
    cycle: "spin",
    left: ENEMIES.pyramid.spinFor,
    warn: false,
  });
}

const pyramid = {
  init(enemy) {
    Object.assign(enemy, {
      dirX: 0,
      dirY: -1,
      cycle: "spin",
      left: ENEMIES.pyramid.spinFor,
    });
  },
  move: (enemy, run, dt) =>
    hoverAndLeave(enemy, run, dt, { speed: ENEMIES.pyramid.speed, up: true }),
  fire(enemy, run, dt) {
    const spec = ENEMIES.pyramid;
    if (!active(enemy, run)) {
      endBeam(enemy, run);
      return NONE;
    }
    if (enemy.cycle === "spin") {
      [enemy.dirX, enemy.dirY] = spin(enemy.dirX, enemy.dirY, spec.spin * dt);
      enemy.left -= dt;
      if (enemy.left <= 0) startBeam(enemy, run);
      return NONE;
    }
    const { beam } = enemy;
    Object.assign(beam, { x: enemy.x, y: enemy.y });
    beam.left -= dt;
    if (beam.left > 0) return NONE;
    if (beam.step === "charge")
      Object.assign(beam, { step: "fire", left: spec.fire });
    else endBeam(enemy, run);
    enemy.warn = beam.step === "charge";
    return NONE;
  },
};

// A sand wave: `balls` stones in a fan, `gap` neighbours left out (never at the ends). The gap
// moves from wave to wave by the enemy's id and wave count, not by the run's random numbers.
function sandWave(enemy, run) {
  const { balls, gap } = ENEMIES.sphinx;
  const at = 1 + ((enemy.id * 7 + enemy.shots * 3) % (balls - gap - 1));
  const speed = 7.5 * run.shotPace;
  const shots = [];
  for (let index = 0; index < balls; index++) {
    if (index >= at && index < at + gap) continue;
    const across = index - (balls - 1) / 2;
    shots.push({
      kind: "sand",
      x: enemy.x + across * 0.45,
      y: enemy.y - 1.2,
      vx: across * 0.16 * speed,
      vy: -speed,
    });
  }
  enemy.shots++;
  return shots;
}

const sphinx = {
  init(enemy) {
    enemy.fireTimer = ENEMIES.sphinx.firstWave;
  },
  move: (enemy, run, dt) =>
    hoverAndLeave(enemy, run, dt, {
      speed: ENEMIES.sphinx.speed,
      period: ENEMIES.sphinx.period,
      up: true,
    }),
  fire(enemy, run, dt) {
    const spec = ENEMIES.sphinx;
    if (!active(enemy, run)) return NONE;
    enemy.fireTimer -= dt;
    enemy.warn = enemy.fireTimer > 0 && enemy.fireTimer <= spec.warn;
    if (enemy.fireTimer > 0) return NONE;
    enemy.fireTimer += spec.waveEvery;
    return sandWave(enemy, run);
  },
};

export const DUNES = Object.freeze({
  scarab,
  obelisk,
  rocket,
  pyramid,
  sphinx,
});
