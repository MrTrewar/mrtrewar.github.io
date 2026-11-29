// "Erste Line" (spec 10): a fixed, deterministic course of six lessons, and key cues that are
// enough to get through it. The cue rider below presses only what the cue shows, 0.2 s late
// (a human reaction; 0.15 and 0.25 s are checked too), and must finish every lesson in about a
// minute.
import assert from "node:assert/strict";
import test from "node:test";

import {
  LESSONS,
  TUTORIAL_SEED,
  countsAsClean,
  currentLesson,
  finalStep,
  lessonOfStep,
  lessonPassed,
  scriptFrom,
  tutorialCue,
} from "../meta/tutorial.mjs";
import { FIXED_STEP } from "../sim/constants.mjs";
import { Run } from "../sim/run.mjs";

const REACTION_TICKS = 12;
const LIMIT_SECONDS = 90;

const HOLDS = Object.freeze({
  push: ["push"],
  "hop-push": ["push"],
  brake: ["brake"],
  "hop-brake": ["brake"],
  flip: ["flip"],
});

// Plays a tutorial run from lesson `from`, reacting to each cue REACTION_TICKS late.
// only: stop when the rider reaches the next lesson (one lesson on its own).
function rideCues(from = 0, { reaction = REACTION_TICKS, only = false } = {}) {
  const landings = [];
  const run = new Run(
    TUTORIAL_SEED,
    (event) => {
      if (event.type === "land" && event.landing) landings.push(event.landing);
    },
    { script: scriptFrom(from) },
  );
  const seen = new Set();
  const cues = [];
  let lastCue = null;
  let lesson = from;
  const last = finalStep(from);
  while (!run.dead && run.time < LIMIT_SECONDS) {
    const support = run.entities.find((entity) => entity.id === run.support);
    if (support?.step === last) break;
    lesson = currentLesson(run, from, lesson);
    if (only && lesson > from) break;
    const cue = tutorialCue(run, lesson);
    cues.push(cue);
    if (cue) seen.add(`${LESSONS[lesson].id}:${cue}`);
    const acted =
      cues.length > reaction ? cues[cues.length - 1 - reaction] : null;
    const held = HOLDS[acted] || [];
    for (const action of ["push", "brake", "flip"])
      run.setAction(action, held.includes(action));
    const jumpCue = acted?.startsWith("hop") || acted === "jump";
    run.setAction("jump", jumpCue && acted !== lastCue);
    lastCue = acted;
    run.tick(FIXED_STEP);
  }
  return { run, seen, landings };
}

test("the tutorial course is the same every time and lays its motifs in order", () => {
  const a = new Run(TUTORIAL_SEED, () => {}, { script: scriptFrom(0) });
  const b = new Run(TUTORIAL_SEED, () => {}, { script: scriptFrom(0) });
  assert.deepEqual(a.entities, b.entities);
  const steps = a.entities.filter((entity) => entity.step !== undefined);
  assert.equal(steps[0].motif, "rest");
  assert.equal(steps[0].step, 0);
  const pushTarget = a.entities.find((entity) => entity.demand === "push");
  assert.equal(lessonOfStep(pushTarget.step, 0), 1);
});

test("lesson steps map to lessons from any starting lesson", () => {
  assert.equal(lessonOfStep(undefined, 3), 3);
  assert.equal(lessonOfStep(0, 0), 0);
  assert.equal(lessonOfStep(LESSONS[0].motifs.length, 0), 1);
  assert.equal(lessonOfStep(0, 4), 4);
  assert.equal(scriptFrom(4)[0], LESSONS[4].motifs[0]);
  assert.equal(lessonOfStep(finalStep(0), 0), LESSONS.length - 1);
});

test("a rider who follows only the key cues finishes the first line in about a minute", () => {
  const { run, seen } = rideCues(0);
  assert.equal(run.dead, false, `fell at ${run.distance.toFixed(1)} m`);
  assert.ok(run.time >= 45 && run.time <= 75, `${run.time.toFixed(1)} s`);
  for (const cue of [
    "jump:hop",
    "push:push",
    "push:hop-push",
    "brake:brake",
    "brake:hop-brake",
    "grind:jump",
    "flip:flip",
    "flip:release",
  ])
    assert.ok(seen.has(cue), `${cue} missing: ${[...seen].join(" ")}`);
  assert.ok(run.stats.rails >= 2, "both rails grinded");
});

test("the flip lesson ends with clean trick landings when the cues are followed", () => {
  const { run, landings } = rideCues(4);
  assert.equal(run.dead, false);
  const clean = landings.filter(countsAsClean).length;
  assert.ok(clean >= 3, `clean trick landings: ${clean}`);
  assert.equal(lessonPassed(4, clean), true);
  assert.equal(lessonPassed(4, 0), false);
  assert.equal(lessonPassed(0, 0), true);
});

test("ignoring the push cue fails the push lesson", () => {
  const run = new Run(TUTORIAL_SEED, () => {}, { script: scriptFrom(1) });
  while (!run.dead && run.time < 30) {
    const cue = tutorialCue(run, 1);
    run.setAction("jump", Boolean(cue?.startsWith("hop")));
    run.tick(FIXED_STEP);
  }
  assert.equal(run.dead, true);
});

// Since phase 5 (2026-11-22): every reaction from 0.1 to 0.45 s (6 to 27 ticks) gets through the
// jump, push, brake and grind lessons and the line (was 0.15 to 0.25 s). Push gaps, stones and the
// brake target of the tutorial are laid more leniently (sim/obstacles.mjs `lenient…`), its rests
// are longer and the jump cue comes 0.1 s ahead. The flip lesson asks for a release within the
// 1.05 s flight, so a reaction above 0.33 s bails there (no fall); it is checked up to 0.33 s,
// and so is the whole line in one go.
test("every lesson can be restarted on its own and finished from its cues", () => {
  for (let reaction = 6; reaction <= 27; reaction++)
    for (let from = 0; from < LESSONS.length; from++) {
      if (LESSONS[from].trick && reaction > 20) continue;
      const { run } = rideCues(from, { reaction, only: true });
      assert.equal(
        run.dead,
        false,
        `lesson ${LESSONS[from].id}, reaction ${reaction} ticks`,
      );
    }
  for (let reaction = 6; reaction <= 20; reaction++)
    assert.equal(rideCues(0, { reaction }).run.dead, false, `line, ${reaction} ticks`);
});
