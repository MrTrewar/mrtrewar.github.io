// Trick bots over whole runs: landing results, trick aborts the player did not cause, airtime
// share and longest grind (section 11). A bail or sketchy landing of a bot that let go in time is
// "unverschuldet": the rules or the course broke the trick, not the player.
// Phase 5 part 2: the same bots with a take-off error of σ 120 ms count how often SPECIAL starts
// per stage (520 m) they ride; goal at least one per stage in the median of all their runs.
import { TEMPO } from "../../sim/constants.mjs";
import { BOTS, runTrickBot } from "./trick-bots.mjs";
import { dispersedSeeds, markdownTable, mean, quantile } from "./stats.mjs";

export const SPECIAL_SIGMA = 120;

const specialsPerStage = ({ run, specialStarts }) =>
  specialStarts / Math.max(run.distance / TEMPO.stageLength, 1e-9);

function measureSpecials(seeds, seconds) {
  const perBot = Object.keys(BOTS).map((name) => {
    const runs = dispersedSeeds(seeds).map((seed) =>
      runTrickBot(name, seed, seconds, SPECIAL_SIGMA),
    );
    return { name, runs, rates: runs.map(specialsPerStage) };
  });
  const rows = perBot.map(({ name, runs, rates }) => [
    name,
    quantile(runs.map(({ run }) => run.time), 0.5).toFixed(1),
    mean(runs.map(({ specialStarts }) => specialStarts)).toFixed(2),
    quantile(rates, 0.5).toFixed(2),
    `${Math.round((100 * rates.filter((rate) => rate > 0).length) / rates.length)} %`,
  ]);
  return { median: quantile(perBot.flatMap(({ rates }) => rates), 0.5), rows };
}

export function measureTricks({ seeds, seconds }) {
  const rows = [];
  let trickFlights = 0;
  let unprovoked = 0;
  const airShares = [];
  const longest = [];
  for (const name of Object.keys(BOTS)) {
    const runs = dispersedSeeds(seeds).map((seed) => runTrickBot(name, seed, seconds));
    const flights = runs.flatMap((result) => result.flights);
    const count = (quality) => flights.filter((flight) => flight.quality === quality).length;
    const aborts = count("bail") + count("sketchy");
    trickFlights += flights.length;
    unprovoked += aborts;
    for (const { run } of runs) {
      airShares.push(run.stats.airTime / run.time);
      longest.push(run.stats.longestGrind);
    }
    const reached = mean(runs.map(({ run }) => run.stage + 1));
    rows.push([
      name,
      flights.length,
      count("perfect"),
      count("clean"),
      count("sketchy"),
      count("bail"),
      runs.filter(({ run }) => run.dead).length,
      Math.round(mean(runs.map(({ run }) => run.score))),
      Math.round(mean(runs.map(({ run }) => run.stats.specials))),
      reached.toFixed(1),
    ]);
  }
  const specials = measureSpecials(seeds, seconds);
  return {
    id: "tricks",
    metrics: {
      specialPerStageSigma120: specials.median,
      unprovokedTrickAbortShare: trickFlights ? unprovoked / trickFlights : NaN,
      airtimeShare: quantile(airShares, 0.5),
      longestGrindS: quantile(longest, 0.5),
    },
    markdown: [
      `### Trick-Bots (${seeds} Seeds, ${seconds} s, loslassen 0,18 s vor der geplanten Landung)`,
      markdownTable(
        ["Bot", "Trick-Flüge", "Perfect", "Clean", "Sketchy", "Bail", "Stürze", "Score Ø", "Specials Ø", "Etappe Ø"],
        rows,
      ),
      `SPECIAL mit Absprung-Streuung σ ${SPECIAL_SIGMA} ms (${seeds} Seeds je Bot): Starts je gefahrener Etappe (520 m).`,
      markdownTable(
        ["Bot", "Überleben Median s", "SPECIAL Ø je Lauf", "SPECIAL je Etappe Median", "Läufe mit SPECIAL"],
        specials.rows,
      ),
    ].join("\n\n"),
  };
}
