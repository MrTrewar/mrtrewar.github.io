// Neon district kinds of the angel section: a drone that blinks before a burst, a scooter rider
// crossing a marked lane, a food truck throwing burgers, döner and pizza, a subway car announced
// by a band across the field, and the big police robot that turns into a jet and dives at the
// angel. Original designs, no film or toy figures. Each kind: move(enemy, run, dt), fire → shots.
import { ENEMIES, ENEMY_SHOT } from "./constants.mjs";
import {
  FAN_TURN,
  SMALL_TURN,
  aimAt,
  due,
  shot,
  sinkTo,
  sway,
  turn,
  unit,
  weaveAround,
} from "./foe-kit.mjs";
import { FOODS } from "./kinds.mjs";

const NONE = Object.freeze([]);
const band = (axis, at, half) => ({ type: "band", axis, at, half });

const drone = {
  move(enemy, run, dt) {
    const spec = ENEMIES.drone;
    if (enemy.step === "enter") {
      enemy.phase += dt / 1.2;
      enemy.x = enemy.baseX + 1.2 * sway(enemy.phase);
      if (!sinkTo(enemy, run, dt, spec.speed)) return;
      Object.assign(enemy, {
        step: "hold",
        left: spec.warn,
        warn: true,
        fireTimer: 0,
      });
    } else if (enemy.step === "hold") {
      enemy.holdLeft -= dt;
      if (enemy.holdLeft <= 0) enemy.step = "leave";
    } else enemy.x += (enemy.x < 0 ? -1 : 1) * spec.leave * run.pace * dt;
  },
  fire(enemy, run, dt) {
    const spec = ENEMIES.drone;
    if (enemy.step !== "hold") return NONE;
    if (enemy.warn) {
      enemy.left -= dt;
      if (enemy.left <= 0) enemy.warn = false;
      return NONE;
    }
    if (enemy.shots >= spec.burst || !due(enemy, dt, spec.burstGap))
      return NONE;
    enemy.shots++;
    return [
      shot(
        "bolt",
        enemy.x,
        enemy.y - 0.5,
        0,
        -1,
        ENEMY_SHOT.speed * 1.1 * run.shotPace,
      ),
    ];
  },
};

// Scooter and subway start outside the field on their side (1 right, −1 left) and cross it.
function crossing(enemy, options, run) {
  const spec = ENEMIES[enemy.kind];
  enemy.side = options.side === -1 ? -1 : 1;
  enemy.x = enemy.side * (run.width / 2 + spec.halfWidth + 0.5);
  Object.assign(enemy, {
    step: "warn",
    left: spec.warn,
    armed: false,
    warn: true,
    lane: enemy.y,
  });
  enemy.danger = band("y", enemy.y, spec.halfHeight + 0.25);
}

function cross(enemy, run, dt, bounce) {
  const spec = ENEMIES[enemy.kind];
  if (enemy.step === "warn") {
    enemy.left -= dt;
    if (enemy.left > 0) return;
    Object.assign(enemy, {
      step: "cross",
      armed: true,
      warn: false,
    });
  }
  enemy.x -= enemy.side * spec.speed * run.pace * dt;
  enemy.phase += dt / 0.5;
  enemy.y = enemy.lane + bounce * sway(enemy.phase);
  if (enemy.side * enemy.x < -(run.width / 2 + spec.halfWidth + 1))
    enemy.gone = true;
}

const scooter = {
  init: crossing,
  move: (enemy, run, dt) => cross(enemy, run, dt, 0.25),
};

const subway = {
  init: crossing,
  move: (enemy, run, dt) => cross(enemy, run, dt, 0),
};

const foodtruck = {
  move(enemy, run, dt) {
    const spec = ENEMIES.foodtruck;
    if (enemy.step === "enter") {
      if (sinkTo(enemy, run, dt, spec.speed)) enemy.step = "hold";
    } else if (enemy.step === "hold") {
      weaveAround(enemy, dt, 5);
      enemy.holdLeft -= dt;
      if (enemy.holdLeft <= 0) enemy.step = "leave";
    } else enemy.y -= spec.speed * run.pace * dt;
  },
  // A fan of three: the middle item flies at the angel; the kinds turn with every throw.
  fire(enemy, run, dt) {
    const spec = ENEMIES.foodtruck;
    if (enemy.step === "leave" || enemy.y > run.height - 0.5) return NONE;
    if (!due(enemy, dt, spec.throwEvery)) return NONE;
    const y = enemy.y - spec.halfHeight;
    const aim = aimAt(run, enemy.x, y);
    if (!aim) return NONE;
    const speed = 7 * run.shotPace;
    const { cos, sin } = FAN_TURN;
    const directions = [turn(...aim, cos, -sin), aim, turn(...aim, cos, sin)];
    enemy.shots++;
    return directions.map((direction, index) =>
      shot(
        FOODS[(index + enemy.shots) % FOODS.length],
        enemy.x,
        y,
        ...direction,
        speed,
      ),
    );
  },
};

const robot = {
  init(enemy) {
    enemy.form = "robot";
    enemy.left = ENEMIES.robot.shootFor;
  },
  move(enemy, run, dt) {
    const spec = ENEMIES.robot;
    if (enemy.step === "enter") {
      if (sinkTo(enemy, run, dt, spec.speed)) enemy.step = "shoot";
    } else if (enemy.step === "shoot") {
      weaveAround(enemy, dt, spec.period);
      enemy.left -= dt;
      if (enemy.left > 0) return;
      const [dx, dy] = unit(run.x - enemy.x, run.y - enemy.y);
      Object.assign(enemy, {
        step: "transform",
        left: spec.transform,
        warn: true,
      });
      enemy.danger = { type: "ray", x: enemy.x, y: enemy.y, dx, dy };
    } else if (enemy.step === "transform") {
      enemy.left -= dt;
      if (enemy.left > 0) return;
      Object.assign(enemy, {
        step: "jet",
        form: "jet",
        warn: false,
        halfWidth: 1.6,
        halfHeight: 0.9,
      });
    } else {
      const speed = spec.jet * run.pace * dt;
      enemy.x += enemy.danger.dx * speed;
      enemy.y += enemy.danger.dy * speed;
    }
  },
  // Two bolts in a narrow pair at the angel while it stands as a robot.
  fire(enemy, run, dt) {
    if (enemy.step !== "shoot" || !due(enemy, dt, ENEMIES.robot.fireEvery))
      return NONE;
    const y = enemy.y - 0.8;
    const aim = aimAt(run, enemy.x, y);
    if (!aim) return NONE;
    const speed = ENEMY_SHOT.speed * 1.05 * run.shotPace;
    const { cos, sin } = SMALL_TURN;
    return [
      shot("bolt", enemy.x - 0.5, y, ...turn(...aim, cos, sin), speed),
      shot("bolt", enemy.x + 0.5, y, ...turn(...aim, cos, -sin), speed),
    ];
  },
};

export const NEON = Object.freeze({ drone, scooter, foodtruck, subway, robot });
