// Lists every difference between two style fingerprints, grouped by viewport, state and element.
const MAX_REPORTED = 400;

function diffObject(prefix, before = {}, after = {}) {
  const keys = new Set([
    ...Object.keys(before || {}),
    ...Object.keys(after || {}),
  ]);
  return [...keys]
    .filter(
      (key) => JSON.stringify(before?.[key]) !== JSON.stringify(after?.[key]),
    )
    .map(
      (key) =>
        `${prefix}${key}: ${JSON.stringify(before?.[key])} → ${JSON.stringify(after?.[key])}`,
    );
}

// Source formatting whitespace is not rendered; layout effects show up in `box`.
const visibleText = (text) =>
  text
    .split("|")
    .map((segment) => segment.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("|");

function diffElement(before, after) {
  const oldText = visibleText(before.text);
  const newText = visibleText(after.text);
  return [
    ...(before.className !== after.className
      ? [`class: "${before.className}" → "${after.className}"`]
      : []),
    ...(oldText !== newText
      ? [`text: ${JSON.stringify(oldText)} → ${JSON.stringify(newText)}`]
      : []),
    ...diffObject("attr ", before.attributes, after.attributes),
    ...diffObject("box ", before.box, after.box),
    ...diffObject("", before.style, after.style),
    ...diffObject("::before ", before.pseudo?.before, after.pseudo?.before),
    ...diffObject("::after ", before.pseudo?.after, after.pseudo?.after),
  ];
}

export function compareFingerprints(before, after) {
  const lines = [];
  for (const viewport of Object.keys(before)) {
    for (const state of Object.keys(before[viewport])) {
      const oldElements = before[viewport][state];
      const newElements = after[viewport]?.[state] || [];
      const newByPath = new Map(
        newElements.map((element) => [element.path, element]),
      );
      const oldPaths = new Set(oldElements.map((element) => element.path));
      for (const element of oldElements) {
        const match = newByPath.get(element.path);
        const details = match ? diffElement(element, match) : ["fehlt"];
        for (const detail of details)
          lines.push(`${viewport}/${state} ${element.path}: ${detail}`);
      }
      for (const element of newElements)
        if (!oldPaths.has(element.path))
          lines.push(`${viewport}/${state} ${element.path}: neu`);
    }
  }
  if (lines.length <= MAX_REPORTED) return lines;
  return [
    ...lines.slice(0, MAX_REPORTED),
    `… und ${lines.length - MAX_REPORTED} weitere Unterschiede`,
  ];
}
