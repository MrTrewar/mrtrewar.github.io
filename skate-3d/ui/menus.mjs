// Menu content: mode picker with the countdown of the daily line, local records, the start button,
// and the help and boards dialogs (ui/dialogs.mjs; content of the boards dialog: ui/boards.mjs).
import { $ } from "../app/dom.mjs";
import { tutorialPending } from "../app/tutorial-flow.mjs";
import {
  best,
  formatScore,
  readLocalRecords,
  scope,
  session,
} from "../app/session.mjs";
import { dailyCourse } from "../meta/daily.mjs";
import { closeDialog, openDialog } from "./dialogs.mjs";
import { t } from "./i18n.mjs";

export function renderRecords() {
  const list = $("leaderboard");
  list.replaceChildren();
  const records = readLocalRecords();
  if (!records.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = t("result.emptyBoard");
    list.append(empty);
  }
  for (const record of records) {
    const item = document.createElement("li");
    const name = document.createElement("span");
    const score = document.createElement("strong");
    name.className = "name";
    name.textContent = record.name;
    score.textContent = record.score;
    item.append(name, score);
    list.append(item);
  }
  $("intro-best").textContent = formatScore(best());
}

export function updateMode() {
  for (const button of document.querySelectorAll("[data-mode]"))
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.mode === session.mode),
    );
  const daily = dailyCourse();
  const isDaily = session.mode === "daily";
  $("mode-info").textContent = isDaily
    ? t("intro.dailyInfo", { day: daily.day })
    : t("intro.endlessInfo");
  const assist = scope().startsWith("assist:");
  const scopeKey = `result.scope${assist ? "Assist" : ""}${isDaily ? "Daily" : "Endless"}`;
  $("board-scope").textContent = t(scopeKey);
  renderRecords();
  updateStartLabel();
}

// The first run of a browser is the "Erste Line" (spec 10).
export function updateStartLabel() {
  if (session.state !== "intro") return;
  $("start-label").textContent = tutorialPending()
    ? t("intro.readyTutorial")
    : t("intro.ready");
}

export function openHelp(event) {
  openDialog("help-detail", {
    focus: "help-close-top",
    toggle: event?.currentTarget,
  });
}

export function openBoards(event) {
  openDialog("boards-detail", {
    focus: "boards-close-top",
    toggle: event?.currentTarget,
  });
}

export const closeHelp = () => closeDialog("help-detail");
export const closeBoards = () => closeDialog("boards-detail");
