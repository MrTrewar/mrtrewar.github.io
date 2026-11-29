// Local top 5 per scope (endless or one daily course). ride-v5 has its own keys; the records of
// side-jungle-v4 stay untouched under their old key.
import { STRINGS } from "../i18n/strings.de.mjs";
import { RULESET } from "./constants.mjs";

export const RECORDS_KEY = `jungle-ride-3d-${RULESET}`;
const TOP = 5;
const NAME_LENGTH = 16;

const isRecord = (entry) =>
  typeof entry?.name === "string" &&
  Number.isSafeInteger(entry.score) &&
  entry.score >= 0;

export function readRecords(storage, scope = "endless") {
  try {
    const records = JSON.parse(
      storage.getItem(`${RECORDS_KEY}:${scope}`) || "[]",
    );
    if (!Array.isArray(records)) return [];
    return records
      .filter(isRecord)
      .sort((a, b) => b.score - a.score)
      .slice(0, TOP);
  } catch {
    return [];
  }
}

export function writeRecord(storage, name, result, scope = "endless") {
  if (!isRecord({ name, score: result?.score }))
    throw new Error("Kein abgeschlossener Run.");
  const entry = {
    name: name.trim().slice(0, NAME_LENGTH) || STRINGS.result.defaultName,
    score: result.score,
    distance: result.distance,
  };
  const records = [...readRecords(storage, scope), entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP);
  storage.setItem(`${RECORDS_KEY}:${scope}`, JSON.stringify(records));
  return records;
}
