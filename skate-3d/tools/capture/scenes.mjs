// Drives one session from the menu to the requested states. The order is fixed so that
// the same arguments always produce the same frames.

export const WORLDS = Object.freeze({ jungle: 0, city: 1, egypt: 2 });
export const STATES = Object.freeze([
  "intro",
  "start",
  "air",
  "grind",
  "crash",
  "end",
]);

const ARRIVAL_FRAMES = 150;
const SEARCH_FRAMES = 3600;

const ride = (page, condition, maxFrames) =>
  page.evaluate(
    ({ condition, maxFrames }) => window.rideUntil(condition, maxFrames),
    { condition, maxFrames },
  );
const advance = (page, frames) =>
  page.evaluate((count) => window.advanceFrames(count), frames);

async function advanceUntil(page, condition, maxFrames, extraFrames) {
  return page.evaluate(
    ({ condition, maxFrames, extraFrames }) => {
      const check = new Function("r", `return (${condition});`);
      let frame = 0;
      while (frame < maxFrames && !check(window.inspect())) {
        window.advanceFrames(1);
        frame++;
      }
      window.advanceFrames(extraFrames);
      return { reached: frame < maxFrames, frame };
    },
    { condition, maxFrames, extraFrames },
  );
}

export async function playSession({ page, world, wanted, shot }) {
  const worldIndex = WORLDS[world];
  const lastWanted = Math.max(
    ...[...wanted].map((state) => STATES.indexOf(state)),
  );
  const notes = [];
  const reach = async (state, result) => {
    if (!result.reached)
      notes.push(`${state}: nicht erreicht (${JSON.stringify(result)})`);
    if (wanted.has(state) && result.reached) await shot(state);
    return STATES.indexOf(state) < lastWanted;
  };

  await advance(page, 20);
  if (!(await reach("intro", { reached: true }))) return notes;

  await page.click("#start");
  await advance(page, 40);
  if (worldIndex > 0) {
    const arrival = await ride(page, `r.level >= ${worldIndex}`, 6000);
    if (!arrival.reached)
      notes.push(`Welt ${world}: nicht erreicht (${JSON.stringify(arrival)})`);
    await ride(page, "false", ARRIVAL_FRAMES);
  }
  if (!(await reach("start", { reached: true }))) return notes;

  const inWorld = `r.level === ${worldIndex}`;
  const air = await ride(
    page,
    `${inWorld} && r.trick && r.jumpTime > .3 && r.jumpTime < .5`,
    SEARCH_FRAMES,
  );
  if (!(await reach("air", air))) return notes;
  const grind = await ride(
    page,
    `${inWorld} && r.rail && r.particles > 8`,
    SEARCH_FRAMES,
  );
  if (!(await reach("grind", grind))) return notes;

  await page.evaluate(() => window.releaseBot());
  const crash = await advanceUntil(page, "r.state !== 'playing'", 1800, 14);
  if (!(await reach("crash", crash))) return notes;
  const end = await advanceUntil(page, "r.state === 'over'", 600, 30);
  await reach("end", end);
  return notes;
}
