// End-of-run card and the local leaderboard entry form.
import { $, isMobile } from "../app/dom.mjs";
import { readLocalRecords, scope, session } from "../app/session.mjs";
import { writeTotalRecord } from "../meta/records.mjs";
import { t } from "./i18n.mjs";
import { renderRecords } from "./menus.mjs";

const BOARD_SIZE = 5;

// A score earns the name field when it would enter the local top 5.
export function qualifiesForBoard(score) {
  if (score <= 0) return false;
  const records = readLocalRecords();
  return records.length < BOARD_SIZE || score > records.at(-1).score;
}

export function renderResult({ result, run, isBest }) {
  $("final-score").textContent = result.score;
  $("final-distance").textContent = t("result.distanceValue", {
    distance: result.distance,
  });
  $("final-combo").textContent = t("result.comboValue", {
    combo: result.combo,
  });
  $("end-title").textContent = isBest
    ? t("result.titleBest")
    : t("result.titleNice");
  $("end-reason").textContent = run.deathReason;
  // The retry button can sit below the fold at 844×390; the restart hint is on top of the card.
  $("end-eyebrow").textContent = t(
    isMobile ? "result.restartTouch" : "result.restartKeys",
  );
}

export function renderRunReport(
  run,
  { unlockedNew, ghostSaved, progressSaved },
) {
  const report = t("result.report", {
    line: run.bestLine,
    rails: run.stats.rails,
    perfect: run.stats.perfect,
    specials: run.stats.specials,
  });
  $("run-report").textContent =
    report +
    (run.lostCombo ? t("result.reportLost", { lost: run.lostCombo }) : "");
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
