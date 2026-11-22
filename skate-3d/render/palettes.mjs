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

// Neon District (rain night), spec 6.2. Phase 5 part 2. Decks are steel roof plates, the edge line
// cyan, rails pink; brake marks a deeper blue than the cyan edge, push marks orange.
export const NEON = Object.freeze({
  sky: Object.freeze(["#0a0f24", "#151a3f", "#2a1f55", "#5a2a6e", "#b8457a"]),
  silhouettes: Object.freeze(["#11183a", "#1a2450", "#263566"]),
  play: Object.freeze({ top: "#9fb4cc", front: "#5b6f8c", shadow: "#2f3b55" }),
  edge: "#58e8ee",
  rail: "#ff4d7a",
  moon: "#d8e4ff",
  windows: Object.freeze(["#ffc767", "#58e8ee", "#ff749d"]),
  neon: Object.freeze(["#58e8ee", "#ff4d7a", "#ffc767", "#b48cff"]),
  street: Object.freeze(["#1a1f45", "#12163a", "#0b0e26"]),
  rain: "#8fa2d8",
  foreground: "#05081a",
  spring: "#ff4d7a",
  springGlow: "#ffc1d4",
  precisionMark: "#ffc767",
  pushMark: "#ff8a3d",
  brakeMark: "#4d7cff",
  tiles: Object.freeze({
    stone: Object.freeze(["#9fb4cc", "#5b6f8c", "#2f3b55"]),
    planks: Object.freeze(["#9fb4cc", "#6b7f9c", "#2f3b55"]),
    support: Object.freeze(["#2f3b55", "#1d2540", "#121a30"]),
    metal: Object.freeze(["#9fb4cc", "#3a4866", "#1d2540"]),
    solid: Object.freeze(["#ffffff", "#ffffff", "#ffffff"]),
  }),
});

// Pharaoh Dunes (evening), spec 6.2. Sun-bright sandstone decks with a turquoise edge line, gold
// rails. The push arrows get a dark outline (orange on sand alone would not read), brake marks a
// deep blue so they never look like the turquoise edge.
export const DUNES = Object.freeze({
  sky: Object.freeze(["#2b1b4a", "#6a2f6b", "#c4506a", "#f08a4b", "#ffc66b"]),
  silhouettes: Object.freeze(["#4a2a5e", "#5e3260", "#6d3a55"]),
  play: Object.freeze({ top: "#ffe2a6", front: "#e2a45c", shadow: "#a8683f" }),
  edge: "#2fc4b2",
  rail: "#ffd76a",
  sun: "#ffe08a",
  sand: Object.freeze(["#c26a4e", "#9e4f4f", "#7a3d52"]),
  plume: "#ffc08a",
  foreground: "#2a1530",
  spring: "#2fc4b2",
  springGlow: "#c8fff4",
  precisionMark: "#ffffff",
  pushMark: "#ff5a1f",
  pushOutline: "#2a1530",
  brakeMark: "#3557e8",
  tiles: Object.freeze({
    stone: Object.freeze(["#ffe2a6", "#e2a45c", "#a8683f"]),
    planks: Object.freeze(["#ffe2a6", "#d9975a", "#a8683f"]),
    support: Object.freeze(["#b8744a", "#8f5638", "#5e3a2c"]),
    metal: Object.freeze(["#ffe2a6", "#a8683f", "#5e3a2c"]),
    solid: Object.freeze(["#ffffff", "#ffffff", "#ffffff"]),
  }),
});
