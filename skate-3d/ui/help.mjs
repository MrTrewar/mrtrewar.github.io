// Builds the term/description lists of the help dialog from i18n/help.de.mjs and the three-line
// quick help of the start screen (keyboard or touch, by the device's pointer).
import { isMobile } from "../app/dom.mjs";
import { lookup } from "./i18n.mjs";

const KEY_MARK = /\[([^\]]+)\]/g;

// "[D] pusht" → <span class="keycap">D</span> pusht
function quickLine(text) {
  const item = document.createElement("li");
  let last = 0;
  for (const match of text.matchAll(KEY_MARK)) {
    item.append(text.slice(last, match.index));
    const key = document.createElement("span");
    key.className = "keycap";
    key.textContent = match[1];
    item.append(key);
    last = match.index + match[0].length;
  }
  item.append(text.slice(last));
  return item;
}

export function renderQuickHelp(list = document.getElementById("quick-help")) {
  const lines = lookup(isMobile ? "intro.quickTouch" : "intro.quickKeys");
  list?.replaceChildren(...lines.map(quickLine));
}

function termElement(lines) {
  const term = document.createElement("dt");
  lines.forEach((line, index) => {
    if (index > 0) term.append(document.createElement("br"));
    term.append(line);
  });
  return term;
}

export function renderHelpLists(root = document) {
  for (const list of root.querySelectorAll("[data-help-list]")) {
    const entries = lookup(`help.${list.dataset.helpList}`);
    list.replaceChildren(
      ...entries.flatMap((entry) => {
        const description = document.createElement("dd");
        description.textContent = entry.text;
        return [termElement(entry.term), description];
      }),
    );
  }
}
