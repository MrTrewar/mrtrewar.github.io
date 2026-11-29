// Key figures and goals from section 11 of docs/superpowers/specs/2026-11-14-skate-3d-relaunch-design.md.
// `metric` names the value a measurement module reports; `today` is the value written in the spec.

// Since gate C (2026-11-22): `today` is the phase-3 value of gate C (labor-phase-3.md).
export const TARGETS = Object.freeze([
  Object.freeze({
    metric: "survivalSigma80",
    label: "Überleben, Bot mit σ 80 ms (Median)",
    unit: "s",
    today: "300 s",
    goal: { min: 60, max: 150 },
  }),
  Object.freeze({
    metric: "survivalSigma120",
    label: "Überleben, Bot mit σ 120 ms (Median)",
    unit: "s",
    today: "130 s",
    goal: { min: 30, max: 80 },
  }),
  Object.freeze({
    metric: "survivalSigma160",
    label: "Überleben, Bot mit σ 160 ms (Median)",
    unit: "s",
    today: "38 s",
    goal: { min: 10, max: 40 },
  }),
  Object.freeze({
    metric: "firstStageSigma120",
    label: "Erste Etappe geschafft, Bot mit σ 120 ms",
    unit: "%",
    today: "83 %",
    goal: { min: 0.4, max: 0.7 },
  }),
  Object.freeze({
    metric: "survivalJumpOnly",
    label: "Überleben, Bot der nur springt (Median)",
    unit: "s",
    today: "300 s (kam überall durch)",
    goal: { max: 20 },
  }),
  Object.freeze({
    metric: "needsInputShare",
    label: "Anteil der Sprünge, die Push oder Bremse brauchen",
    unit: "%",
    today: "0 %",
    goal: { min: 0.4, max: 0.6 },
  }),
  Object.freeze({
    metric: "minJumpWindowMs",
    label: "Kleinstes Sprungfenster mit der richtigen Eingabe, jede Flow-Stufe",
    unit: "ms",
    today: "317 ms (ohne Eingabe)",
    goal: { min: 300 },
  }),
  Object.freeze({
    metric: "tempoWithoutTricks",
    label: "Tempo ohne Tricks im Verhältnis zum Trick-Bot (σ 80 ms)",
    unit: "%",
    today: "100 % (Tricks gaben kein Tempo)",
    // Phase 5 part 2 (2026-11-22): 95 → 85 %. Gate C decided "Tricks bringen Tempo"; phase 5 part 1
    // reached 94 % (tricks almost without effect), gate C itself 81 %.
    goal: { max: 0.85 },
  }),
  Object.freeze({
    metric: "specialPerStageSigma120",
    label: "SPECIAL je Etappe, Trick-Bots mit σ 120 ms (Median)",
    unit: "je Etappe",
    today: "– (Teil 1: 0)",
    goal: { min: 1 },
  }),
  Object.freeze({
    metric: "previewNearTopP10",
    label: "Nahkante im Bild vor dem Absprung bei Fire, freie Sprünge und Bremssteine (p10)",
    unit: "s",
    today: "0,87 s",
    goal: { min: 0.8 },
  }),
  Object.freeze({
    metric: "previewPushCueMin",
    label: "Push-Pfeile im Bild vor der Absprungkante bei Fire (kleinster Wert)",
    unit: "s",
    today: "entfällt",
    goal: { min: 0.8 },
  }),
  Object.freeze({
    metric: "unprovokedTrickAbortShare",
    label: "Vom Spieler unverschuldete Trick-Abbrüche",
    unit: "%",
    today: "0 %",
    goal: { max: 0 },
  }),
  // Since gate C, second showing (2026-11-22): the rider moves in the frame (measure-movement.mjs).
  Object.freeze({
    metric: "reactionPixelMs",
    label: "Reaktion: Tastendruck bis die Figur 1 Spiel-Pixel pro Bild wandert (A/D am Boden, langsamster Fall)",
    unit: "ms",
    today: "entfällt (Figur stand fest im Bild)",
    goal: { max: 200 },
  }),
  Object.freeze({
    metric: "pathAfterSecondStart",
    label: "Weg im Bild nach 1 s D bei 13 m/s, Anteil der Bildbreite (nur dokumentiert)",
    unit: "%",
    today: "0 %",
    goal: {},
    documented: true,
  }),
  Object.freeze({
    metric: "previewLossFireP90",
    label: "Vorschau-Verlust durch den Versatz bei Fire im Lauf, Bot σ 80 ms (p90, nur dokumentiert)",
    unit: "s",
    today: "entfällt",
    goal: {},
    documented: true,
  }),
  Object.freeze({
    metric: "airtimeShare",
    label: "Anteil Flugzeit (nur dokumentiert)",
    unit: "%",
    today: "54,8 %",
    goal: { min: 0.4, max: 0.5 },
    phase: 5,
  }),
  Object.freeze({
    metric: "longestGrindS",
    label: "Längster Grind, Median je Lauf (nur dokumentiert)",
    unit: "s",
    today: "2,28 s",
    goal: { min: 2, max: 4 },
    phase: 5,
  }),
]);

export function evaluateTarget(target, value) {
  if (!Number.isFinite(value)) return "nicht gemessen";
  const { min = -Infinity, max = Infinity } = target.goal;
  return value >= min && value <= max ? "erreicht" : "verfehlt";
}

const DIGITS = Object.freeze({ "%": 1, s: 2, ms: 0 });
const german = (value, digits) =>
  value.toLocaleString("de-DE", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: false,
  });

export function formatMetric(target, value) {
  if (!Number.isFinite(value)) return "–";
  const scaled = target.unit === "%" ? value * 100 : value;
  return `${german(scaled, DIGITS[target.unit] ?? 1)} ${target.unit}`;
}

export function formatGoal(target) {
  const { min, max } = target.goal;
  if (min === undefined && max === undefined) return "–";
  if (min !== undefined && max !== undefined)
    return `${formatMetric(target, min)} bis ${formatMetric(target, max)}`;
  if (min !== undefined) return `mindestens ${formatMetric(target, min)}`;
  return `höchstens ${formatMetric(target, max)}`;
}
