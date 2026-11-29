// Result card (spec 10, 16.7): score with the gap to the record, skate and angel apart, best
// combo with its tricks, the fall as one sentence with a tip, mission progress, "Nochmal" and
// "Teilen". Name field and local list stay for records (spec 3.7). Filled by ui/result-card.mjs.
import { el, symbol } from "./build.mjs";

const label = (path) => el("h3", { class: "card-label", "data-i18n": path });

function scorePart() {
  return el(
    "div",
    { class: "card-score" },
    el("p", { id: "end-eyebrow", class: "card-hint" }),
    el("h2", { id: "end-title", "data-i18n": "result.titleNice" }),
    el(
      "p",
      { class: "card-total" },
      el("span", { class: "card-label", "data-i18n": "result.score" }),
      el("strong", {
        id: "final-score",
        class: "num",
        "data-i18n": "result.scoreInitial",
      }),
    ),
    el("p", { id: "final-gap", class: "card-gap" }),
    el(
      "dl",
      { id: "angel-result", class: "card-split", role: "status" },
      el(
        "div",
        {},
        el("dt", { "data-i18n": "result.skate" }),
        el("dd", { id: "final-skate", class: "num" }),
      ),
      el(
        "div",
        {},
        el("dt", { "data-i18n": "result.angel" }),
        el("dd", { id: "final-angel", class: "num" }),
      ),
    ),
    el("p", { id: "final-angel-detail", class: "card-small card-detail" }),
  );
}

function factsPart() {
  return el(
    "div",
    { class: "card-facts" },
    el(
      "section",
      {},
      label("result.combo"),
      el("p", { id: "final-combo", class: "num card-combo" }),
      el("p", { id: "final-line", class: "card-small" }),
    ),
    el(
      "section",
      {},
      label("result.death"),
      el("p", { id: "end-reason", class: "card-small" }),
    ),
    el(
      "section",
      {},
      label("result.missions"),
      el("ul", { id: "final-missions", class: "mission-list" }),
      el("p", { id: "mission-report", class: "unlock-report", role: "status" }),
    ),
  );
}

function actionsPart() {
  return el(
    "div",
    { class: "card-actions" },
    el(
      "button",
      { id: "retry", type: "button", class: "primary" },
      el("span", { "data-i18n": "result.retry" }),
      el("span", { "aria-hidden": "true" }, symbol("↗")),
    ),
    el("button", {
      id: "share",
      type: "button",
      class: "secondary",
      disabled: true,
      "data-i18n": "result.share",
      "aria-describedby": "share-status",
    }),
    el("button", {
      id: "back-menu",
      type: "button",
      class: "secondary",
      "data-i18n": "result.menu",
    }),
  );
}

function entryForm() {
  return el(
    "form",
    { id: "entry", class: "entry", hidden: true },
    el(
      "label",
      { for: "name", "data-i18n-segments": "result.nameSegments" },
      el("span", { "data-i18n": "result.nameHint" }),
    ),
    el(
      "div",
      { class: "entry-row" },
      el("input", {
        id: "name",
        name: "name",
        maxlength: 16,
        autocomplete: "nickname",
        required: true,
        "data-i18n-attr": "placeholder:result.namePlaceholder",
      }),
      el("button", {
        class: "primary",
        type: "submit",
        "data-i18n": "result.submit",
      }),
    ),
  );
}

function recordsPart() {
  return el(
    "div",
    { class: "card-records" },
    el("p", { id: "share-status", class: "unlock-report", role: "status" }),
    el("p", { id: "unlock-report", class: "unlock-report", role: "status" }),
    el("button", {
      id: "open-entry",
      type: "button",
      class: "text-button accent",
      "data-i18n": "result.openEntry",
    }),
    entryForm(),
    el("p", { id: "save-status", class: "save-status", role: "status" }),
    el(
      "div",
      { class: "card-board" },
      el(
        "div",
        { class: "leaderboard-head" },
        el("h3", { "data-i18n": "result.boardTitle" }),
        el("span", { id: "board-scope", "data-i18n": "result.scopeEndless" }),
      ),
      el("ol", { id: "leaderboard", class: "leaderboard" }),
    ),
  );
}

export function buildCardView(parent) {
  parent.append(
    el(
      "section",
      {
        id: "end",
        class: "modal-layer card-layer",
        hidden: true,
        "aria-labelledby": "end-title",
      },
      el(
        "div",
        { class: "dialog result-card" },
        scorePart(),
        factsPart(),
        actionsPart(),
        recordsPart(),
      ),
    ),
  );
}
