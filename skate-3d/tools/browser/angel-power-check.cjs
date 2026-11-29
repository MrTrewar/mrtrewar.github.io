// Power-ups in the browser (phase 6 round 2, user 2026-11-28: earlier, more, also shields): the
// first one is on the field within 5 s of the shooter, and a collected one is named in a callout,
// shows as a chip under the score and, for the shield, counts its layers. Used by
// tools/angel-browser.test.cjs; needs `inspect`, `until` and `advanceFrames` in the page.
const assert = require("node:assert/strict");

// Collects `kind` at once and reads what the screen says two frames later.
const collect = (page, kind) =>
  page.evaluate(async (pickupKind) => {
    const { flight } = await import("./app/angel-flow.mjs");
    flight.run.collect({ kind: pickupKind });
    advanceFrames(2);
    const chip = document.querySelector(
      `.angel-chip[data-kind="${pickupKind}"]`,
    );
    return {
      callout: document.querySelector("#angel-callout").textContent,
      chipShown: Boolean(chip) && !chip.hidden,
      chip: chip?.querySelector(".angel-chip-value").textContent ?? "",
      shield: inspect().angel.power.shield,
      drawn: inspect().angel.drawnMeshes,
    };
  }, kind);

async function powerChecks(page) {
  const early = await page.evaluate(() =>
    until(
      ({ angel }) =>
        angel.over ||
        angel.pickups.length > 0 ||
        angel.power.rate + angel.power.spread > 0,
      60 * 6,
    ),
  );
  assert.ok(
    !early.angel.over && early.angel.time <= 5,
    `first power-up by ${early.angel.time} s`,
  );
  const first = await collect(page, "shield");
  assert.match(first.callout, /SCHILD 1\/3/);
  assert.deepEqual(
    [first.chipShown, first.chip, first.shield],
    [true, "1/3", 1],
  );
  const second = await collect(page, "shield");
  assert.deepEqual([second.chip, second.shield], ["2/3", 2]);
  assert.ok(second.drawn > 0, "rings are drawn");
  const timed = await collect(page, "pierce");
  assert.match(timed.callout, /DURCHSCHLAG · 8 s/);
  assert.deepEqual([timed.chipShown, timed.chip], [true, "8 s"]);
  return [
    "first power-up on the field within 5 s",
    "a collected power-up is named and shows as a chip, shields count their layers",
  ];
}

module.exports = { powerChecks };
