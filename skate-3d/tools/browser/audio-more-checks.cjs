// Further checks of audio-browser.test.cjs: the volume sliders reach the mix and are stored,
// sound off stays off after a reload (phase 6), and every new run plays another piece of its
// world (round 2 of 2026-11-28).
const assert = require("node:assert/strict");
const { audio, frames, open, probe, wait } = require("./audio-helpers.cjs");

const SETTINGS_KEY = "jungle-ride:ride-v5:settings";

async function volumesStored(browser, errors, checks) {
  const page = await open(browser, errors);
  await page.click("#settings-open");
  await wait(page, 300);
  for (const [name, value] of [
    ["music", 30],
    ["effects", 40],
  ])
    await page.evaluate(
      ({ name, value }) => {
        const range = document.getElementById(`set-${name}`);
        range.value = String(value);
        range.dispatchEvent(new Event("input", { bubbles: true }));
      },
      { name, value },
    );
  // Chrome only updates a gain while sound flows through it: a long effect keeps the bus busy.
  await page.evaluate(async () =>
    (await import("./app/session.mjs")).audio.play("gate"),
  );
  await wait(page, 300);
  const facts = await audio(page);
  assert.equal(facts.volumes.music, 0.3);
  assert.equal(facts.volumes.effects, 0.4);
  assert.ok(
    Math.abs(facts.gains.music - 0.3 * 0.45) < 0.01,
    `music gain ${facts.gains.music}`,
  );
  assert.ok(
    Math.abs(facts.gains.effects - 0.4 * 0.9) < 0.01,
    `effects gain ${facts.gains.effects}`,
  );
  assert.equal(
    await page.$eval("#set-music", (e) => e.disabled),
    false,
    "music slider unlocked",
  );
  await page.click("#set-sound");
  await wait(page, 500);
  const off = await audio(page);
  assert.equal(off.enabled, false);
  assert.equal(off.active, 0);
  assert.equal(await page.$eval("#set-music", (e) => e.disabled), true);
  const stored = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    SETTINGS_KEY,
  );
  assert.deepEqual(
    [stored.sound, stored.music, stored.effects],
    [false, 30, 40],
  );
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.click("#start");
  await new Promise((resolve) => setTimeout(resolve, 500));
  assert.equal(
    (await probe(page)).contexts,
    0,
    "sound off: no context after a reload and START",
  );
  await page.close();
  checks.push(
    "music 30 % / effects 40 % reach the mix and are stored; sound off stays off after a reload",
  );
}

// Rides without input into the crash (?angel=off), waits for the card and starts again.
async function nextRun(page) {
  await page.evaluate(() => until((session) => session.state === "over", 6000));
  assert.equal(await page.evaluate(() => game.state), "over");
  await frames(page, 60);
  await page.keyboard.press("Enter");
  await frames(page, 20);
  await wait(page, 700);
  assert.equal(await page.evaluate(() => game.state), "playing");
  return (await audio(page)).music.song;
}

async function piecesRotate(browser, errors, checks) {
  const page = await open(browser, errors);
  await page.click("#start");
  await wait(page, 700);
  const heard = [(await audio(page)).music.song];
  for (let run = 0; run < 3; run++) heard.push(await nextRun(page));
  for (const song of heard) assert.match(song, /^jungle/, heard.join(" "));
  for (let index = 1; index < heard.length; index++)
    assert.notEqual(heard[index], heard[index - 1], heard.join(" "));
  assert.equal(new Set(heard).size, 3, `all three pieces: ${heard.join(" ")}`);
  await page.close();
  checks.push(
    "four runs in a row: another piece of the jungle each time, all three heard",
  );
}

module.exports = { piecesRotate, volumesStored };
