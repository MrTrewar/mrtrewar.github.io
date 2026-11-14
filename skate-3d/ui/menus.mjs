// Menu content: board challenges, deck choice, mode picker, local records, sound button, help dialog.
import { $ } from "../app/dom.mjs";
import {
  audio,
  best,
  formatScore,
  readLocalRecords,
  safeStorage,
  session,
} from "../app/session.mjs";
import { CHALLENGES, dailyCourse, saveProgress } from "../progress.mjs";
import { applyDeck } from "../render/rider.mjs";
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
  $("board-scope").textContent = isDaily
    ? t("result.scopeDaily")
    : t("result.scopeEndless");
  renderRecords();
}

export function updateSoundButton() {
  $("sound").textContent = audio.enabled
    ? t("toolbar.soundOn")
    : t("toolbar.soundOff");
  $("sound").setAttribute("aria-pressed", String(audio.enabled));
}

export function openHelp() {
  $("help-toggle").setAttribute("aria-expanded", "true");
  $("help-detail").hidden = false;
  $("help-detail").querySelector(".help-dialog").scrollTop = 0;
  $("help-close-top").focus({ preventScroll: true });
}

export function closeHelp() {
  $("help-detail").hidden = true;
  $("help-toggle").setAttribute("aria-expanded", "false");
  $("help-toggle").focus();
}

// Escape closes, Tab cycles inside the dialog. Returns true when the help dialog owns the key.
export function handleHelpKey(event) {
  if ($("help-detail").hidden) return false;
  if (event.code === "Escape") {
    event.preventDefault();
    closeHelp();
  }
  if (event.code === "Tab") {
    const buttons = [...$("help-detail").querySelectorAll("button")];
    const first = buttons[0];
    const last = buttons.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  return true;
}
