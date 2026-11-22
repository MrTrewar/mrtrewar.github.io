// Texts of the in-game display (spec 10), the key cues over the rider, the touch buttons, the
// layout hint and the key names of the binding table. Placeholders: {name}.
export const HUD = {
  label: "Spielstand",
  score: "SCORE",
  stage: "ETAPPE {stage}",
  stageProgress: "Etappe {stage}: {metres} von {length} Metern bis zum Tor",
  stageLabel: "Etappenfortschritt",
  ghost: "GHOST",
  flowLabel: "Flow-Leiste",
  flow: "{stage} {value}",
  special: "SPECIAL {seconds} S",
  multiplier: "×{value}",
  pending: "+{value}",
  world: "WELT {number} · {name}",
};

export const CUES = {
  push: "PUSH",
  brake: "BREMSEN",
  jump: "ABSPRINGEN",
  label: "Jetzt {key}: {what}",
};

export const TOUCH = {
  label: "Touch-Steuerung",
  left: "Nach links und bremsen, auch in der Luft",
  right: "Nach rechts und pushen, auch in der Luft",
  grab: "GRAB",
  grabLabel: "Grab halten",
  flip: "FLIP",
  flipLabel: "Flip halten",
  jump: "SPRUNG",
  jumpLabel: "Springen, in der Luft halten für Spin",
};

export const LAYOUT = {
  landscapeHint: "Quer spielt es sich besser: Handy drehen.",
  landscapeClose: "Hinweis schließen",
};

// Names of key codes as shown on key caps (input/bindings.mjs). Letters fall back to the code.
export const KEYS = {
  Space: "LEERTASTE",
  Enter: "ENTER",
  Escape: "ESC",
  ArrowLeft: "←",
  ArrowRight: "→",
  ArrowUp: "↑",
  ArrowDown: "↓",
  ShiftLeft: "SHIFT",
  ShiftRight: "SHIFT",
  ControlLeft: "STRG",
  ControlRight: "STRG",
  unknown: "?",
};
