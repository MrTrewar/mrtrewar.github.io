// Result card (spec 10): score and gap to the record, best combo with its tricks, the fall as one
// sentence with a tip in the current keys, mission progress (the three board challenges until
// phase 7 brings missions), and the local leaderboard entry. Skate and angel: ui/angel-card.mjs.
import { $, isMobile } from "../app/dom.mjs";
import { readLocalRecords, scope, session } from "../app/session.mjs";
import { STRINGS } from "../i18n/strings.de.mjs";
import { actionEntry } from "../input/actions.mjs";
import { actionKeyLabel } from "../input/bindings.mjs";
import { writeTotalRecord } from "../meta/records.mjs";
import { CHALLENGES } from "../progress.mjs";
import { bestCombo } from "./best-combo.mjs";
import { t } from "./i18n.mjs";
import { renderRecords } from "./menus.mjs";

const BOARD_SIZE = 5;

// A score earns the name field when it would enter the local top 5.
export function qualifiesForBoard(score) {
  if (score <= 0) return false;
  const records = readLocalRecords();
  return records.length < BOARD_SIZE || score > records.at(-1).score;
}

function gapText(score, best) {
  if (best <= 0) return t("result.bestFirst");
  if (score === best) return t("result.bestEqual");
  if (score > best) return t("result.bestAbove", { gap: score - best });
  return t("result.bestBelow", { gap: best - score, best });
}

const keyFor = (action) =>
  isMobile ? actionEntry(action).symbol : actionKeyLabel(action);

// The fall as one sentence with a tip; unknown causes keep the simulation's text.
function deathText(reason) {
  const cause = Object.keys(STRINGS.death).find(
    (key) => STRINGS.death[key] === reason,
  );
  if (!cause) return reason;
  return t(`deathTips.${cause}`, {
    push: keyFor("push"),
    brake: keyFor("brake"),
  });
}

function renderCombo() {
  const best = bestCombo();
  $("final-combo").textContent = best
    ? t("result.comboValue", { points: best.points, links: best.links })
    : t("result.comboNone");
  $("final-line").textContent = best
    ? best.labels.join(t("result.comboJoin"))
    : "";
}

function missionRow(challenge, stats) {
  const count = Math.min(challenge.target, stats[challenge.stat] || 0);
  const done = session.progress.unlocked.includes(challenge.id);
  const row = document.createElement("li");
  row.classList.toggle("done", done);
  row.style.setProperty("--share", String(count / challenge.target));
  const name = document.createElement("span");
  name.textContent = challenge.label;
  const value = document.createElement("b");
  value.textContent = done
    ? t("result.missionDone")
    : t("result.missionValue", { count, target: challenge.target });
  row.append(name, value);
  return row;
}

export function renderResult({ result, run, best }) {
  $("final-score").textContent = result.score;
  $("final-gap").textContent = gapText(result.score, best);
  $("end-title").textContent =
    result.score > best ? t("result.titleBest") : t("result.titleNice");
  $("end-reason").textContent = deathText(run.deathReason);
  $("end-eyebrow").textContent = t(
    isMobile ? "result.restartTouch" : "result.restartKeys",
  );
  renderCombo();
  $("final-missions").replaceChildren(
    ...CHALLENGES.map((challenge) => missionRow(challenge, run.stats)),
  );
}

export function renderRunReport({ unlockedNew, ghostSaved, progressSaved }) {
  $("unlock-report").textContent =
    (unlockedNew ? t("result.unlocked") : "") +
    (ghostSaved ? t("result.ghostSaved") : "") +
    (!progressSaved ? t("result.progressNotSaved") : "");
}

export function openEntry() {
  if (session.state !== "over" || session.saved) return;
  $("entry").hidden = false;
  $("open-entry").hidden = true;
  $("name").focus();
}

export function submitEntry(event) {
  event.preventDefault();
  if (session.state !== "over" || session.saved || !session.finalResult) return;
  const name = $("name").value.trim();
  if (!name) {
    $("name").setCustomValidity(t("result.nameMissing"));
    $("name").reportValidity();
    return;
  }
  try {
    const records = writeTotalRecord(
      localStorage,
      name,
      session.finalResult,
      scope(),
    );
    session.saved = true;
    $("entry").hidden = true;
    const qualifies = records.some(
      (entry) =>
        entry.name === name.slice(0, 16) &&
        entry.score === session.finalResult.score,
    );
    $("save-status").textContent = qualifies
      ? t("result.saved")
      : t("result.notQualified");
    renderRecords();
    $("retry").focus({ preventScroll: true });
  } catch {
    $("save-status").textContent = t("result.saveFailed");
  }
}
