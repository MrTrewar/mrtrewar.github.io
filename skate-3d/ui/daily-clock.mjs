// Countdown of the daily line (spec 12): the small print of the TAGESLINE button counts down to
// the next UTC day. The times come from meta/daily.mjs.
import { $ } from "../app/dom.mjs";
import { countdownParts, dayOf, untilNextDay } from "../meta/daily.mjs";
import { t } from "./i18n.mjs";

const shown = { second: -1, day: dayOf(new Date()) };

// Every frame; writes once per second. True when a new UTC day has begun since the last call.
export function updateDailyClock() {
  const second = Math.floor(Date.now() / 1000);
  if (second === shown.second) return false;
  shown.second = second;
  const now = new Date(second * 1000);
  $("daily-countdown").textContent = t(
    "intro.dailyHint",
    countdownParts(untilNextDay(now)),
  );
  const day = dayOf(now);
  const changed = day !== shown.day;
  shown.day = day;
  return changed;
}
