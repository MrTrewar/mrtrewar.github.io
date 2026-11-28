// Which shapes the angel section draws (round 2 of 2026-11-23, power-ups of 2026-11-28): one
// geometry per enemy, shot, feather and power-up kind, their depth order, pool sizes and the
// colours of their bursts. Used by angel-actors.mjs.
import {
  ANGEL_COLORS,
  blockShape,
  featherShape,
  ghostShape,
  idolShape,
  knotShape,
  orbShape,
} from "./angel-shapes.mjs";
import * as DUNES from "./angel-shapes-dunes.mjs";
import * as JUNGLE from "./angel-shapes-jungle.mjs";
import * as NEON from "./angel-shapes-neon.mjs";
import * as POWER from "./angel-shapes-power.mjs";
import * as SHOTS from "./angel-shapes-shots.mjs";

export const CAPACITY = Object.freeze({
  enemy: 24,
  shot: 120,
  enemyShot: 60,
  pickup: 10,
  wave: 3,
});
export const ENEMY_SHAPES = () => ({
  knot: knotShape(),
  block: blockShape(),
  idol: idolShape(),
  ghost: ghostShape(),
  toucan: JUNGLE.toucanShape(),
  snake: JUNGLE.snakeShape(),
  monkey: JUNGLE.monkeyShape(),
  drone: NEON.droneShape(),
  flash: NEON.droneFlashShape(),
  scooter: NEON.scooterShape(),
  foodtruck: NEON.foodtruckShape(),
  subway: NEON.subwayShape(),
  robot: NEON.robotShape(),
  jet: NEON.jetShape(),
  scarab: DUNES.scarabShape(),
  obelisk: DUNES.obeliskShape(),
  rocket: DUNES.rocketShape(),
  flame: DUNES.flameShape(),
  pyramid: DUNES.pyramidShape(),
  sphinx: DUNES.sphinxShape(),
});
// Depth in front of the play plane: big enemies at the back, flashes over their owner.
export const ENEMY_DEPTH = Object.freeze({
  block: -0.5,
  idol: -0.3,
  ghost: 0.2,
  monkey: -0.6,
  robot: -0.6,
  jet: -0.6,
  pyramid: -0.6,
  sphinx: -0.7,
  subway: -0.4,
  foodtruck: -0.4,
  flash: 0.5,
  flame: -0.1,
});
export const SHOT_SHAPES = () => ({
  orb: orbShape(),
  venom: SHOTS.venomShape(),
  banana: SHOTS.bananaShape(),
  stone: SHOTS.stoneShape(),
  sand: SHOTS.sandShape(),
  bolt: SHOTS.boltShape(),
  burger: SHOTS.burgerShape(),
  doener: SHOTS.doenerShape(),
  pizza: SHOTS.pizzaShape(),
});
// Thrown shots tumble; bolts and venom fly nose first.
export const SPINNING = new Set([
  "banana",
  "burger",
  "doener",
  "pizza",
  "stone",
]);
export const ALONG = new Set(["bolt", "venom"]);
export const BURST_COLORS = Object.freeze({
  knot: [ANGEL_COLORS.lime, ANGEL_COLORS.leafLight],
  block: [ANGEL_COLORS.stone, ANGEL_COLORS.stoneLight],
  idol: [ANGEL_COLORS.lime, ANGEL_COLORS.stone],
  ghost: [ANGEL_COLORS.purple, ANGEL_COLORS.pale],
  toucan: ["#fff3ac", "#ffd76a", "#2a2440"],
  snake: ["#7ed957", "#2f7a3a"],
  monkey: ["#6b3b4b", "#f2c6c0", "#ffe45c"],
  drone: ["#5ce1ff", "#4a3f78"],
  scooter: ["#e84a8a", "#f4f0ff"],
  foodtruck: ["#ff5fa8", "#fff3ac", "#9fe8ff"],
  robot: ["#3d4fb8", "#5ce1ff", "#e6ecff"],
  scarab: ["#4a3a8a", "#ffd76a"],
  obelisk: ["#f0dc9a", "#5ce1ff"],
  rocket: ["#f4f0ff", "#e8435a", "#fff3ac"],
  pyramid: ["#f0dc9a", "#ff3b5c", "#ffd76a"],
  sphinx: ["#f0dc9a", "#3557e8", "#ffd76a"],
  power: ["#5ce1ff", "#9dff6a", "#c8b6ff"],
  shock: ["#ffe45c", "#ff8a3d", "#f4f0ff"],
  angel: [ANGEL_COLORS.gold, ANGEL_COLORS.cream],
});

// The angel's own shots: plain feathers, piercing lances and homing darts.
export const FEATHER_SHAPES = () => ({
  feather: featherShape(),
  lance: POWER.lanceShape(),
  seeker: POWER.seekerShape(),
});
// Power-ups on the field, the wingmen beside the angel ("mate") and the shield rings around it.
export const PICKUP_SHAPES = () => ({
  rate: SHOTS.rateShape(),
  spread: SHOTS.spreadShape(),
  shield: POWER.shieldShape(),
  wing: POWER.wingShape(),
  pierce: POWER.pierceShape(),
  homing: POWER.homingShape(),
  shock: POWER.shockShape(),
  slow: POWER.slowShape(),
  double: POWER.doubleShape(),
  mate: POWER.mateShape(),
  ring: SHOTS.bubbleShape(),
});
// In the overlay: the running shock wave.
export const WAVE_SHAPES = () => ({ wave: POWER.waveShape() });
