// Options from the address. `?seed=123` fixes the run seed: captures use it so the course does
// not depend on how often three.js has drawn from Math.random (every object UUID does) before
// the run. `?backdrop=off` hides the far plane, so the painted sky can be judged on its own;
// `?angel=off` switches the angel section off.
const MAX_SEED = 4294967295;

export function seedFromQuery(search) {
  const value = new URLSearchParams(search).get("seed");
  if (value === null || !/^\d{1,10}$/.test(value)) return null;
  const seed = Number(value);
  return seed <= MAX_SEED ? seed : null;
}

export const randomRunSeed = () => Math.floor(Math.random() * MAX_SEED);

export const farPlaneFromQuery = (search) =>
  new URLSearchParams(search).get("backdrop") !== "off";

// `?angel=off` keeps the crash of spec 3.7 without the angel section (spec 16.1): skate regression
// test, captures and the skate lab.
export const angelFromQuery = (search) =>
  new URLSearchParams(search).get("angel") !== "off";

// `?world=neon` (or city, 1) and `?world=dunes` (or egypt, 2) start a free run in that world:
// for perf and capture runs of phase 5 part 2, not offered to players (sim/run.mjs worldShift).
const WORLD_NAMES = Object.freeze({
  jungle: 0,
  0: 0,
  neon: 1,
  city: 1,
  1: 1,
  dunes: 2,
  egypt: 2,
  2: 2,
});

export const worldShiftFromQuery = (search) =>
  WORLD_NAMES[new URLSearchParams(search).get("world")] ?? 0;
