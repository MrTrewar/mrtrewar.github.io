// Release check for the legal pages (Gate D, phase 9): lists every entry the operator still has
// to make and exits with 1 while there is one. The unit tests stay green on a draft (it carries
// the banner and "noindex"); this check is the one that must pass before the pages go live.
// node skate-3d/tools/legal/check.mjs
import { readFileSync } from "node:fs";

import { PAGES, pagePath } from "./build.mjs";
import { findPlaceholders } from "./placeholders.mjs";

const open = PAGES.flatMap((page) =>
  findPlaceholders(readFileSync(pagePath(page), "utf8")).map(
    (entry) => `${page.file}: ${entry}`,
  ),
);
process.stdout.write(
  open.length
    ? `${open.length} Angaben fehlen, nicht veröffentlichen:\n${open.join("\n")}\n`
    : "Keine Platzhalter mehr. Texte vor dem Veröffentlichen trotzdem selbst prüfen.\n",
);
process.exitCode = open.length ? 1 : 0;
