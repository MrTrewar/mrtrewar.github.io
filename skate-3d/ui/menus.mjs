// Menu content: board challenges, deck choice, mode picker, local records, the start button, and
// the help and boards dialogs (ui/dialogs.mjs).
import { $ } from "../app/dom.mjs";
import { tutorialPending } from "../app/tutorial-flow.mjs";
import {
  best,
  formatScore,
  readLocalRecords,
  safeStorage,
  scope,
  session,
} from "../app/session.mjs";
import { dailyCourse } from "../meta/daily.mjs";
import { CHALLENGES, saveProgress } from "../progress.mjs";
import { applyDeck } from "../render/rider.mjs";
import { closeDialog, openDialog } from "./dialogs.mjs";
import { t } from "./i18n.mjs";

const ORIGINAL_DECK = Object.freeze({ id: "default", color: "#ff9b30" });

function challengeCard(challenge) {
  const item = document.createElement("li");
  const done = session.progress.unlocked.includes(challenge.id);
  item.style.setProperty("--swatch", challenge.color);
  const name = document.createElement("strong");
  name.textContent = challenge.name;
  const status = document.createElement("small");
  status.textContent = done ? t("boards.unlocked") : t("boards.locked");
  const requirement = document.createElement("span");
  requirement.textContent = challenge.label;
  item.append(name, status, requirement);
  item.classList.toggle("complete", done);
  return item;
}

function deckButton(option, options) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = option.name;
  button.dataset.deck = option.id;
  button.style.setProperty("--swatch", option.color);
  button.setAttribute(
    "aria-pressed",
    String(session.progress.selected === option.id),
  );
  button.addEventListener("click", () => {
    session.progress.selected = option.id;
    safeStorage((storage) => saveProgress(storage, session.progress));
    applyDeck();
    renderProgress();
    options
      .querySelector('[data-deck="' + option.id + '"]')
      .focus({ preventScroll: true });
  });
  return button;
}

export function renderProgress() {
  const list = $("challenges");
  list.replaceChildren(...CHALLENGES.map(challengeCard));
  const options = $("deck-options");
  options.replaceChildren();
  const unlocked = CHALLENGES.filter((challenge) =>
    session.progress.unlocked.includes(challenge.id),
  );
  for (const option of [
    { ...ORIGINAL_DECK, name: t("boards.original") },
    ...unlocked,
  ])
    options.append(deckButton(option, options));
  const selected =
    CHALLENGES.find((challenge) => challenge.id === session.progress.selected)
      ?.name || t("boards.original");
  $("deck-status").textContent = t("boards.status", { name: selected });
}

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
