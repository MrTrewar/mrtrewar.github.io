// Fills markup from i18n/strings.de.mjs.
//   data-i18n="path"            element text
//   data-i18n-segments="path"   array of text pieces placed around the element's child elements
//   data-i18n-attr="aria-label:path;title:path"
import { STRINGS } from "../i18n/strings.de.mjs";

export function lookup(path) {
  const value = path.split(".").reduce((node, key) => node?.[key], STRINGS);
  if (value === undefined) throw new Error(`Text fehlt: ${path}`);
  return value;
}

// t("hud.biome", { number: 1, name: "JUNGLE" })
export function t(path, params = {}) {
  return lookup(path).replace(/\{(\w+)\}/g, (match, name) =>
    name in params ? String(params[name]) : match,
  );
}

function fillSegments(element, segments) {
  const anchors = [...element.children];
  if (segments.length !== anchors.length + 1) {
    throw new Error(
      `${element.dataset.i18nSegments}: ${segments.length} Teile für ${anchors.length} Kindelemente`,
    );
  }
  anchors.forEach((anchor, index) => {
    if (segments[index]) anchor.before(segments[index]);
  });
  if (segments.at(-1)) element.append(segments.at(-1));
}

export function applyStrings(root = document) {
  for (const element of root.querySelectorAll("[data-i18n]"))
    element.textContent = lookup(element.dataset.i18n);
  for (const element of root.querySelectorAll("[data-i18n-segments]"))
    fillSegments(element, lookup(element.dataset.i18nSegments));
  for (const element of root.querySelectorAll("[data-i18n-attr]")) {
    for (const pair of element.dataset.i18nAttr.split(";")) {
      const [attribute, path] = pair.split(":");
      element.setAttribute(attribute.trim(), lookup(path.trim()));
    }
  }
}
