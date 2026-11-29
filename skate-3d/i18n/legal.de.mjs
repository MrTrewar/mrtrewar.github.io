// Shared texts of the pages Impressum and Datenschutz (phase 7 part 2, spec 12). The pages are
// static HTML built from these files by tools/legal/build.mjs, so they read without JavaScript.
// Inline marks: `code` for storage names, [[…]] for an entry only the operator can make; every
// [[…]] shows as "ANGABE FEHLT: …" and keeps the draft banner and "noindex" on the page
// (tools/legal-pages.test.mjs, release check: node skate-3d/tools/legal/check.mjs).
// This is a frame without legal review, not legal advice.
export const LEGAL = {
  eyebrow: "JUNGLE RIDE / RECHTLICHES",
  draft: "Entwurf – Angaben fehlen, nicht veröffentlichen",
  draftDetail:
    "Alles Markierte muss der Betreiber noch eintragen oder prüfen lassen. Die Texte sind ein Gerüst ohne rechtliche Prüfung.",
  placeholderPrefix: "ANGABE FEHLT: ",
  back: "← ZURÜCK ZUM SPIEL",
  navLabel: "Rechtliches",
  links: { imprint: "IMPRESSUM", privacy: "DATENSCHUTZ" },
  titleSuffix: " / Jungle Ride",
  updated: "Stand: [[Datum der Veröffentlichung]]",
};
