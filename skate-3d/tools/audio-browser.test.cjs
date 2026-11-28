// Sound in the browser (spec 9, phase 6), under Chrome's real autoplay rule (gesture required).
// An instrumented AudioContext counts contexts and started sources independently of the game:
// no context and no source before the first gesture; START opens the music; pause, a hidden tab,
// a crash and the end of the angel section leave no source running; flow stage and SPECIAL pick
// the voices at the next bar; the headphone filter is closed on the start screen; both volume
// sliders act on the mix and are stored; sound off stays off after a reload.
// node skate-3d/tools/audio-browser.test.cjs   (server on 4173 or TEST_URL)
const assert = require("node:assert/strict");
const puppeteer = require(process.env.PUPPETEER_MODULE || "puppeteer-core");
const {
  audio,
  chrome,
  frames,
  open,
  probe,
  wait,
} = require("./browser/audio-helpers.cjs");

const SETTINGS_KEY = "jungle-ride:ride-v5:settings";

async function noSoundBeforeGesture(page, checks) {
  await wait(page, 1200);
  await frames(page, 120);
  const counted = await probe(page);
  assert.equal(counted.contexts, 0, "no AudioContext before a gesture");
  assert.equal(counted.starts, 0, "no source before a gesture");
  assert.equal((await audio(page)).context, null);
  checks.push(
    "no AudioContext and no source in 2 s on the start screen without a gesture",
  );
}

async function menuFilterThenRun(page, checks) {
  await page.click("#settings-open");
  await wait(page, 700);
  const menu = await audio(page);
  assert.equal(menu.context, "running");
  assert.equal(menu.scene, "menu");
  assert.equal(menu.music.playing, true);
  assert.equal(menu.music.voices.length, 3);
  assert.ok(
    menu.music.cutoff <= 800,
    `headphone filter closed: ${menu.music.cutoff} Hz`,
  );
  await page.keyboard.press("Escape");
  await page.click("#start");
  // The menu mix gives way at the next bar line (1.5 s at 160 bpm).
  await wait(page, 1800);
  const ride = await audio(page);
  assert.equal(ride.scene, "ride");
  assert.equal(ride.music.song, "jungle");
  assert.deepEqual(
    ride.music.voices,
    ["drums", "bass"],
    "cruise: bass and drums",
  );
  assert.ok(ride.music.cutoff > 8000, `filter opens: ${ride.music.cutoff} Hz`);
  assert.ok(
    ride.activeByGroup.loops >= 5,
    "wind, roll, grind, scrape and the grind tone",
  );
  const counted = await probe(page);
  assert.equal(counted.early.contexts + counted.early.starts, 0);
  assert.ok(counted.live > 0);
  checks.push(
    `start screen after a gesture: 3 voices behind a ${menu.music.cutoff} Hz filter; START opens it (${ride.music.cutoff} Hz), cruise plays bass + drums`,
  );
}

async function flowStages(page, checks) {
  const voices = async (flow, special) => {
    await page.evaluate(
      ({ flow, special }) => {
        game.run.flow.value = flow;
        game.run.flow.special = special;
      },
      { flow, special },
    );
    await frames(page, 1);
    // Up to one bar (1.5 s at 160 bpm) plus the look-ahead.
    await wait(page, 1800);
    return (await audio(page)).music;
  };
  const flow = await voices(50, 0);
  assert.deepEqual(flow.voices, ["drums", "bass", "pad"]);
  const fire = await voices(90, 0);
  assert.equal(fire.voices.length, 4);
  assert.equal(fire.octave, 0);
  const special = await voices(90, 6);
  assert.equal(special.octave, 1, "SPECIAL lifts the melody");
  await voices(0, 0);
  checks.push(
    "flow 50 → 3 voices, fire → 4, SPECIAL → melody an octave up, each at the next bar",
  );
}

// After a halt everything ends within the fade; after a crash the crash sound (0.76 s) rings out.
async function silentAfter(page, label, ms = 600) {
  await wait(page, ms);
  const facts = await audio(page);
  const counted = await probe(page);
  assert.equal(
    facts.active,
    0,
    `${label}: tracked sources ${JSON.stringify(facts.activeByGroup)}`,
  );
  assert.equal(counted.live, 0, `${label}: sources still running in the page`);
  assert.equal(facts.music.playing, false, `${label}: music stopped`);
}

async function pauseAndHiddenTab(page, checks) {
  await page.keyboard.press("p");
  await frames(page, 2);
  await silentAfter(page, "pause");
  await page.keyboard.press("p");
  await frames(page, 120);
  await wait(page, 500);
  assert.equal(
    (await audio(page)).music.playing,
    true,
    "music back after the 3-2-1",
  );
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    Object.defineProperty(document, "visibilityState", {
      value: "hidden",
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await silentAfter(page, "hidden tab");
  assert.equal((await audio(page)).context, "suspended");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: false,
      configurable: true,
    });
    Object.defineProperty(document, "visibilityState", {
      value: "visible",
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.keyboard.press("p");
  await frames(page, 120);
  await wait(page, 500);
  const back = await audio(page);
  assert.equal(back.context, "running", "the next key resumes the context");
  assert.equal(back.music.playing, true);
  checks.push(
    "pause and a hidden tab: 0 sources after 0.6 s, context suspended; P resumes after the 3-2-1",
  );
}

async function crashIsSilent(page, checks) {
  await page.evaluate(() =>
    until((session) => session.state !== "playing", 4000),
  );
  assert.match(await page.evaluate(() => game.state), /crashing|over/);
  await frames(page, 60);
  await silentAfter(page, "crash", 1400);
  checks.push(
    "crash (?angel=off): crash sound rings out, then 0 sources, no music on the card",
  );
}

async function angelSection(browser, errors, checks) {
  const page = await open(browser, errors, "?seed=3892833116");
  await page.click("#start");
  await wait(page, 300);
  await page.evaluate(() =>
    until((session) => session.state !== "playing", 4000),
  );
  await frames(page, 30);
  await wait(page, 300);
  const rising = await audio(page);
  assert.equal(rising.music.playing, false, "no music in the transition");
  await page.evaluate(() => until((session) => session.state === "angel", 400));
  await frames(page, 30);
  await wait(page, 600);
  const before = await probe(page);
  const shooter = await audio(page);
  assert.equal(shooter.music.song, "angel");
  assert.equal(shooter.music.voices.length, 3);
  await frames(page, 60);
  await wait(page, 200);
  assert.ok(
    (await probe(page)).starts > before.starts,
    "fire and arm strokes sound",
  );
  await page.evaluate(() => until((session) => session.state === "over", 3600));
  assert.equal(await page.evaluate(() => game.state), "over");
  await silentAfter(page, "angel end", 1400);
  await page.close();
  checks.push(
    "angel: silent transition, own piece in the shooter (3 voices), 0 sources on the card",
  );
}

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
  await page.evaluate(async () => (await import("./app/session.mjs")).audio.play("gate"));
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

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chrome,
    args: [
      "--autoplay-policy=user-gesture-required",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--use-angle=metal",
    ],
  });
  const errors = [];
  const checks = [];
  try {
    const page = await open(browser, errors);
    await noSoundBeforeGesture(page, checks);
    await menuFilterThenRun(page, checks);
    await flowStages(page, checks);
    await pauseAndHiddenTab(page, checks);
    await crashIsSilent(page, checks);
    await page.close();
    await angelSection(browser, errors, checks);
    await volumesStored(browser, errors, checks);
    assert.deepEqual(errors, []);
    for (const check of checks) process.stdout.write(`ok  ${check}\n`);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  process.stderr.write(`${error.stack}\n`);
  process.exit(1);
});
