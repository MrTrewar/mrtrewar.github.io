// Pieces with the phase 5 blocks (spec 4.1). Each lays its surfaces behind the route and returns
// the last one. Sizes follow the tempo at the position (placeOf in pieces.mjs):
//   kicker   deck, then a joined ramp up (lift: 35 % more flight); the next gap counts the lift
//   slope    raised deck, a joined downhill slope (flow +8 once) and a joined run-out
//   crumble  short plate that falls 0.5 s after the first touch (twice: a crumbling bridge)
//   mushroom spring cap (bounce) and a high ledge that catches every bounce of the flow stages
//   mover    roof of an elevated train: footprint in the simulation, drawn moving (surfaces.mjs)
//   block    long deck with a low obstacle behind the landing zone, room to land beyond it
//   gate     long rest platform through the stage gate at the stage boundary
import { AIR, BLOCKS, PHYSICS, TEMPO } from "../constants.mjs";
import { airtime, clamp } from "../physics.mjs";
import { moverFootprint, nearEdge } from "../surfaces.mjs";
import {
  COURSE,
  WIDTHS,
  freeGap,
  nextHeight,
  pushGapTo,
  spread,
  targetLength,
} from "./pieces.mjs";

export const SHAPES = Object.freeze({
  // Ramp length in seconds of cruise tempo and its rise.
  ramp: 0.4,
  rampRise: 0.7,
  slope: 0.7,
  slopeDrop: 1.4,
  slopeDeck: Object.freeze([0.6, 1.6]),
  // Crumbling plate in seconds of the top tempo (a precision target; at cruise it is crossed from
  // its middle well before it falls).
  crumble: Object.freeze([0.55, 0.06]),
  // Mushroom cap in seconds of the top tempo (a landing window of 0.3 s at Fire).
  cap: 0.4,
  ledgeRise: 1.8,
  // The ledge reaches from the shortest bounce (cruise, A in the air) to the longest (Fire, D),
  // plus the room of a rest platform behind it.
  ledgeMargin: 0.15,
  // Drawn roof length in seconds of the top tempo.
  roof: Object.freeze([0.7, 0.2]),
  // Obstacle: behind the landing zone (top tempo × seconds), height range.
  blockAfter: 1.4,
  blockLength: 0.8,
  blockHeight: Object.freeze([0.6, 0.25]),
  // Room behind the obstacle: one flight at the top tempo plus a run-out.
  blockRunout: 0.6,
  // Gate platform reaches this many seconds of cruise past the stage boundary.
  gateBeyond: 1.2,
});

// Gap to a target of a block piece: a push gap when the piece is flagged { push: true }.
const gapTo = (run, place, piece, length, y) =>
  piece?.push ? pushGapTo(run, place, y) : freeGap(place, length, y);
const demandOf = (piece) => (piece?.push ? "push" : undefined);

const plain = (run, details) =>
  run.addSurface("platform", { width: WIDTHS.plain, ...details });

// Deck of normal length after a free gap, at height `y`.
function addDeck(run, place, y, piece) {
  const length = targetLength("rest", place, 0, () => run.random());
  const near = place.end + gapTo(run, place, piece, length, y);
  return plain(run, {
    y,
    at: near + length / 2,
    length,
    motif: "deck",
    demand: demandOf(piece),
  });
}

function addKicker(run, place, piece) {
  const deck = addDeck(run, place, nextHeight(run, place.groundY), piece);
  const length = place.cruise * SHAPES.ramp;
  return plain(run, {
    y: deck.y,
    endY: deck.y + SHAPES.rampRise,
    at: deck.at + deck.length / 2 + length / 2,
    length,
    lift: BLOCKS.kickerLift,
    motif: "kicker",
    joined: true,
  });
}

function addSlope(run, place, piece) {
  const [low, high] = SHAPES.slopeDeck;
  const y = clamp(place.groundY + 0.4, low, high);
  const deck = addDeck(run, place, y, piece);
  const length = place.cruise * SHAPES.slope;
  const slope = plain(run, {
    y,
    endY: y - SHAPES.slopeDrop,
    at: deck.at + deck.length / 2 + length / 2,
    length,
    motif: "slope",
    joined: true,
  });
  // The run-out is as long as a rest platform: it may be the take-off of a push gap or stones.
  const runout = targetLength("rest", place, 0, () => run.random());
  return plain(run, {
    y: slope.endY,
    at: slope.at + length / 2 + runout / 2,
    length: runout,
    motif: "runout",
    joined: true,
  });
}

function addCrumble(run, place) {
  const y = nextHeight(run, place.groundY);
  const length = place.top * spread(SHAPES.crumble, () => run.random());
  const near = place.end + freeGap(place, length, y);
  return plain(run, {
    y,
    at: near + length / 2,
    length,
    motif: "crumble",
    crumble: true,
  });
}

// Shortest and longest horizontal reach of a bounce from the cap to the ledge.
function bounceReach(place, rise) {
  const flight = airtime(rise, BLOCKS.mushroomLift);
  const slow = place.cruise * (1 - AIR.span) * flight;
  const fast = place.top * (1 + AIR.span) * flight;
  return { slow, fast };
}

function addMushroom(run, place) {
  const y = clamp(nextHeight(run, place.groundY), COURSE.low, COURSE.high);
  const length = place.top * SHAPES.cap;
  const near = place.end + freeGap(place, length, y);
  const cap = plain(run, {
    y,
    at: near + length / 2,
    length,
    width: 2.2,
    motif: "mushroom",
    bounce: true,
    lift: BLOCKS.mushroomLift,
  });
  const ledgeY = y + SHAPES.ledgeRise;
  const { slow, fast } = bounceReach(place, ledgeY - y);
  const margin = SHAPES.ledgeMargin * place.cruise;
  const from = near - PHYSICS.overlap + slow - margin;
  // Behind the latest bounce landing lies a rest platform's room: the take-off of what follows.
  const room = targetLength("rest", place, 0, () => run.random());
  const to = near + length + PHYSICS.overlap + fast + room;
  const start = Math.max(from, cap.at + length / 2 + COURSE.minGap);
  return plain(run, {
    y: ledgeY,
    at: (start + to) / 2,
    length: to - start,
    motif: "ledge",
  });
}

function addMover(run, place, piece) {
  const y = nextHeight(run, place.groundY);
  const drawn = place.top * spread(SHAPES.roof, () => run.random());
  const length = moverFootprint(drawn, BLOCKS.moverShare);
  const near = place.end + gapTo(run, place, piece, length, y);
  return plain(run, {
    y,
    at: near + length / 2,
    length,
    width: 2,
    motif: "mover",
    drift: BLOCKS.moverShare,
    demand: demandOf(piece),
  });
}

function addBlock(run, place, piece) {
  const y = nextHeight(run, place.groundY);
  const flight = airtime(0);
  const before = place.top * SHAPES.blockAfter;
  const after = place.top * (flight + SHAPES.blockRunout);
  const length = before + after;
  const counted = place.top * SHAPES.blockAfter;
  const near = place.end + gapTo(run, place, piece, counted, y);
  const deck = plain(run, {
    y,
    at: near + length / 2,
    length,
    motif: "block",
    demand: demandOf(piece),
  });
  run.addProp("block", {
    at: near + before,
    y,
    length: SHAPES.blockLength,
    height: spread(SHAPES.blockHeight, () => run.random()),
    surface: deck.id,
  });
  return deck;
}

// Gate platform through the stage boundary (spec 4.3: long rest platform through a gate).
function addGate(run, place, piece) {
  const boundary = piece.boundary ?? (place.stage + 1) * TEMPO.stageLength;
  const y = nextHeight(run, place.groundY);
  const length = targetLength("rest", place, 0, () => run.random());
  const near = place.end + freeGap(place, length, y);
  const far = Math.max(
    near + length,
    boundary + place.cruise * SHAPES.gateBeyond,
  );
  const gate = plain(run, {
    y,
    at: (near + far) / 2,
    length: far - near,
    width: 2,
    motif: "gate",
  });
  const at = Math.max(boundary, nearEdge(gate) + place.cruise * 0.5);
  run.addProp("gate", { at, y, stage: Math.round(boundary / TEMPO.stageLength) });
  return gate;
}

export const BLOCK_PIECES = Object.freeze({
  kicker: addKicker,
  slope: addSlope,
  crumble: addCrumble,
  mushroom: addMushroom,
  mover: addMover,
  block: addBlock,
  gate: addGate,
});
