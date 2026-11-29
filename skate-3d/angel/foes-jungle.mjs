// Jungle kinds of the angel section: vine knots in rows, stone idols that aim, a toucan that
// marks its dive line and then dives, a snake that hangs on a vine and spits venom, and the big
// monkey that lobs bananas onto the angel. Each kind: move(enemy, run, dt), fire → shots.
import { ENEMIES, ENEMY_SHOT } from "./constants.mjs";
import {
  aimAt,
  due,
  shot,
  sinkTo,
  turn,
  unit,
  weaveAround,
} from "./foe-kit.mjs";
import { sway } from "./foe-kit.mjs";

const NONE = Object.freeze([]);
const above = (enemy, run) => enemy.y > run.height - 0.5;

const knot = {
  move(enemy, run, dt) {
    const spec = ENEMIES.knot;
    enemy.y -= spec.speed * run.pace * dt;
    enemy.phase += dt / spec.period;
    enemy.x = enemy.baseX + enemy.weave * sway(enemy.phase);
  },
};

const idolInterval = (time) => {
  const spec = ENEMIES.idol;
  return Math.max(spec.fireFast, spec.fireSlow - time / spec.fireGain);
};

const idol = {
  move(enemy, run, dt) {
    const spec = ENEMIES.idol;
    if (enemy.step === "enter") {
      if (sinkTo(enemy, run, dt, spec.speed)) enemy.step = "hold";
    } else if (enemy.step === "hold") {
      enemy.holdLeft -= dt;
      if (enemy.holdLeft <= 0) enemy.step = "leave";
    } else enemy.y -= spec.speed * run.pace * 0.8 * dt;
  },
  // Aimed at the angel, from 40 s a fan of three.
  fire(enemy, run, dt) {
    if (above(enemy, run) || !due(enemy, dt, idolInterval(run.time)))
      return NONE;
    const aim = aimAt(run, enemy.x, enemy.y);
    if (!aim) return NONE;
    const speed = ENEMY_SHOT.speed * run.shotPace;
    const y = enemy.y - 0.6;
    const shots = [shot("orb", enemy.x, y, ...aim, speed)];
    if (run.time < ENEMY_SHOT.fanFrom) return shots;
    const { fanCos: cos, fanSin: sin } = ENEMY_SHOT;
    shots.push(shot("orb", enemy.x, y, ...turn(...aim, cos, sin), speed));
    shots.push(shot("orb", enemy.x, y, ...turn(...aim, cos, -sin), speed));
    return shots;
  },
};

const toucan = {
  move(enemy, run, dt) {
    const spec = ENEMIES.toucan;
    if (enemy.step === "enter") {
      if (!sinkTo(enemy, run, dt, spec.speed)) return;
      const [dx, dy] = unit(run.x - enemy.x, run.y - enemy.y);
      Object.assign(enemy, { step: "mark", left: spec.mark, warn: true });
      enemy.danger = { type: "ray", x: enemy.x, y: enemy.y, dx, dy };
    } else if (enemy.step === "mark") {
      enemy.left -= dt;
      if (enemy.left > 0) return;
      enemy.step = "dive";
      enemy.warn = false;
    } else {
      const speed = spec.dive * run.pace * dt;
      enemy.x += enemy.danger.dx * speed;
      enemy.y += enemy.danger.dy * speed;
    }
  },
};

const snake = {
  move(enemy, run, dt) {
    const spec = ENEMIES.snake;
    if (enemy.step === "enter") {
      if (!sinkTo(enemy, run, dt, spec.speed)) return;
      Object.assign(enemy, {
        step: "hang",
        holdLeft: spec.hold,
        fireTimer: spec.firstSpit,
      });
    } else if (enemy.step === "hang") {
      weaveAround(enemy, dt, spec.period);
      enemy.holdLeft -= dt;
      if (enemy.holdLeft <= 0) enemy.step = "climb";
    } else {
      enemy.y += spec.speed * 1.3 * run.pace * dt;
      if (enemy.y > run.height + 3) enemy.gone = true;
    }
  },
  fire(enemy, run, dt) {
    if (enemy.step !== "hang" || !due(enemy, dt, ENEMIES.snake.spit))
      return NONE;
    const y = enemy.y - ENEMIES.snake.halfHeight;
    const aim = aimAt(run, enemy.x, y);
    return aim ? [shot("venom", enemy.x, y, ...aim, 7 * run.shotPace)] : NONE;
  },
};

// A banana lobbed so it lands on (tx, ty) after the flight time: up first, then down.
function banana(enemy, run, tx, ty) {
  const spec = ENEMIES.monkey;
  const time = (spec.flight * run.scale) / run.shotPace;
  const gravity = spec.gravity * run.scale;
  const x = enemy.x;
  const y = enemy.y - 0.6;
  return {
    kind: "banana",
    x,
    y,
    vx: (tx - x) / time,
    vy: (ty - y) / time + (gravity * time) / 2,
    ay: -gravity,
  };
}

const monkey = {
  move(enemy, run, dt) {
    const spec = ENEMIES.monkey;
    if (enemy.step === "enter") {
      if (sinkTo(enemy, run, dt, spec.speed)) enemy.step = "hold";
    } else if (enemy.step === "hold") {
      weaveAround(enemy, dt, spec.period);
      enemy.holdLeft -= dt;
      if (enemy.holdLeft <= 0) enemy.step = "leave";
    } else {
      enemy.y += spec.speed * run.pace * dt;
      if (enemy.y > run.height + 3) enemy.gone = true;
    }
  },
  // From 30 s a second banana falls 1.8 units beside the angel, on the side with more room.
  fire(enemy, run, dt) {
    if (enemy.step === "leave" || above(enemy, run)) return NONE;
    if (!due(enemy, dt, ENEMIES.monkey.throwEvery)) return NONE;
    const shots = [banana(enemy, run, run.x, run.y)];
    if (run.time >= 30)
      shots.push(banana(enemy, run, run.x + (run.x > 0 ? -1.8 : 1.8), run.y));
    return shots;
  },
};

export const JUNGLE = Object.freeze({ knot, idol, toucan, snake, monkey });
