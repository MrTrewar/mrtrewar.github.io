// The pieces, compiled once (phase 6 round 2, user 2026-11-28: "mehr auswahl"): three per world
// (group = world: Dschungel, Neon District, Pharaoh Dunes) and two for the angel section. Which
// piece of a group plays is decided by audio/song-rotation.mjs.
import { ANGEL_LADDER } from "./angel-ladder.mjs";
import { ANGEL } from "./angel.mjs";
import { compileSong } from "./compile.mjs";
import { DUNES_BARQUE } from "./dunes-barque.mjs";
import { DUNES_SCARAB } from "./dunes-scarab.mjs";
import { DUNES } from "./dunes.mjs";
import { JUNGLE_FALLS } from "./jungle-falls.mjs";
import { JUNGLE_LIANA } from "./jungle-liana.mjs";
import { JUNGLE } from "./jungle.mjs";
import { NEON_RAIN } from "./neon-rain.mjs";
import { NEON_SIGNS } from "./neon-signs.mjs";
import { NEON } from "./neon.mjs";

const ALL = Object.freeze([
  JUNGLE,
  JUNGLE_LIANA,
  JUNGLE_FALLS,
  NEON,
  NEON_SIGNS,
  NEON_RAIN,
  DUNES,
  DUNES_BARQUE,
  DUNES_SCARAB,
  ANGEL,
  ANGEL_LADDER,
]);

export const SONG_DATA = Object.freeze(Object.fromEntries(ALL.map((song) => [song.id, song])));

export const SONGS = Object.freeze(
  Object.fromEntries(Object.entries(SONG_DATA).map(([id, song]) => [id, compileSong(song)])),
);

export const WORLD_GROUPS = Object.freeze(["jungle", "neon", "dunes"]);
export const ANGEL_GROUP = "angel";

// { group: [song ids in the order they rotate] }
export const SONG_GROUPS = Object.freeze(
  Object.fromEntries(
    [...WORLD_GROUPS, ANGEL_GROUP].map((group) => [
      group,
      Object.freeze(ALL.filter((song) => song.group === group).map((song) => song.id)),
    ]),
  ),
);

export const groupOfWorld = (index) => WORLD_GROUPS[index] ?? WORLD_GROUPS[0];
