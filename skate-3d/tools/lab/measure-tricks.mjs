// Trick bots over whole runs: landing results, trick aborts the player did not cause, airtime
// share and longest grind (section 11). A bail or sketchy landing of a bot that let go in time is
// "unverschuldet": the rules or the course broke the trick, not the player.
import { BOTS, runTrickBot } from "./trick-bots.mjs";
import { dispersedSeeds, markdownTable, mean, quantile } from "./stats.mjs";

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
  return {
    id: "tricks",
    metrics: {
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
    ].join("\n\n"),
  };
}
