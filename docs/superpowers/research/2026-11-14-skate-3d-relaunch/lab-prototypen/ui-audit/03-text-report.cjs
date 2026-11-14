// Aggregates out/text-contrast.json into tables: per element font size + contrast, the <11 px list and the AA failures.
// typical = median over frames of the median-pixel contrast; worstFrame = lowest per-frame median; worstPx = lowest p10.
const fs = require("node:fs");
const path = require("node:path");
const { OUT, hexColor, contrast } = require("./lib.cjs");

const rows = JSON.parse(
  fs.readFileSync(
    path.join(OUT, process.argv[2] || "text-contrast.json"),
    "utf8",
  ),
);
const isLarge = (row) =>
  row.fontSize >= 24 || (row.fontSize >= 18.66 && Number(row.weight) >= 700);
const groups = new Map();
for (const row of rows) {
  const id = [row.viewport, row.state, row.key, row.fontSize].join("|");
  if (!groups.has(id))
    groups.set(id, {
      viewport: row.viewport,
      state: row.state,
      key: row.key,
      fontSize: row.fontSize,
      family: row.family,
      weight: row.weight,
      large: isLarge(row),
      shadow: row.shadow,
      disabled: row.disabled,
      opacity: row.opacity,
      texts: new Set(),
      medians: [],
      p10s: [],
      offscreen: false,
      samples: 0,
    });
  const group = groups.get(id);
  group.texts.add(row.text);
  group.medians.push(row.median);
  group.p10s.push(row.p10);
  group.offscreen ||= row.offscreen;
  group.samples++;
}
const middle = (values) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const order = ["desk", "land", "phone"];
const list = [...groups.values()]
  .map((group) => ({
    ...group,
    text: [...group.texts].slice(0, 2).join(" ~ ").slice(0, 64),
    typical: +middle(group.medians).toFixed(2),
    worstFrame: +Math.min(...group.medians).toFixed(2),
    worstPx: +Math.min(...group.p10s).toFixed(2),
    need: group.large ? 3 : 4.5,
  }))
  .sort(
    (a, b) =>
      order.indexOf(a.viewport) - order.indexOf(b.viewport) ||
      a.state.localeCompare(b.state) ||
      a.key.localeCompare(b.key),
  );
const line = (g) =>
  [
    g.viewport,
    g.state,
    g.key,
    g.fontSize + "px",
    g.family.slice(0, 7) + "/" + g.weight,
    "typ " + g.typical,
    "worstFrame " + g.worstFrame,
    "worstPx " + g.worstPx,
    "need " + g.need,
    [
      g.shadow ? "shadow" : "",
      g.disabled ? "disabled" : "",
      g.opacity < 1 ? "op" + g.opacity : "",
      g.offscreen ? "CLIPPED" : "",
    ]
      .filter(Boolean)
      .join(","),
    "n=" + g.samples,
    JSON.stringify(g.text),
  ].join("\t");

const mode = process.argv[3] || "all";
const filter = process.argv[4];
const shown = filter ? list.filter((g) => line(g).includes(filter)) : list;
if (mode === "all") for (const g of shown) console.log(line(g));
if (mode === "small") {
  console.log("== text under 11 px ==");
  for (const g of shown.filter((g) => g.fontSize < 11)) console.log(line(g));
}
if (mode === "fail") {
  console.log("== typical contrast under WCAG AA ==");
  for (const g of shown.filter((g) => g.typical < g.need && !g.disabled))
    console.log(line(g));
  console.log("== typical passes, but the worst sampled frame is under AA ==");
  for (const g of shown.filter(
    (g) => g.typical >= g.need && g.worstFrame < g.need && !g.disabled,
  ))
    console.log(line(g));
}
if (mode === "summary") {
  for (const viewport of order) {
    const subset = list.filter((g) => g.viewport === viewport);
    for (const state of [...new Set(subset.map((g) => g.state))]) {
      const items = subset.filter((g) => g.state === state && !g.disabled);
      const sizes = items.map((g) => g.fontSize);
      console.log(
        [
          viewport,
          state,
          "elements " + items.length,
          "min " + Math.min(...sizes) + "px",
          "<11px " + items.filter((g) => g.fontSize < 11).length,
          "<9px " + items.filter((g) => g.fontSize < 9).length,
          "AA-fail typical " + items.filter((g) => g.typical < g.need).length,
          "AA-fail worstFrame " +
            items.filter((g) => g.worstFrame < g.need).length,
        ].join("\t"),
      );
    }
  }
}
if (mode === "matrix") {
  // One row per element and state, one column group per viewport: size / typical / worst frame.
  const table = new Map();
  for (const g of list) {
    const id = g.state + "\t" + g.key;
    if (!table.has(id)) table.set(id, {});
    const cell = table.get(id);
    const value = `${g.fontSize}px ${g.typical}/${g.worstFrame}${g.typical < g.need ? " FAIL" : g.worstFrame < g.need ? " fail*" : ""}`;
    cell[g.viewport] = cell[g.viewport]
      ? cell[g.viewport] + " | " + value
      : value;
    cell.text = g.text;
  }
  console.log("state\telement\tdesk\tland\tphone\tsample");
  for (const [id, cell] of [...table.entries()].sort())
    if (!filter || id.includes(filter))
      console.log(
        [
          id,
          cell.desk || "-",
          cell.land || "-",
          cell.phone || "-",
          JSON.stringify(cell.text.slice(0, 40)),
        ].join("\t"),
      );
}
if (mode === "tokens") {
  // Analytic token matrix: dialog body colours are hard-coded jungle greens while --ink changes per world.
  const inks = { jungle: "#132f28", city: "#101c2d", egypt: "#42342a" };
  const limes = { jungle: "#ffc56b", city: "#79edf0", egypt: "#ffda87" };
  const creams = { jungle: "#f2e5bd", city: "#e0f0f4", egypt: "#fff0ce" };
  const fixed = {
    "dialog p #c7d4bd": "#c7d4bd",
    "label #b5c7ae": "#b5c7ae",
    "rank #a0b791": "#a0b791",
    "dd #d2dec5": "#d2dec5",
    "swatch RIVER #a1f3e2": "#a1f3e2",
    "swatch SUNSET #ffca82": "#ffca82",
    "swatch BLOOM #f29fb0": "#f29fb0",
  };
  for (const world of Object.keys(inks)) {
    const ink = hexColor(inks[world]).rgb;
    const out = [world];
    out.push(
      "cream/ink " + contrast(hexColor(creams[world]).rgb, ink).toFixed(2),
    );
    out.push(
      "lime/ink " + contrast(hexColor(limes[world]).rgb, ink).toFixed(2),
    );
    for (const [name, hex] of Object.entries(fixed))
      out.push(name + " " + contrast(hexColor(hex).rgb, ink).toFixed(2));
    console.log(out.join("\t"));
  }
}
