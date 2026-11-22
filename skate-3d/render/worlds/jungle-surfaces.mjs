// Play layer of the jungle (diorama rule): bright stone or plank decks with a moss edge line,
// dark supports down to the river, glowing rails (render/worlds/play-surfaces.mjs draws them).
import { JUNGLE } from "../palettes.mjs";
import { blockParts } from "./jungle-blocks.mjs";
import { CAP, RIVER_Y } from "./jungle-parts.mjs";
import { PlaySurfaces } from "./play-surfaces.mjs";

export const JUNGLE_STYLE = Object.freeze({
  tiles: JUNGLE.tiles,
  colors: {
    edge: JUNGLE.edge,
    rail: JUNGLE.rail,
    precision: JUNGLE.precisionMark,
    push: JUNGLE.pushMark,
    brake: JUNGLE.brakeMark,
    // Mushroom spots and cap edge pulse between the glow tone and almost white.
    glowDim: JUNGLE.mushroomGlow,
    glowBright: "#f6f0ff",
  },
  ground: RIVER_Y,
  cap: CAP,
  deckPool: (motif) => (motif === "log" || motif === "rest" ? "planks" : "stone"),
  blockParts,
});

export class JungleSurfaces extends PlaySurfaces {
  constructor(parent) {
    super(parent, JUNGLE_STYLE);
  }
}
