// Builds the term/description lists of the help dialog from i18n/help.de.mjs.
import { lookup } from "./i18n.mjs";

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
