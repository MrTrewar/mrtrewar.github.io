// Help on one screen (spec 10) and the three-line quick help of the start screen, both with the
// current keys (or touch buttons): rendered again whenever the bindings change.
import { isMobile } from "../app/dom.mjs";
import { activeBindings } from "../input/bindings.mjs";
import { lookup } from "./i18n.mjs";
import { actionKeys, keyPieces } from "./key-names.mjs";

export const keyOptions = () => ({
  touch: isMobile,
  bindings: activeBindings(),
});

function keycap(text) {
  const key = document.createElement("span");
  key.className = "keycap";
  key.textContent = text;
  return key;
}

// Fills an element with text whose {action} placeholders become key caps.
export function fillWithKeys(element, template) {
  element.replaceChildren(
    ...keyPieces(template, keyOptions()).map((piece) =>
      typeof piece === "string" ? piece : keycap(piece.key),
    ),
  );
  return element;
}

export function renderQuickHelp(list = document.getElementById("quick-help")) {
  const lines = lookup(isMobile ? "intro.quickTouch" : "intro.quick");
  list?.replaceChildren(
    ...lines.map((line) => fillWithKeys(document.createElement("li"), line)),
  );
}

function controlRow({ actions, text }) {
  const term = document.createElement("dt");
  term.append(
    ...actions
      .flatMap((action) => actionKeys(action, keyOptions()))
      .map(keycap),
  );
  const description = document.createElement("dd");
  description.textContent = text;
  return [term, description];
}

function courseRow({ term, text }) {
  const name = document.createElement("dt");
  name.textContent = term;
  const description = document.createElement("dd");
  description.textContent = text;
  return [name, description];
}

export function renderHelpLists(root = document) {
  root
    .querySelector('[data-help-list="controls"]')
    ?.replaceChildren(...lookup("help.controls").flatMap(controlRow));
  root
    .querySelector('[data-help-list="course"]')
    ?.replaceChildren(...lookup("help.course").flatMap(courseRow));
}

// Everything that shows keys: help, quick help (the tutorial and cues read keys when they draw).
export function renderKeyTexts() {
  renderHelpLists();
  renderQuickHelp();
}
