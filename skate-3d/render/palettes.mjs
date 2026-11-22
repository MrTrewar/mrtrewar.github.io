// World palettes from spec section 6.2. Tile tones are [light, body, dark].
export const JUNGLE = Object.freeze({
  sky: Object.freeze(["#0f3b3a", "#1f5c56", "#2f7a6b", "#8fc7a0", "#d9e6a1"]),
  silhouettes: Object.freeze(["#143f3c", "#1c5148", "#2c5a4e"]),
  play: Object.freeze({ top: "#f0dc9a", front: "#c9a868", shadow: "#7d6a45" }),
  edge: "#b6e36a",
  rail: "#ffd76a",
  mushroom: "#7a5cd6",
  mushroomGlow: "#b9a2ff",
  sun: "#d9e6a1",
  water: Object.freeze(["#8fc7a0", "#2f7a6b", "#1f5c56"]),
  mist: "#8fc7a0",
  firefly: "#d9e6a1",
  foreground: "#0a2321",
  precisionMark: "#ffcf6b",
  // Since gate C: arrows at the take-off of a push gap, edge and bars of brake stones.
  pushMark: "#ff5a36",
  brakeMark: "#59c8ff",
  tiles: Object.freeze({
    stone: Object.freeze(["#f0dc9a", "#c9a868", "#7d6a45"]),
    planks: Object.freeze(["#f0dc9a", "#c9a868", "#7d6a45"]),
    support: Object.freeze(["#6d5d3e", "#4f4330", "#33291c"]),
    metal: Object.freeze(["#c9a868", "#6d5d3e", "#33291c"]),
    solid: Object.freeze(["#ffffff", "#ffffff", "#ffffff"]),
  }),
});
