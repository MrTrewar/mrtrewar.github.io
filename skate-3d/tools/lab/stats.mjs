// Statistics, formatting and seeded random sources for the balancing lab.

export function quantile(values, fraction) {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * fraction;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
}

export const mean = (values) =>
  values.length
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : NaN;

export const round = (value, digits = 0) =>
  Number.isFinite(value) ? Number(value.toFixed(digits)) : value;

// "median (p10-p90)"
export function formatSummary(values, digits = 0) {
  if (!values.length) return "-";
  const middle = round(quantile(values, 0.5), digits);
  return `${middle} (${round(quantile(values, 0.1), digits)}-${round(quantile(values, 0.9), digits)})`;
}

export const percent = (part, whole, digits = 1) =>
  whole ? `${round((100 * part) / whole, digits)} %` : "-";

export function markdownTable(headers, rows) {
  const line = (cells) => `| ${cells.join(" | ")} |`;
  return [
    line(headers),
    line(headers.map(() => "---")),
    ...rows.map(line),
  ].join("\n");
}

// Sequential small seeds give nearly identical first LCG outputs, so spread them.
export const dispersedSeeds = (count) =>
  Array.from(
    { length: count },
    (_, index) => Math.imul(index + 1, 0x9e3779b9) >>> 0,
  );

export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

// Standard normal samples (Box-Muller) from a seeded uniform source.
export function gaussianSource(seed) {
  const uniform = mulberry32(seed);
  return () =>
    Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
}

export function countBy(items, keyOf) {
  const counts = {};
  for (const item of items)
    counts[keyOf(item)] = (counts[keyOf(item)] || 0) + 1;
  return counts;
}

// "precision 53%, rail 30%"
export function shareList(counts) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => `${key} ${Math.round((100 * count) / total)}%`)
    .join(", ");
}
