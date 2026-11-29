// Texts painted into the worlds (phase 5 part 2): the neon signs of Neon District. Drawn with the
// pixel font of render/pixel-font.mjs (capitals, digits, Ä Ö Ü, space, dash, dot); a vertical
// sign stacks its letters. Keep them short: a sign is at most 8 letters wide.
export const WORLD_TEXTS = Object.freeze({
  neonSigns: Object.freeze([
    "NUDELN",
    "KINO",
    "HOTEL",
    "SPÄTI",
    "24 H",
    "ARCADE",
    "KARAOKE",
    "OFFEN",
    "BAR",
    "METRO",
  ]),
  // Vertical signs (letters stacked).
  neonTowers: Object.freeze(["HOTEL", "RAMEN", "TANZ"]),
});
