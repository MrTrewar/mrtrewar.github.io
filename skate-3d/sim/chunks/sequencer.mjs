// Chunk order of a run (spec 4.2 and 4.3). Every stage (520 m) has a world: jungle, neon, dunes,
// then the same three as remix with higher difficulty, then again. Inside a stage the cycle is
// warm-up, build-up, build-up, high point (the world's signature chunk), rest, and the difficulty
// rises with the way through the stage. No chunk twice in a row. Near the stage end short pieces
// fill up to a gate chunk whose long platform carries the gate at the boundary. The first 170 m of
// a run are warm-up chunks only. Choices use run.random(), so the course depends on the seed only.
import { TEMPO } from "../constants.mjs";
import { stageAt } from "../physics.mjs";
import { chunkMeta } from "./meta.mjs";
import { COURSE } from "./pieces.mjs";
import { SHARED_CHUNKS } from "./library.mjs";
import { WORLD_CHUNKS } from "./worlds.mjs";

export const STAGE_WORLDS = Object.freeze(["jungle", "city", "egypt"]);
export const REMIX_FROM = 3;
export const CHUNKS = Object.freeze([...SHARED_CHUNKS, ...WORLD_CHUNKS]);
// Roles after the gate (its long platform is the warm-up): build-up until the room left in the
// stage only takes the high point, then build-up and rest while there is room; the gate platform
// is the rest at the end of the stage.
const AFTER_PEAK = Object.freeze(["build"]);
// Seconds of cruise tempo kept free before the boundary for the gate piece, and the share of a
// signature chunk among the high points of its world.
// lookahead: the chunk is chosen while the last piece before it is laid (up to this long);
// remixLength: a remix chunk is up to this much longer than measured (stone pairs).
const SEQUENCE = Object.freeze({
  gateRoom: 2.6,
  lookahead: 2,
  signature: 0.6,
  world: 0.5,
  filler: 4,
  warmChunk: 60,
  remixLength: 1.15,
  builds: 2,
});

export const worldOfStage = (stage) =>
  STAGE_WORLDS[stage % STAGE_WORLDS.length];
// Index into STAGE_WORLDS (and the palettes of worlds.mjs, same order).
export const worldIndexOfStage = (stage) => stage % STAGE_WORLDS.length;
export const isRemix = (stage) => stage >= REMIX_FROM;

// Highest difficulty per role at a stage; remix stages allow one more.
function ceiling(role, stage) {
  const extra = isRemix(stage) ? 1 : 0;
  if (role === "peak") return Math.min(5, 3 + stage + extra);
  if (role === "build") return Math.min(4, 2 + stage + extra);
  return 1;
}

// Remix (spec 4.3): stones come in pairs, and the first deck turns into the block of the world.
const REMIX_DECK = Object.freeze({
  jungle: "crumble",
  city: "mover",
  egypt: "slope",
});
// A deck before a push gap or stones stays (it is the take-off where the input starts).
export function remixPieces(pieces, world) {
  let swapped = false;
  return pieces.map((piece, index) => {
    if (piece.kind === "brake") return { ...piece, kind: "brake2" };
    const next = pieces[index + 1]?.kind ?? "";
    const takeoff = next === "push" || next.startsWith("brake");
    // A deck behind a kicker stays too: its length catches the lifted flight at Fire.
    const kicked = pieces[index - 1]?.kind === "kicker";
    if (piece.kind !== "deck" || swapped || takeoff || kicked) return piece;
    swapped = true;
    return { ...piece, kind: REMIX_DECK[world] };
  });
}

const seconds = new Map();
// Length of a chunk in seconds of cruise tempo (measured once, meta.mjs).
export function chunkSeconds(chunk) {
  if (!seconds.has(chunk.id)) seconds.set(chunk.id, chunkMeta(chunk).seconds);
  return seconds.get(chunk.id);
}

const pickOne = (run, list) => list[Math.floor(run.random() * list.length)];

// `world`: the world of the stage (run.worldShift moves it, sim/run.mjs).
function candidates(role, stage, last, world = worldOfStage(stage)) {
  return CHUNKS.filter(
    (chunk) =>
      chunk.role === role &&
      chunk.id !== last &&
      chunk.minStage <= stage &&
      chunk.difficulty <= ceiling(role, stage) &&
      (chunk.world === "any" || chunk.world === world),
  );
}

// The chunk for the next slot: the difficulty rises with the share of the stage already laid.
function choose(run, role, stage, progress, room) {
  const world = worldOfStage(stage + (run.worldShift ?? 0));
  const pool = candidates(role, stage, run.lastChunk, world).filter(
    (chunk) => chunkSeconds(chunk) <= room,
  );
  if (!pool.length) return null;
  if (role === "peak") {
    const signature = pool.filter((chunk) => chunk.tags.includes("signature"));
    if (signature.length && run.random() < SEQUENCE.signature)
      return pickOne(run, signature);
  }
  const top = Math.max(...pool.map((chunk) => chunk.difficulty));
  // Build-ups start at difficulty 2 (the warm-up is the easy part of a stage).
  const low = Math.min(top, role === "build" ? 2 : 1);
  const wanted = low + (top - low) * progress;
  const fitting = pool.filter(
    (chunk) => Math.abs(chunk.difficulty - wanted) <= 1,
  );
  const choices = fitting.length ? fitting : pool;
  // Half of the choices come from the world's own chunks when one fits (its blocks, spec 4.1).
  const own = choices.filter((chunk) => chunk.world !== "any");
  if (own.length && run.random() < SEQUENCE.world) return pickOne(run, own);
  return pickOne(run, choices);
}

// The high point carries the stage's cassette over its first push gap (extras.mjs).
function withCassette(pieces, chunk) {
  if (chunk.role !== "peak") return pieces;
  const first = pieces.findIndex((piece) => piece.kind === "push" || piece.push);
  return pieces.map((piece, index) => (index === first ? { ...piece, cassette: true } : piece));
}

const queued = (chunk, pieces) =>
  pieces.map((piece) => ({
    ...(typeof piece === "string" ? { kind: piece } : piece),
    chunk: chunk.id,
  }));

// The gate piece lays its platform through `boundary` (blocks.mjs).
function queueGate(run, boundary) {
  run.upcoming.push({ kind: "gate", chunk: "gate", boundary });
  run.lastChunk = "gate";
  run.cycle = 0;
  run.peaked = false;
  run.gateAt = boundary;
}

// Seconds the shortest high point of a stage takes (a build-up leaves at least this much room).
function peakReserve(stage, world) {
  const shortest = Math.min(
    ...candidates("peak", stage, null, world).map((chunk) => chunkSeconds(chunk)),
  );
  return shortest * (isRemix(stage) ? SEQUENCE.remixLength : 1);
}

// Role of the next chunk in the stage (spec 4.2: build-up, build-up, high point, rest) and the
// room it may take: a build-up before the high point leaves room for the shortest high point.
function roleFor(run, end, room, stage) {
  if (end < COURSE.warmupMeters) return { role: "warm", room };
  if (run.peaked)
    return { role: AFTER_PEAK[run.cycle++ % AFTER_PEAK.length], room };
  const left = room - peakReserve(stage, worldOfStage(stage + (run.worldShift ?? 0)));
  // The first stage (longest in seconds) has room for two build-ups, the faster ones for one.
  const builds = end < TEMPO.stageLength ? SEQUENCE.builds : 1;
  if (run.cycle < builds && left > 0) return { role: "build", room: left };
  return { role: "peak", room };
}

// Appends the next chunk (or filler and the gate) to run.upcoming.
export function refill(run, place) {
  const { cruise } = place;
  // Chosen during the lookahead of the gate piece: the stage after the gate starts.
  const end = Math.max(place.end, run.gateAt ?? 0);
  const stage = stageAt(end);
  const boundary = (stage + 1) * TEMPO.stageLength;
  const room =
    (boundary - end) / cruise - SEQUENCE.gateRoom - SEQUENCE.lookahead;
  if (room <= 0) return queueGate(run, boundary);
  // The warm-up ends at 170 m: whole warm-up chunks while one still fits, then single decks.
  if (end < COURSE.warmupMeters && end > COURSE.warmupMeters - SEQUENCE.warmChunk) {
    run.upcoming.push({ kind: "deck", chunk: "warm-filler" });
    return;
  }
  const slot = roleFor(run, end, room, stage);
  const progress = Math.min(
    1,
    (end - stage * TEMPO.stageLength) / TEMPO.stageLength,
  );
  const chunk =
    choose(run, slot.role, stage, progress, slot.room) ??
    (slot.role === "build" ? choose(run, "peak", stage, progress, room) : null);
  if (!chunk) {
    // Nothing fits before the gate: push gaps as filler while there is room (every chunk and
    // filler ends on a long platform, the take-off a push gap needs), then the gate.
    if (room < SEQUENCE.filler) return queueGate(run, boundary);
    run.upcoming.push({ kind: "push", chunk: "filler" });
    return;
  }
  if (slot.role === "build") run.cycle += 1;
  if (chunk.role === "peak") run.peaked = true;
  run.lastChunk = chunk.id;
  const pieces = withCassette(queued(chunk, chunk.pieces), chunk);
  const world = worldOfStage(stage + (run.worldShift ?? 0));
  const remixed =
    isRemix(stage) && chunk.role !== "warm" && chunk.role !== "rest";
  run.upcoming.push(...(remixed ? remixPieces(pieces, world) : pieces));
}
