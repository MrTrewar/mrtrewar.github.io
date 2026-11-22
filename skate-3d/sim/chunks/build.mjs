// Lays the next piece of the queue `run.upcoming` behind the route (spec 4.2). The queue holds
// pieces { kind, beats?, chunk? }; `refill(run, place)` appends the next chunk when it runs dry
// (sim/chunks/sequencer.mjs), so a piece always knows the kind that follows it (a push gap needs a
// long take-off). New surfaces carry the chunk id; beats, posts and the cassette are added here.
import { PUSH } from "../constants.mjs";
import { BLOCK_PIECES } from "./blocks.mjs";
import { addBeats, addCassette, addCassetteArc, addPost } from "./extras.mjs";
import { addBrakeRun, addClassic, asksPush, placeOf } from "./pieces.mjs";

function nextPieces(run, place, refill) {
  if (!run.upcoming.length && refill) refill(run, place);
  return run.upcoming;
}

function lay(run, place, piece, following) {
  const cue = asksPush(following) ? "push" : undefined;
  if (piece.kind === "brake" || piece.kind === "brake2")
    return addBrakeRun(run, place, piece.kind === "brake2" ? 2 : 1, cue);
  const block = BLOCK_PIECES[piece.kind];
  if (!block) return addClassic(run, place, piece, following);
  const last = block(run, place, piece);
  // A block piece ends on a long surface; it carries the push marking like a deck would.
  if (cue && !last.bounce) last.cue = cue;
  return last;
}

export function addPiece(run, refill) {
  const place = placeOf(run);
  const piece = nextPieces(run, place, refill).shift();
  const following = nextPieces(run, place, refill)[0];
  const serial = run.serial;
  const last = lay(run, place, piece, following);
  const added = run.entities.filter((entity) => entity.id > serial);
  for (const entity of added) {
    if (piece.chunk) entity.chunk = piece.chunk;
    if (entity.optional) addCassette(run, entity);
  }
  const target = added.find((entity) => !entity.optional);
  if (piece.beats && target)
    addBeats(run, place.previous, target, place.cruise * (asksPush(piece) ? PUSH.max : 1));
  if (piece.cassette && target)
    addCassetteArc(run, place.previous, target, place.cruise * PUSH.max);
  addPost(run, place.previous, piece.kind);
  run.lastRoute = last;
  return last;
}
