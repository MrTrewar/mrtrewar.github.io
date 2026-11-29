// Boards dialog (spec 12): the sponsor level and what it has unlocked: board colours, wheel
// trails and the start world of a free run. A locked entry shows the level it comes with. Every
// choice only changes the look or where a free run starts; all boards ride the same.
import { $ } from "../app/dom.mjs";
import { safeStorage, session } from "../app/session.mjs";
import { MISSION_SETS, TOP_LEVEL } from "../meta/mission-sets.mjs";
import { saveMissionState } from "../meta/mission-store.mjs";
import {
  DECKS,
  START_WORLDS,
  TRAILS,
  choose,
  entryOf,
  levelOf,
  ownedIds,
} from "../meta/unlocks.mjs";
import { applyDeck } from "../render/rider.mjs";
import { t } from "./i18n.mjs";
import { renderStartMissions } from "./missions.mjs";

const GROUPS = Object.freeze([
  { kind: "deck", entries: DECKS, names: "decks", list: "deck-options" },
  { kind: "trail", entries: TRAILS, names: "trails", list: "trail-options" },
  {
    kind: "world",
    entries: START_WORLDS,
    names: "worlds",
    list: "world-options",
  },
]);

const nameOf = (group, id) => t(`unlocks.${group.names}.${id}`);

export const rewardText = (reward) => {
  const group = GROUPS.find((entry) => entry.kind === reward.kind);
  return t(`unlocks.reward.${reward.kind}`, {
    name: nameOf(group, reward.id),
  });
};

function pick(group, id) {
  const { missions } = session;
  const choices = choose(
    missions.choices,
    group.kind,
    id,
    missions.progress.level,
  );
  if (choices === missions.choices) return;
  session.missions = { ...missions, choices };
  safeStorage((storage) => saveMissionState(storage, session.missions));
  applyDeck();
  renderBoards();
  $(group.list)
    .querySelector(`[data-choice="${id}"]`)
    .focus({ preventScroll: true });
}

function choiceButton(group, entry, owned) {
  const { choices } = session.missions;
  const name = nameOf(group, entry.id);
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.choice = entry.id;
  button.disabled = !owned;
  button.setAttribute("aria-pressed", String(choices[group.kind] === entry.id));
  // A trail in the board colour and the worlds have no colour of their own.
  const swatch = entry.color ?? entryOf("deck", choices.deck).color;
  if (group.kind !== "world") button.style.setProperty("--swatch", swatch);
  const label = document.createElement("span");
  label.textContent = name;
  button.append(label);
  if (owned) {
    button.addEventListener("click", () => pick(group, entry.id));
    return button;
  }
  const level = levelOf(group.kind, entry.id);
  const lock = document.createElement("small");
  lock.textContent = t("unlocks.locked", { level });
  button.setAttribute("aria-label", t("unlocks.lockedLabel", { name, level }));
  button.append(lock);
  return button;
}

function levelText(level) {
  const next = MISSION_SETS[level]?.reward;
  const line = t("unlocks.level", { level, top: TOP_LEVEL });
  const outlook = next
    ? t("unlocks.next", { reward: rewardText(next) })
    : t("unlocks.complete");
  return `${line} · ${outlook}`;
}

export function renderBoards() {
  const { progress, choices } = session.missions;
  $("sponsor-level").textContent = levelText(progress.level);
  for (const group of GROUPS) {
    const owned = ownedIds(group.kind, progress.level, choices.legacy);
    $(group.list).replaceChildren(
      ...group.entries.map((entry) =>
        choiceButton(group, entry, owned.includes(entry.id)),
      ),
    );
  }
  $("deck-status").textContent = t("unlocks.status", {
    deck: nameOf(GROUPS[0], choices.deck),
    trail: nameOf(GROUPS[1], choices.trail),
    world: nameOf(GROUPS[2], choices.world),
  });
}

// Everything that shows the mission progress outside a run.
export function renderProgress() {
  renderBoards();
  renderStartMissions();
}
