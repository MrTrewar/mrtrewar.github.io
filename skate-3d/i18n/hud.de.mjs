// Texts of the in-game display (spec 10), the key cues over the rider, the touch buttons, the
// layout hint and the key names of the binding table. Placeholders: {name}.
export const HUD = {
  label: "Spielstand",
  score: "PUNKTE",
  stage: "ETAPPE {stage}",
  stageProgress: "Etappe {stage}: {metres} von {length} Metern bis zum Tor",
  stageLabel: "Etappenfortschritt",
  ghost: "SCHATTEN",
  assist: "ASSIST",
  flowLabel: "Flow-Leiste",
  flow: "{stage} {value}",
  special: "SPECIAL {seconds} S",
  multiplier: "×{value}",
  pending: "+{value}",
  // Line under the score when the gate leads into the stage of a new world (spec 4.3).
  world: "ETAPPE {number} · {name}",
  worldRemix: "ETAPPE {number} · {name} · REMIX",
};

// Ids from ui/cue.mjs and meta/tutorial.mjs; {push}/{brake} are the current keys.
export const CUES = {
  push: "PUSHEN",
  brake: "BREMSEN",
  jump: "ABSPRINGEN",
  hop: "SPRINGEN",
  "hop-push": "SPRINGEN · {push} HALTEN",
  "hop-brake": "SPRINGEN · {brake} HALTEN",
  flip: "FLIP HALTEN",
  release: "LOSLASSEN",
  label: "Jetzt {key}: {what}",
};

// Touch shows the button name as the key cap (SPRUNG, FLIP, GRAB), so the words must not repeat
// it ("FLIP FLIP HALTEN", "SPRUNG SPRINGEN"); cues missing here use CUES.
export const CUES_TOUCH = {
  hop: "JETZT",
  "hop-push": "JETZT · {push} HALTEN",
  "hop-brake": "JETZT · {brake} HALTEN",
  jump: "RAIL-ENDE",
  flip: "HALTEN",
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
  ShiftLeft: "UMSCHALT",
  ShiftRight: "UMSCHALT",
  Backspace: "RÜCKTASTE",
  CapsLock: "FESTSTELL",
  AltLeft: "ALT",
  AltRight: "ALT GR",
  ControlLeft: "STRG",
  ControlRight: "STRG",
  unknown: "?",
};
