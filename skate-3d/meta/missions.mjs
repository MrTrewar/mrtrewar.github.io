// Missions (spec 12): three are active at a time, the three of the current set. A set finished
// raises the sponsor level by one and the next set becomes active with the next run. Pure: the
// progress is a plain object { level, done, totals }, every function returns a new one.
//   level   finished sets = sponsor level (0 … 15)
//   done    ids of the active set's missions that are fulfilled
//   totals  id → value collected so far by a mission that counts over several runs
import { MISSION_SETS, TOP_LEVEL } from "./mission-sets.mjs";
import { newCounters } from "./mission-counters.mjs";

export const newProgress = () =>
  Object.freeze({
    level: 0,
    done: Object.freeze([]),
    totals: Object.freeze({}),
  });

// The set whose missions are active, or null once every set is finished.
export const activeSet = (progress) => MISSION_SETS[progress.level] ?? null;

const valueOf = (mission, progress, counters) => {
  if (progress.done.includes(mission.id)) return mission.target;
  const before =
    mission.span === "total" ? (progress.totals[mission.id] ?? 0) : 0;
  return Math.min(mission.target, before + counters[mission.counter]);
};

// The three active missions with their value: [{ id, fresh, target, value, done }]. `fresh` marks
// the new mechanic of the set. counters: what the running (or just finished) run did so far.
export function missionStatus(progress, counters = newCounters()) {
  const set = activeSet(progress);
  if (!set) return [];
  return set.missions.map((mission, index) => {
    const value = valueOf(mission, progress, counters);
    return Object.freeze({
      id: mission.id,
      fresh: index === 0,
      span: mission.span,
      target: mission.target,
      value,
      done: value >= mission.target,
    });
  });
}

// Ids fulfilled by this run that were not fulfilled before and are not in `announced` yet.
export const newlyDone = (progress, counters, announced = []) =>
  missionStatus(progress, counters)
    .filter((mission) => mission.done)
    .map((mission) => mission.id)
    .filter((id) => !progress.done.includes(id) && !announced.includes(id));

// Books a run: { progress, finished, reward }. `finished` is the set this run completed (or
// null), `reward` what it unlocks. The missions of the next set start with the next run.
export function settleRun(progress, counters) {
  const set = activeSet(progress);
  if (!set) return { progress, finished: null, reward: null };
  const status = missionStatus(progress, counters);
  if (status.every((mission) => mission.done)) {
    return {
      progress: Object.freeze({
        level: progress.level + 1,
        done: Object.freeze([]),
        totals: Object.freeze({}),
      }),
      finished: set,
      reward: set.reward,
    };
  }
  const open = status.filter(
    (mission) => !mission.done && mission.span === "total",
  );
  return {
    progress: Object.freeze({
      level: progress.level,
      done: Object.freeze(
        status.filter((mission) => mission.done).map((mission) => mission.id),
      ),
      totals: Object.freeze(
        Object.fromEntries(open.map((mission) => [mission.id, mission.value])),
      ),
    }),
    finished: null,
    reward: null,
  };
}

const isLevel = (value) =>
  Number.isSafeInteger(value) && value >= 0 && value <= TOP_LEVEL;

// Stored progress as it may be used: unknown ids and values outside a mission's range are left
// out, anything that is no progress at all gives a fresh start.
export function checkProgress(data) {
  if (!data || typeof data !== "object" || !isLevel(data.level))
    return newProgress();
  const missions = MISSION_SETS[data.level]?.missions ?? [];
  const done = Array.isArray(data.done)
    ? missions.map(({ id }) => id).filter((id) => data.done.includes(id))
    : [];
  const stored =
    data.totals && typeof data.totals === "object" ? data.totals : {};
  const counts = (mission) =>
    mission.span === "total" &&
    !done.includes(mission.id) &&
    Number.isSafeInteger(stored[mission.id]) &&
    stored[mission.id] > 0 &&
    stored[mission.id] < mission.target;
  return Object.freeze({
    level: data.level,
    done: Object.freeze(done),
    totals: Object.freeze(
      Object.fromEntries(
        missions.filter(counts).map(({ id }) => [id, stored[id]]),
      ),
    ),
  });
}
