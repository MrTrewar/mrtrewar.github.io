// Key figures and goals from section 11 of docs/superpowers/specs/2026-11-14-skate-3d-relaunch-design.md.
// `metric` names the value a measurement module reports; `today` is the value written in the spec.

export const TARGETS = Object.freeze([
  Object.freeze({
    metric: "survivalSigma80",
    label: "Überleben, Bot mit σ 80 ms (Median)",
    unit: "s",
    today: "87 s",
    goal: { min: 120 },
  }),
  Object.freeze({
    metric: "survivalSigma120",
    label: "Überleben, Bot mit σ 120 ms (Median)",
    unit: "s",
    today: "25 s",
    goal: { min: 60 },
  }),
  Object.freeze({
    metric: "survivalSigma160",
    label: "Überleben, Bot mit σ 160 ms (Median)",
    unit: "s",
    today: "9 s",
    goal: { min: 30 },
  }),
  Object.freeze({
    metric: "firstStageSigma120",
    label: "Erste Etappe geschafft, Bot mit σ 120 ms",
    unit: "%",
    today: "entfällt",
    goal: { min: 0.55 },
    from: "ride-v5",
  }),
  Object.freeze({
    metric: "minJumpWindowMs",
    label: "Kleinstes Sprungfenster ohne Tempo-Eingabe",
    unit: "ms",
    today: "350 ms",
    goal: { min: 300 },
  }),
  Object.freeze({
    metric: "previewNearTopP10",
    label: "Nahkante im Bild vor dem letzten Absprung, Höchsttempo (p10)",
    unit: "s",
    today: "0,45 bis 0,77 s",
    goal: { min: 0.8 },
  }),
  Object.freeze({
    metric: "unprovokedTrickAbortShare",
    label: "Vom Spieler unverschuldete Trick-Abbrüche",
    unit: "%",
    today: "29 % (PRO auf obere Rail)",
    goal: { max: 0 },
  }),
  Object.freeze({
    metric: "airtimeShare",
    label: "Anteil Flugzeit",
    unit: "%",
    today: "62 %",
    goal: { min: 0.4, max: 0.5 },
    phase: 5,
  }),
  Object.freeze({
    metric: "longestGrindS",
    label: "Längster Grind (Median je Lauf)",
    unit: "s",
    today: "1,4 s",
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
  if (min !== undefined && max !== undefined)
    return `${formatMetric(target, min)} bis ${formatMetric(target, max)}`;
  if (min !== undefined) return `mindestens ${formatMetric(target, min)}`;
  return `höchstens ${formatMetric(target, max)}`;
}
