// Finds what the operator still has to fill in on the legal pages (phase 7 part 2): marked
// placeholders, raw [[…]] marks and the words "ANGABE FEHLT" anywhere in the HTML, so a page
// edited by hand cannot hide one either.
const MARKED = /<mark class="placeholder"[^>]*>([\s\S]*?)<\/mark>/g;
const RAW = /\[\[([\s\S]*?)\]\]/g;
const MISSING = /ANGABE FEHLT:?\s*([^<\n]*)/g;

const clean = (text) => text.replace(/\s+/g, " ").trim();

export function findPlaceholders(html) {
  const found = [
    ...[...html.matchAll(MARKED)].map((match) => match[1]),
    ...[...html.matchAll(RAW)].map((match) => match[1]),
    ...[...html.matchAll(MISSING)].map((match) => match[1]),
  ].map((text) => clean(text.replace(/^ANGABE FEHLT:?\s*/, "")));
  return [...new Set(found)];
}

export const isDraft = (html) =>
  html.includes('class="legal-draft"') &&
  html.includes('<meta name="robots" content="noindex" />');
