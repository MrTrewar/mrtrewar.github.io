// Optional fixed run seed from the address (`?seed=123`). Captures use it so the course does not
// depend on how often three.js has drawn from Math.random (every object UUID does) before the run.
const MAX_SEED = 4294967295;

export function seedFromQuery(search) {
  const value = new URLSearchParams(search).get("seed");
  if (value === null || !/^\d{1,10}$/.test(value)) return null;
  const seed = Number(value);
  return seed <= MAX_SEED ? seed : null;
}

export const randomRunSeed = () => Math.floor(Math.random() * MAX_SEED);
