// Texts of sharing a run (spec 12): the text line, the 1200×630 image card and what the card says
// after the TEILEN button. Placeholders: {name}. Skate terms stay English.
export const SHARE = {
  title: "Jungle Ride",
  modes: { daily: "Tagesline {day}", endless: "Endlos {day}" },
  line: "JUNGLE RIDE · {mode} · {distance} m · Etappe {stage} · beste Combo {combo}",
  combo: "{points} ×{links}",
  comboNone: "keine",
  // Image card: eyebrow, big distance, three facts, address at the bottom.
  card: {
    brand: "JUNGLE RIDE",
    distance: "{distance} M",
    stage: "ETAPPE {stage}",
    combo: "BESTE COMBO {combo}",
    score: "PUNKTE {score}",
    address: "wiegero.com/skate-3d",
  },
  fileName: "jungle-ride-{day}.png",
  // What happened after the TEILEN button, one per way of the chain (meta/share.mjs).
  routes: {
    file: "Bildkarte geteilt.",
    text: "Text geteilt.",
    clipboard: "Text und Link in die Zwischenablage kopiert.",
    cancelled: "Teilen abgebrochen.",
    failed: "Teilen geht in diesem Browser nicht.",
  },
};
