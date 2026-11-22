// "Erste Line" (spec 10): the guided first run, about a minute on a fixed motif order of the
// provisional generator (sim/generator.mjs scripted run; the chunk library follows in phase 5).
// Every lesson opens with a long platform (time to read), then repeats its action. A fall restarts
// the lesson; the flip lesson also asks for one clean landing with a trick. Pure: works on a Run.
import { airReach } from "../sim/obstacles.mjs";
import { PUSH } from "../sim/constants.mjs";
import { airtime } from "../sim/physics.mjs";
import { CUE_LEAD_SECONDS, actionCue, cueTempo } from "../ui/cue.mjs";

export const TUTORIAL_SEED = 2026;
export const TUTORIAL_DONE_KEY = "jungle-ride:ride-v5:tutorial";

// trick: the lesson guides a held flip in the air; clean: it needs a clean trick landing.
export const LESSONS = Object.freeze(
  [
    { id: "jump", motifs: ["rest", "rest", "rest"] },
    { id: "push", motifs: ["rest", "push", "push"] },
    { id: "brake", motifs: ["rest", "brake2", "rest", "brake"] },
    { id: "grind", motifs: ["rest", "rail", "rest", "rail", "rest"] },
    {
      id: "flip",
      motifs: ["rest", "rest", "rest", "rest"],
      trick: true,
      clean: true,
    },
    {
      id: "line",
      motifs: ["rest", "push", "rest", "brake", "rest", "rail", "rest", "rest"],
    },
  ].map((lesson) =>
    Object.freeze({ ...lesson, motifs: Object.freeze(lesson.motifs) }),
  ),
);

// The jump key shows once a jump now would land this many seconds of tempo past the target's near
// edge, or when the edge is this close (last chance, coyote time still helps).
// Push and brake count as settled this close to their end of the range.
// ahead: the cue comes this much before the jump would reach, so a reaction of 0.1–0.45 s still
// takes off inside the window (the tutorial's push gaps and stones are laid leniently and leave
// about 0.42 s; tools/tutorial.test.mjs checks every tick from 0.1 to 0.45 s).
export const HOP = Object.freeze({
  into: 0.02,
  ahead: 0.1,
  lastChance: 0.12,
  settled: 0.1,
});
const CLEAN = Object.freeze(["clean", "perfect"]);

export const scriptFrom = (from) =>
  LESSONS.slice(from).flatMap((lesson) => lesson.motifs);

// Lesson index of a script step of a run that started at lesson `from`.
export function lessonOfStep(step, from) {
  if (step === undefined || step === null) return from;
  let first = 0;
  for (let index = from; index < LESSONS.length; index++) {
    first += LESSONS[index].motifs.length;
    if (step < first) return index;
  }
  return LESSONS.length - 1;
}

// Lesson of the rider: the one of his support; in the air the lesson he jumped from.
export function currentLesson(run, from, previous) {
  if (run.support === null) return previous ?? from;
  const support = run.entities.find((entity) => entity.id === run.support);
  return lessonOfStep(support?.step, from);
}

// The last scripted surface: landing there finishes the tutorial.
export const finalStep = (from) => scriptFrom(from).length - 1;

export const isDone = (storage) => {
  try {
    return storage?.getItem(TUTORIAL_DONE_KEY) === "done";
  } catch {
    return false;
  }
};

export function markDone(storage) {
  try {
    storage?.setItem(TUTORIAL_DONE_KEY, "done");
  } catch {
    // without storage the tutorial shows again on the next visit
  }
}

// A clean trick landing counts for lessons that ask for one.
export const countsAsClean = (landing) =>
  Boolean(landing?.tricks?.length && CLEAN.includes(landing.quality));

// The lesson passed when it asks for nothing more than getting through, or got its clean landing.
export const lessonPassed = (lesson, cleanLandings) =>
  !LESSONS[lesson]?.clean || cleanLandings > 0;

const farEdge = (surface) => surface.at + surface.length / 2;
const nearEdge = (surface) => surface.at - surface.length / 2;
const notBehind = (run, edge) => (entity) =>
  !entity.optional && farEdge(entity) > run.distance && nearEdge(entity) >= edge;
const byPosition = (a, b) => a.at - b.at;

// The surface the rider flies towards: the first one ahead that is not an optional upper rail.
const flightTarget = (run) =>
  run.entities.filter(notBehind(run, -Infinity)).sort(byPosition)[0];

function airCue(run, lesson) {
  const { air } = run;
  if (LESSONS[lesson]?.trick && air) {
    if (air.flip?.held) return air.flip.turns >= 1 ? "release" : "flip";
    if (!air.flip && run.vy > 0) return "flip";
    return null;
  }
  // Push gaps and stones: keep the key of the take-off through the flight (air control). Right
  // after the take-off the first surface ahead is still the support, so the held key decides.
  if (run.launchPush > 1 + HOP.settled) return "push";
  if (run.launchPush < 1 - HOP.settled) return "brake";
  const target = flightTarget(run);
  if (target?.demand === "push") return "push";
  if (target?.demand === "brake" || target?.motif === "stone") return "brake";
  return null;
}

const secondsToEdge = (run, support) =>
  (farEdge(support) - run.distance) / Math.max(1, cueTempo(run));

// True once a jump now lands at least HOP.into seconds of tempo inside the next surface. The held
// key adds its air correction like in the flight (sim/obstacles.mjs airReach).
function jumpReaches(run, support) {
  const edge = farEdge(support);
  const target = run.entities.filter(notBehind(run, edge - 0.01)).sort(byPosition)[0];
  if (!target) return false;
  const flight = airtime(target.y - run.y);
  if (flight === null) return false;
  const axis = Math.sign(run.push - 1);
  const travel =
    run.speed * flight + axis * airReach(run.speed / run.push, flight);
  const from = run.distance + run.speed * HOP.ahead;
  return from + travel >= nearEdge(target) + run.speed * HOP.into;
}

// Push or brake has reached its end of the range (the jump is planned with the final tempo).
function settled(run, tempo) {
  if (tempo === "push") return run.push >= PUSH.max - HOP.settled;
  if (tempo === "brake") return run.push <= PUSH.min + HOP.settled;
  // A free jump: wait until a late released push or brake has rolled back, else the cue shows
  // for a jump at the wrong tempo.
  return Math.abs(run.push - 1) <= HOP.settled;
}

// Cue over the rider in the tutorial: the key exactly when it is needed. Ids: push, brake (hold
// before a push gap or stones), hop (jump), hop-push / hop-brake (jump and keep holding), jump (off
// the rail end), flip (hold in the air), release (let go before the landing).
export function tutorialCue(run, lesson) {
  if (run.grind?.ending) return "jump";
  if (run.support === null) return airCue(run, lesson);
  if (run.rail !== null) return null;
  const support = run.entities.find((entity) => entity.id === run.support);
  if (!support) return null;
  const left = secondsToEdge(run, support);
  const tempo = actionCue(run);
  if (left > CUE_LEAD_SECONDS) return tempo;
  const lastChance = left < HOP.lastChance;
  const ready = settled(run, tempo) && jumpReaches(run, support);
  if (!lastChance && !ready) return tempo;
  return tempo ? `hop-${tempo}` : "hop";
}
