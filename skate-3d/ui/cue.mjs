// Which action the rider needs right now (spec 10: a key symbol over the figure at the moment the
// action is needed). Replaces the coach line at the bottom: a push gap or brake stones ahead ask for
// push or brake from 1.3 s before the take-off edge, the end of a rail asks for the jump. The
// markings on the surfaces stay. Pure: works on a Run (or the same shape) without the DOM.
import { STRINGS } from "../i18n/strings.de.mjs";
import { t } from "./i18n.mjs";

export const CUE_LEAD_SECONDS = 1.3;

// Words next to the key cap. On touch the cap is the button's name (SPRUNG, FLIP), so the words
// skip it (CUES_TOUCH in i18n/hud.de.mjs; before: "FLIP FLIP HALTEN").
export const cueWords = (cue, touch) =>
  t(touch && STRINGS.cuesTouch[cue] ? `cuesTouch.${cue}` : `cues.${cue}`);

// Tempo without push or brake: the lead must not shrink while the rider brakes, or the cue
// switches off, he lets go, speeds up and it comes back (it flickered).
export const cueTempo = (run) => run.speed / (run.push || 1);

const farEdge = (surface) => surface.at + surface.length / 2;
const nearEdge = (surface) => surface.at - surface.length / 2;

function nextTarget(run, support) {
  const end = farEdge(support);
  return run.entities
    .filter((entity) => !entity.optional && nearEdge(entity) >= end - 0.01)
    .sort((a, b) => a.at - b.at)[0];
}

export function actionCue(run) {
  if (run.grind?.ending) return "jump";
  const support = run.entities.find((entity) => entity.id === run.support);
  if (!support) return null;
  const lead = Math.max(1, cueTempo(run)) * CUE_LEAD_SECONDS;
  if (farEdge(support) - run.distance >= lead) return null;
  // Off the stones only after the brake target: its gap is sized for braking.
  if (support.motif === "brake") return "brake";
  const next = nextTarget(run, support);
  if (next?.demand === "push") return "push";
  if (next?.demand === "brake" || next?.motif === "stone") return "brake";
  return null;
}
