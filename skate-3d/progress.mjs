// Board colours. ride-v5 stores under its own keys; unlocked board colours of side-jungle-v4 are
// taken over once, the old data is never deleted. (Daily course: meta/daily.mjs, daily ghost:
// meta/ghost-store.mjs.)
import { STRINGS } from "./i18n/strings.de.mjs";
import { RULESET } from "./sim/constants.mjs";

const PREFIX = `jungle-ride:${RULESET}`;
export const LEGACY_PROGRESS_KEY = "jungle-ride:side-jungle-v4:progress";
export const PROGRESS_KEY = `${PREFIX}:progress`;

// `stat` is the run statistic that counts; the ids stay those of ride-v4 so unlocks carry over.
export const CHALLENGES = Object.freeze(
  [
    { id: "rails", stat: "rails", target: 3, color: "#a1f3e2", name: "RIVER" },
    {
      id: "perfect",
      stat: "perfect",
      target: 5,
      color: "#ffca82",
      name: "SUNSET",
    },
    {
      id: "risky",
      stat: "specials",
      target: 3,
      color: "#f29fb0",
      name: "BLOOM",
    },
  ].map((challenge) =>
    Object.freeze({
      ...challenge,
      name: STRINGS.boards.names[challenge.id],
      label: STRINGS.boards.challenges[challenge.id],
    }),
  ),
);

function parseProgress(text) {
  const data = JSON.parse(text || "{}");
  const unlocked = Array.isArray(data.unlocked)
    ? data.unlocked.filter((id) => CHALLENGES.some((c) => c.id === id))
    : [];
  const selected =
    data.selected === "default" || unlocked.includes(data.selected)
      ? data.selected
      : "default";
  return { unlocked: [...new Set(unlocked)], selected };
}

export function readProgress(storage) {
  try {
    const current = storage.getItem(PROGRESS_KEY);
    return parseProgress(current ?? storage.getItem(LEGACY_PROGRESS_KEY));
  } catch {
    return { unlocked: [], selected: "default" };
  }
}

export function saveProgress(storage, progress) {
  storage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function completeChallenges(progress, stats) {
  const reached = CHALLENGES.filter((c) => stats[c.stat] >= c.target);
  const unlocked = [
    ...new Set([...progress.unlocked, ...reached.map((c) => c.id)]),
  ];
  return { ...progress, unlocked };
}
