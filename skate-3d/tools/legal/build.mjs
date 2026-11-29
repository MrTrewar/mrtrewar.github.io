// Builds skate-3d/impressum.html and skate-3d/datenschutz.html from i18n/legal*.de.mjs (phase 7
// part 2, spec 12): static pages in the game's tokens that read without JavaScript. As long as a
// page holds a [[…]] mark it gets the draft banner and "noindex" and is NOT written: a draft is
// never shipped (user decision 2026-11-29: release without Impressum and Datenschutz until the
// entries exist). Run after every text change; tools/legal-pages.test.mjs fails while a shipped
// page is stale or a draft file is still on disk. Once a page ships, link it from index.html
// again (intro links + footer); the test asks for it.
// node skate-3d/tools/legal/build.mjs
import { rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { LEGAL } from "../../i18n/legal.de.mjs";
import { IMPRINT } from "../../i18n/legal-imprint.de.mjs";
import { PRIVACY } from "../../i18n/legal-privacy.de.mjs";
import { STORAGE_LABELS } from "../../i18n/legal-storage.de.mjs";
import { findPlaceholders } from "./placeholders.mjs";

const GAME_DIR = path.resolve(
  fileURLToPath(new URL("../../", import.meta.url)),
);
export const PAGES = Object.freeze([IMPRINT, PRIVACY]);
const STYLE_VERSION = "phase-7-2";

const escape = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

// `code` and [[placeholder]] inside escaped text.
const inline = (text) =>
  escape(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(
      /\[\[([^\]]+)\]\]/g,
      (match, entry) =>
        `<mark class="placeholder">${escape(LEGAL.placeholderPrefix)}${entry}</mark>`,
    );

const hasMarks = (page) =>
  JSON.stringify(page).includes("[[") || LEGAL.updated.includes("[[");

function storageList(entries) {
  const items = entries.map((entry) => {
    const note = entry.readOnly
      ? STORAGE_LABELS.readOnly
      : `${STORAGE_LABELS.when}${entry.when}`;
    return [
      "        <div>",
      `          <dt><code>${escape(entry.key)}</code></dt>`,
      `          <dd>${inline(entry.purpose)}<br /><small>${inline(note)}</small></dd>`,
      "        </div>",
    ].join("\n");
  });
  return ['      <dl class="legal-storage">', ...items, "      </dl>"].join(
    "\n",
  );
}

function block(item) {
  if (item.p !== undefined) return `      <p>${inline(item.p)}</p>`;
  if (item.list)
    return [
      "      <ul>",
      ...item.list.map((entry) => `        <li>${inline(entry)}</li>`),
      "      </ul>",
    ].join("\n");
  if (item.storage) return storageList(item.storage);
  throw new Error(`Unbekannter Block: ${JSON.stringify(item)}`);
}

const section = ({ heading, blocks }) =>
  [
    "    <section>",
    `      <h2>${inline(heading)}</h2>`,
    ...blocks.map(block),
    "    </section>",
  ].join("\n");

function navigation(current) {
  const links = PAGES.map((page) => {
    const label = page === IMPRINT ? LEGAL.links.imprint : LEGAL.links.privacy;
    const here = page === current ? ' aria-current="page"' : "";
    return `<a href="${page.file}"${here}>${escape(label)}</a>`;
  });
  return `<nav aria-label="${escape(LEGAL.navLabel)}">${links.join("")}</nav>`;
}

function draftBanner() {
  return [
    '    <div class="legal-draft" role="note">',
    `      <strong>${escape(LEGAL.draft)}</strong>`,
    `      <p>${escape(LEGAL.draftDetail)}</p>`,
    "    </div>",
  ].join("\n");
}

export function renderPage(page) {
  const draft = hasMarks(page);
  return `<!doctype html>
<!-- Built by skate-3d/tools/legal/build.mjs from skate-3d/i18n/legal*.de.mjs; do not edit. -->
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#173e34" />
${draft ? '    <meta name="robots" content="noindex" />\n' : ""}    <title>${escape(page.title + LEGAL.titleSuffix)}</title>
    <link rel="icon" href="assets/icons/icon.svg" type="image/svg+xml" />
    <link rel="manifest" href="manifest.webmanifest" />
    <link rel="stylesheet" href="style/tokens.css?v=phase-4-2" />
    <link rel="stylesheet" href="style/legal.css?v=${STYLE_VERSION}" />
  </head>
  <body class="legal-page">
    <header class="legal-top">
      <a class="legal-back" href="./">${escape(LEGAL.back)}</a>
      ${navigation(page)}
    </header>
    <main class="legal">
${draft ? `${draftBanner()}\n` : ""}    <p class="eyebrow">${escape(LEGAL.eyebrow)}</p>
    <h1>${escape(page.title)}</h1>
    <p class="legal-lead">${inline(page.lead)}</p>
${page.sections.map(section).join("\n")}
    <p class="legal-updated">${inline(LEGAL.updated)}</p>
    </main>
  </body>
</html>
`;
}

export const pagePath = (page) => path.join(GAME_DIR, page.file);

// A page goes out only without any placeholder left.
export const isShipped = (page) => findPlaceholders(renderPage(page)).length === 0;

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  for (const page of PAGES) {
    if (!isShipped(page)) {
      rmSync(pagePath(page), { force: true });
      process.stdout.write(`${page.file}: Entwurf, nicht ausgeliefert\n`);
      continue;
    }
    writeFileSync(pagePath(page), renderPage(page));
    process.stdout.write(`${page.file}\n`);
  }
}
