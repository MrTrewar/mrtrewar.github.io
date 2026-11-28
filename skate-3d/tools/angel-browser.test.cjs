// Angel section in the browser (spec 16): crash → transition → shooter → hit → card with the sum;
// crash → skip → next run within 1.5 s; pause; touch skip, touch restart and relative finger drag.
// node skate-3d/tools/angel-browser.test.cjs   (server on 4173 or TEST_URL)
const assert = require("node:assert/strict");
const puppeteer = require(process.env.PUPPETEER_MODULE || "puppeteer-core");
const base = process.env.TEST_URL || "http://127.0.0.1:4173/skate-3d/";
const chrome =
  process.env.CHROME_PATH ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const { virtualClock, tutorialSeen } = require("./browser/side-helpers.cjs");
const { powerChecks } = require("./browser/angel-power-check.cjs");

async function open(browser, viewport, errors) {
  const page = await browser.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
  });
  await page.setViewport(viewport);
  await page.evaluateOnNewDocument(virtualClock);await page.evaluateOnNewDocument(tutorialSeen);
  await page.goto(base + "?seed=3892833116", { waitUntil: "networkidle0" });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(async () => {
    window.inspect = (await import("./app/main.mjs")).inspectGame;
    window.until = (test, limit) => {
      for (let i = 0; i < limit && !test(inspect()); i++) advanceFrames(1);
      return inspect();
    };
    advanceFrames(10);
  });
  return page;
}

// Rides without input until the crash; returns the frame of the crash event.
const rideToCrash = (page) =>
  page.evaluate(() => until((r) => r.state !== "playing", 3000).state);
const frames = (page, count) => page.evaluate((n) => advanceFrames(n), count);
const facts = (page) => page.evaluate(() => inspect());

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chrome,
    args: ["--enable-webgl", "--ignore-gpu-blocklist"],
  });
  const errors = [],
    checks = [];
  try {
    const page = await open(
      browser,
      { width: 1440, height: 900, deviceScaleFactor: 1 },
      errors,
    );
    await page.click("#start");
    assert.equal(await rideToCrash(page), "crashing");
    await frames(page, 6);
    assert.equal(
      await page.$eval("#end", (e) => e.hidden),
      true,
      "no card during the transition",
    );
    await page.keyboard.press("Space");
    assert.equal((await facts(page)).state, "crashing", "no skip before 0.4 s");
    await frames(page, 6);
    assert.equal(
      await page.$eval(
        "#angel-skip",
        (e) => !e.hidden && e.textContent.includes("ÜBERSPRINGEN"),
      ),
      true,
    );
    checks.push(
      "no card and no skip before 0.4 s",
      "skip hint from i18n during the transition",
    );
    await frames(page, 45);
    const rising = await facts(page);
    assert.equal(rising.angel.posed, true);
    assert.equal(rising.angel.switched, false);
    await frames(page, 50);
    const dissolving = await facts(page);
    assert.equal(dissolving.angel.switched, true);
    assert.equal(dissolving.state, "crashing");
    assert.ok(
      dissolving.angel.field.height >= 24 && dissolving.angel.field.width >= 18,
      JSON.stringify(dissolving.angel.field),
    );
    await frames(page, 40);
    const flying = await facts(page);
    assert.equal(flying.state, "angel");
    assert.equal(flying.angel.step, "shooter");
    assert.equal(
      await page.$eval("#hud", (e) => e.hidden),
      true,
      "skate HUD hidden over the angel sky",
    );
    checks.push("rise, dissolve and shooter at 2.2 s");
    // Keys fly: D right, W up; fire runs by itself.
    await page.keyboard.down("d");
    await frames(page, 18);
    await page.keyboard.up("d");
    await page.keyboard.down("w");
    await frames(page, 12);
    await page.keyboard.up("w");
    const moved = await facts(page);
    assert.ok(
      moved.angel.x > 2 && moved.angel.y > flying.angel.y + 1.5,
      JSON.stringify([
        flying.angel.x,
        flying.angel.y,
        moved.angel.x,
        moved.angel.y,
      ]),
    );
    await page.keyboard.press("p");
    const paused = await facts(page);
    await frames(page, 30);
    assert.equal(paused.state, "paused");
    assert.equal((await facts(page)).angel.time, paused.angel.time);
    await page.keyboard.press("p");
    // Phase 4 part 2: the angel section also goes on after the 3-2-1 (3 × 0.6 s).
    assert.equal((await facts(page)).state, "paused");
    await frames(page, 110);
    assert.equal((await facts(page)).state, "angel");
    assert.ok(
      moved.renderCalls > 0 && moved.renderCalls <= 90,
      `draw calls ${moved.renderCalls}`,
    );
    checks.push(
      "WASD moves the angel",
      "pause holds the shooter",
      "draw calls within budget",
    );
    checks.push(...(await powerChecks(page)));
    // No more input: the angel is hit (two shield layers first), the card follows 0.8 s later.
    const hit = await page.evaluate(() => until((r) => r.angel.over, 60 * 120));
    assert.equal(hit.angel.over, true);
    assert.equal(hit.state, "angel");
    assert.ok(
      hit.angel.kills > 0 && hit.angel.score > 0,
      JSON.stringify(hit.angel),
    );
    await frames(page, 30);
    assert.equal(
      await page.$eval("#end", (e) => e.hidden),
      true,
      "hit effect first",
    );
    await frames(page, 25);
    const over = await facts(page);
    assert.equal(over.state, "over");
    assert.equal(await page.$eval("#end", (e) => e.hidden), false);
    const result = over.finalResult;
    assert.equal(result.score, result.skate + result.angel);
    assert.equal(result.angel, hit.angel.score);
    assert.equal(
      await page.$eval("#final-score", (e) => Number(e.textContent)),
      result.score,
    );
    const line = await page.$eval("#angel-result", (e) => e.textContent);
    assert.ok(
      line.includes(String(result.skate)) &&
        line.includes(String(result.angel)),
      line,
    );
    await page.screenshot({
      path: "/tmp/jungle-angel-card.jpg",
      type: "jpeg",
      quality: 80,
    });
    await page.click("#open-entry");
    await page.type("#name", "Engel");
    await page.keyboard.press("Enter");
    const stored = await page.evaluate(
      async () =>
        (await import("./meta/records.mjs")).readTotalRecords(localStorage)[0],
    );
    assert.deepEqual(
      [stored.name, stored.score, stored.skate, stored.angel],
      ["Engel", result.score, result.skate, result.angel],
    );
    checks.push(
      "hit ends the section, card after the hit effect",
      "card and records show skate + angel",
    );
    // Skip: Space every frame from the crash on → card, then the next run, within 1.5 s.
    await page.click("#retry");
    const skip = await page.evaluate(() => {
      const tap = () => {
        window.dispatchEvent(
          new KeyboardEvent("keydown", { code: "Space", bubbles: true }),
        );
        window.dispatchEvent(
          new KeyboardEvent("keyup", { code: "Space", bubbles: true }),
        );
      };
      let crashed = null,
        skipped = null,
        line = "";
      for (let i = 0; i < 3000; i++) {
        const r = inspect();
        if (crashed === null && r.state === "crashing") crashed = i;
        if (crashed !== null && skipped === null && r.state === "over") {
          skipped = i;
          line = document.querySelector("#angel-result").textContent;
        }
        if (crashed !== null && r.state === "playing")
          return {
            skip: (skipped - crashed) / 60,
            next: (i - crashed) / 60,
            line,
            angel: r.angel.step,
          };
        if (crashed !== null) tap();
        advanceFrames(1);
      }
      return null;
    });
    assert.ok(
      skip && skip.skip >= 0.4 && skip.next <= 1.5,
      JSON.stringify(skip),
    );
    assert.ok(skip.line.includes("übersprungen"), skip.line);
    assert.equal(skip.angel, null);
    console.log("Skip", JSON.stringify(skip));
    checks.push("crash → skip → next run within 1.5 s");
    await page.close();

    // Phone: tap on the hint skips, tap on the card restarts, a finger drags the angel relative.
    const phone = await open(
      browser,
      {
        width: 390,
        height: 844,
        deviceScaleFactor: 1,
        isMobile: true,
        hasTouch: true,
      },
      errors,
    );
    await phone.tap("#start");
    assert.equal(await rideToCrash(phone), "crashing");
    await frames(phone, 30);
    await phone.tap("#angel-skip");
    assert.equal((await facts(phone)).state, "over");
    await phone.tap("#end-title");
    assert.equal((await facts(phone)).state, "playing");
    checks.push("touch: tap skips, tap on the card restarts");
    assert.equal(await rideToCrash(phone), "crashing");
    await phone.evaluate(() => until((r) => r.state === "angel", 300));
    const before = await facts(phone);
    await phone.touchscreen.touchStart(200, 700);
    for (let step = 1; step <= 6; step++) {
      await phone.touchscreen.touchMove(200 + step * 10, 700 - step * 6);
      await frames(phone, 2);
    }
    await frames(phone, 6);
    const dragged = await facts(phone);
    await phone.touchscreen.touchEnd();
    assert.ok(
      dragged.angel.x - before.angel.x > 2 &&
        dragged.angel.y > before.angel.y + 1,
      JSON.stringify([
        before.angel.x,
        before.angel.y,
        dragged.angel.x,
        dragged.angel.y,
      ]),
    );
    assert.equal(
      await phone.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    await phone.screenshot({
      path: "/tmp/jungle-angel-phone.jpg",
      type: "jpeg",
      quality: 80,
    });
    checks.push("touch: finger drag moves the angel relative");
    await phone.close();
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ result: "PASS", checks }, null, 2));
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
