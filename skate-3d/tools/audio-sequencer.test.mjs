// Music sequencer (spec 9, phase 6): look-ahead scheduling against a simulated
// AudioContext.currentTime. Every note lies on the song's grid (origin + k · step, no drift over
// five minutes, for every piece), song and mix changes land exactly on a bar line (also from and
// to the 12/8 pieces), and the flow stage decides how many of the four voices play.
import assert from "node:assert/strict";
import test from "node:test";

import { mixFor } from "../audio/mix.mjs";
import {
  LOOKAHEAD,
  Sequencer,
  barSeconds,
  stepSeconds,
} from "../audio/sequencer.mjs";
import { SONG_GROUPS, SONGS } from "../audio/songs/index.mjs";

const EPSILON = 1e-9;

// A timer that fires every 15–40 ms like setInterval under load (seeded, reproducible).
function jitteryClock(seed = 7) {
  let state = seed;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return 0.015 + (state / 4294967296) * 0.025;
  };
}

function runFor(sequencer, seconds, { from = 0, onTick = () => {} } = {}) {
  const next = jitteryClock();
  const events = [];
  for (let now = from; now < from + seconds; now += next()) {
    onTick(now);
    for (const event of sequencer.schedule(now)) {
      assert.ok(event.time >= now - EPSILON, "never scheduled in the past");
      assert.ok(
        event.time < now + LOOKAHEAD + EPSILON,
        "within the look-ahead",
      );
      events.push(event);
    }
  }
  return events;
}

const isOnGrid = (time, origin, step) => {
  const steps = (time - origin) / step;
  return Math.abs(steps - Math.round(steps)) < 1e-6;
};

// Five minutes of one piece at Fire: every note on the grid, one downbeat kick per bar.
function fiveMinutes(id) {
  const song = SONGS[id];
  const sequencer = new Sequencer(SONGS);
  const origin = 0.25;
  sequencer.start({ song: id, at: origin, mix: mixFor({ flowStage: 2 }) });
  const events = runFor(sequencer, 300);
  const step = stepSeconds(song);
  const drumSteps = new Set();
  for (const event of events) {
    assert.ok(isOnGrid(event.time, origin, step), `${id} off grid`);
    const index = Math.round((event.time - origin) / step);
    assert.ok(Math.abs(origin + index * step - event.time) < EPSILON, id);
    if (event.voice === "drums") drumSteps.add(`${index}:${event.drum}`);
  }
  const last = events.at(-1).time;
  assert.ok(
    last > 299.6 && last < 300 + LOOKAHEAD,
    `${id} still scheduling at five minutes`,
  );
  // Every bar of the loop repeats its first kick at the bar line: count the bar lines.
  const bars = Math.floor((last - origin) / barSeconds(song)) + 1;
  const downbeats = events.filter(
    (event) =>
      event.voice === "drums" && event.drum === "kick" && event.step === 0,
  );
  assert.equal(
    downbeats.length,
    bars,
    `${id}: one downbeat kick per bar, none lost or doubled`,
  );
  assert.equal(
    drumSteps.size,
    events.filter((event) => event.voice === "drums").length,
    id,
  );
  return bars;
}

test("every piece stays on the beat for five minutes: every step exactly once, no drift", () => {
  for (const id of Object.keys(SONGS)) {
    const bars = fiveMinutes(id);
    // All of the form was heard several times over.
    assert.ok(bars >= SONGS[id].bars * 4, `${id}: ${bars} bars`);
  }
});

test("a stalled timer skips the missed steps and stays on the grid", () => {
  const sequencer = new Sequencer(SONGS);
  sequencer.start({ song: "neon", at: 0, mix: mixFor({ flowStage: 1 }) });
  const step = stepSeconds(SONGS.neon);
  const before = sequencer.schedule(0);
  // A 4.7 s stall: the next call plans from the clock on, not the missed steps.
  const after = sequencer.schedule(4.79);
  assert.ok(before.length > 0 && after.length > 0);
  for (const event of [...before, ...after])
    assert.ok(isOnGrid(event.time, 0, step));
  assert.ok(after.every((event) => event.time >= 4.79));
  assert.ok(after.every((event) => event.time < 4.79 + LOOKAHEAD));
});

// Switches from one piece to another in mid-bar; returns what was heard.
function switchSongs(from, to, askAfter) {
  const sequencer = new Sequencer(SONGS);
  const origin = 0.1;
  sequencer.start({ song: from, at: origin, mix: mixFor({ flowStage: 0 }) });
  const bar = barSeconds(SONGS[from]);
  let requestedAt = null;
  const events = runFor(sequencer, askAfter + bar * 3 + 2, {
    onTick: (now) => {
      if (requestedAt === null && now > askAfter) {
        requestedAt = now;
        sequencer.request({ song: to });
      }
    },
  });
  return { events, origin, bar, requestedAt };
}

test("a change of piece lands exactly on the next bar line, for every piece", () => {
  const ids = Object.keys(SONGS);
  ids.forEach((from, index) => {
    // The next piece of the same group (a new stage) or of the next group (another world).
    const group = SONG_GROUPS[SONGS[from].group];
    const targets = [
      group[(group.indexOf(from) + 1) % group.length],
      ids[(index + 3) % ids.length],
    ];
    for (const to of targets) {
      const label = `${from} → ${to}`;
      const heard = switchSongs(from, to, 3.37);
      const { events, origin, bar, requestedAt } = heard;
      const first = events.find((event) => event.song === to);
      assert.ok(first, `${label}: the new piece plays`);
      const bars = (first.time - origin) / bar;
      assert.ok(
        Math.abs(bars - Math.round(bars)) < 1e-6,
        `${label}: on a bar line of the old piece`,
      );
      assert.ok(first.time >= requestedAt, `${label}: not before the request`);
      assert.ok(
        first.time - requestedAt <= bar + LOOKAHEAD,
        `${label}: at the next bar, not later`,
      );
      assert.equal(first.step, 0, label);
      assert.equal(first.bar, 0, `${label}: starts at its first bar`);
      const lastOld = events.filter((event) => event.song === from).at(-1);
      assert.ok(lastOld.time < first.time, label);
      // The new piece keeps its own grid from the switch on.
      const step = stepSeconds(SONGS[to]);
      for (const event of events.filter((e) => e.song === to))
        assert.ok(isOnGrid(event.time, first.time, step), label);
    }
  });
});

test("a mix change waits for the bar line too", () => {
  const sequencer = new Sequencer(SONGS);
  sequencer.start({ song: "jungle", at: 0, mix: mixFor({ flowStage: 0 }) });
  const bar = barSeconds(SONGS.jungle);
  let requestedAt = null;
  const events = runFor(sequencer, 8, {
    onTick: (now) => {
      if (requestedAt === null && now > 2.2) {
        requestedAt = now;
        sequencer.request({ mix: mixFor({ flowStage: 2 }) });
      }
    },
  });
  // The first bar line after the request, or the one after it when the look-ahead had already
  // planned the first one.
  const nextLine = Math.ceil(requestedAt / bar) * bar;
  const firstPad = events.find((event) => event.voice === "pad");
  assert.ok(firstPad, "the pad comes in");
  assert.equal(firstPad.step, 0, "on the downbeat");
  assert.ok(
    Math.abs(firstPad.time / bar - Math.round(firstPad.time / bar)) < 1e-6,
  );
  assert.ok(firstPad.time >= nextLine - EPSILON);
  assert.ok(firstPad.time <= nextLine + bar + EPSILON);
  const firstLead = events.find((event) => event.voice === "lead");
  assert.ok(
    firstLead.time >= firstPad.time,
    "the melody joins in the same bar",
  );
  assert.equal(firstLead.bar, firstPad.bar);
});

test("voices per flow stage in every piece: cruise 2, flow 3, fire 4, SPECIAL lifts the melody an octave", () => {
  const voicesOf = (events) => [...new Set(events.map((e) => e.voice))].sort();
  for (const id of Object.keys(SONGS)) {
    const voicesHeard = (mix) => {
      const sequencer = new Sequencer(SONGS);
      sequencer.start({ song: id, at: 0, mix });
      return runFor(sequencer, barSeconds(SONGS[id]) * 4);
    };
    const cruise = voicesHeard(mixFor({ flowStage: 0 }));
    assert.deepEqual(voicesOf(cruise), ["bass", "drums"], id);
    const flow = voicesHeard(mixFor({ flowStage: 1 }));
    assert.deepEqual(voicesOf(flow), ["bass", "drums", "pad"], id);
    const fire = voicesHeard(mixFor({ flowStage: 2 }));
    assert.equal(voicesOf(fire).length, 4, id);
    const special = voicesHeard(mixFor({ flowStage: 2, special: true }));
    const lead = fire.filter((e) => e.voice === "lead");
    const high = special.filter((e) => e.voice === "lead");
    assert.ok(lead.length > 0 && high.length === lead.length, id);
    high.forEach((event, index) =>
      assert.equal(event.midi, lead[index].midi + 12, id),
    );
  }
  assert.equal(mixFor({ scene: "menu" }).voices.length, 3);
});

test("the angel piece builds up over the flight", () => {
  assert.equal(mixFor({ scene: "angel", angelTime: 2 }).voices.length, 3);
  assert.equal(mixFor({ scene: "angel", angelTime: 30 }).voices.length, 4);
});

test("stop ends the schedule at once", () => {
  const sequencer = new Sequencer(SONGS);
  sequencer.start({ song: "angel", at: 0, mix: mixFor({ scene: "angel" }) });
  assert.ok(sequencer.schedule(0).length > 0);
  sequencer.stop();
  assert.deepEqual(sequencer.schedule(0.5), []);
  assert.equal(sequencer.playing, false);
});
