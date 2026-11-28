// The four pieces, compiled once: one per world (index = world: Dschungel, Neon District, Pharaoh
// Dunes) and one for the angel section.
import { ANGEL } from "./angel.mjs";
import { compileSong } from "./compile.mjs";
import { DUNES } from "./dunes.mjs";
import { JUNGLE } from "./jungle.mjs";
import { NEON } from "./neon.mjs";

export const SONG_DATA = Object.freeze({ jungle: JUNGLE, neon: NEON, dunes: DUNES, angel: ANGEL });

export const SONGS = Object.freeze(
  Object.fromEntries(Object.entries(SONG_DATA).map(([id, song]) => [id, compileSong(song)])),
);

export const WORLD_SONGS = Object.freeze(["jungle", "neon", "dunes"]);

export const songOfWorld = (index) => WORLD_SONGS[index] ?? WORLD_SONGS[0];
