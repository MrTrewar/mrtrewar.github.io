// Local top 5 per scope for the summed score of skate and angel section (spec 16.7). New key;
// the ride-v5 board (skate points only) is taken over once: as long as the new key holds nothing,
// reads fall back to it, the first write stores the merged board under the new key. The old key
// stays untouched.
import { STRINGS } from "../i18n/strings.de.mjs";
import { RECORDS_KEY, readRecords } from "../sim/records.mjs";

export const TOTAL_RECORDS_KEY = `${RECORDS_KEY}-angel-v1`;
const TOP = 5;
const NAME_LENGTH = 16;

const isRecord = (entry) =>
  typeof entry?.name === "string" &&
  Number.isSafeInteger(entry.score) &&
  entry.score >= 0;

export function readTotalRecords(storage, scope = "endless") {
  try {
    const stored = storage.getItem(`${TOTAL_RECORDS_KEY}:${scope}`);
    if (stored === null) return readRecords(storage, scope);
    const records = JSON.parse(stored);
    if (!Array.isArray(records)) return [];
    return records
      .filter(isRecord)
      .sort((a, b) => b.score - a.score)
      .slice(0, TOP);
  } catch {
    return [];
  }
}

// result: { score (sum), skate, angel, distance }.
export function writeTotalRecord(storage, name, result, scope = "endless") {
  if (!isRecord({ name, score: result?.score }))
    throw new Error(STRINGS.result.saveFailed);
  const entry = {
    name: name.trim().slice(0, NAME_LENGTH) || STRINGS.result.defaultName,
    score: result.score,
    skate: result.skate ?? result.score,
    angel: result.angel ?? 0,
    distance: result.distance,
  };
  const records = [...readTotalRecords(storage, scope), entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP);
  storage.setItem(`${TOTAL_RECORDS_KEY}:${scope}`, JSON.stringify(records));
  return records;
}
