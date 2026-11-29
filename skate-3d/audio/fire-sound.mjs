// Which volleys of the angel's fire tick and how loud (phase 6 round 2; user, 2026-11-28: "der
// fuer sound ist zu laut"). One tick per volley at most, whatever the number of feathers. Volleys
// closer together than `minGap` tick only every second time, and the level per tick falls with
// the rate so that the stream as a whole gets a little quieter, never louder, with every rate
// power-up (`dropDb` at twice the base rate). A higher rate is heard as a slightly higher pitch
// instead. Pure, tested in Node (tools/audio-fire.test.mjs).
export const FIRE_SOUND = Object.freeze({
  // Fire interval without power-ups (angel/constants.mjs POWER.rateIntervals[0]).
  base: 0.15,
  minGap: 0.11,
  dropDb: 2,
  // Playback rate at twice the base fire rate.
  pitch: 1.18,
});

const speedUp = (interval) => Math.max(0, FIRE_SOUND.base / interval - 1);

// Level (0 … 1) of the tick for the volley with this running number, 0 when it stays silent.
export function fireTick(volley, interval) {
  const every = interval < FIRE_SOUND.minGap ? 2 : 1;
  if (volley % every !== 0) return 0;
  const power = 10 ** ((-FIRE_SOUND.dropDb * speedUp(interval)) / 10);
  const spacing = (interval * every) / FIRE_SOUND.base;
  return Math.min(1, Math.sqrt(power * spacing));
}

export const firePitch = (interval) =>
  1 + (FIRE_SOUND.pitch - 1) * Math.min(1, speedUp(interval));
