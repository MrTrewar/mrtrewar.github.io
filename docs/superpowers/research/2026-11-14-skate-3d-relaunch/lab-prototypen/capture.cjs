// QA capture for the review: drives the real game with a virtual clock and saves screenshots.
const path = require("node:path");
const {
  chromium,
} = require("/Users/gerorawert/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core");

const base = "http://127.0.0.1:4173/skate-3d/";
const out = process.argv[2];
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

function virtualClock() {
  let callbacks = [],
    time = 0;
  Object.defineProperty(performance, "now", { value: () => time });
  window.requestAnimationFrame = (fn) => {
    callbacks.push(fn);
    return callbacks.length;
  };
  window.advanceFrames = (count) => {
    for (let i = 0; i < count; i++) {
      time += 1000 / 60;
      const frame = callbacks;
      callbacks = [];
      frame.forEach((fn) => fn(time));
    }
  };
}

async function installDriver(page) {
  await page.evaluate(async () => {
    const { planJump } = await import("./tools/course-driver.mjs");
    window.inspect = (await import("./game.js")).inspectGame;
    let held = "";
    const press = (code) =>
      window.dispatchEvent(
        new KeyboardEvent("keydown", { code, bubbles: true }),
      );
    const release = (code) =>
      window.dispatchEvent(new KeyboardEvent("keyup", { code, bubbles: true }));
    window.rideCourse = (frames, wild = true) => {
      for (let i = 0; i < frames; i++) {
        const r = inspect();
        if (r.state !== "playing") break;
        const support = r.surfaces.find((e) => e.id === r.support);
        if (support && planJump(r, wild)?.jump) {
          press("Space");
          release("Space");
        }
        const error = -r.x,
          threshold = 0.13;
        const nextKey =
          error > threshold ? "KeyD" : error < -threshold ? "KeyA" : "";
        if (held !== nextKey) {
          if (held) release(held);
          if (nextKey) press(nextKey);
          held = nextKey;
        }
        advanceFrames(1);
      }
    };
  });
}

async function session(browser, viewport, name, plan) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    hasTouch: Boolean(viewport.touch),
    isMobile: Boolean(viewport.touch),
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.addInitScript(virtualClock);
  await page.goto(base + "?v=review", { waitUntil: "networkidle" });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await installDriver(page);
  await page.evaluate(() => advanceFrames(20));
  const shot = async (label) => {
    await page.screenshot({ path: path.join(out, `${name}-${label}.png`) });
  };
  const inspect = () => page.evaluate(() => window.inspect());
  await plan({ page, shot, inspect });
  if (errors.length) console.log(name, "ERRORS", errors);
  await context.close();
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: chrome,
    args: ["--enable-webgl", "--ignore-gpu-blocklist", "--use-angle=metal"],
  });
  try {
    await session(
      browser,
      { width: 1440, height: 900 },
      "desk",
      async ({ page, shot, inspect }) => {
        await shot("01-intro");
        await page.click("#start");
        await page.evaluate(() => advanceFrames(40));
        await page.waitForTimeout(900); // vignette CSS transition runs on real time
        await shot("02-start");
        let grind = false,
          air = false,
          precision = false,
          fork = false;
        const seenLevels = new Set(),
          specials = new Set();
        const stats = [];
        for (let i = 0; i < 900; i++) {
          await page.evaluate(() => rideCourse(6));
          const r = await inspect();
          if (r.state !== "playing") {
            console.log("desk run ended", r.state, r.time, r.score);
            break;
          }
          if (
            !air &&
            r.trick &&
            r.jumpTime > 0.3 &&
            r.jumpTime < 0.5 &&
            r.time > 3
          ) {
            await shot("03-air");
            air = true;
          }
          if (!grind && r.rail && r.particles > 8) {
            await shot("04-grind");
            grind = true;
          }
          if (
            !precision &&
            r.time > 6 &&
            (await page.$eval(
              "#coach",
              (e) => !e.hidden && e.textContent.includes("KURZES ZIEL"),
            ))
          ) {
            await shot("05-precision");
            precision = true;
          }
          if (
            !fork &&
            r.time > 6 &&
            (await page.$eval(
              "#coach",
              (e) => !e.hidden && e.textContent.includes("ROUTE"),
            ))
          ) {
            await shot("06-fork");
            fork = true;
          }
          if (r.time > 19 && r.time < 19.2) await shot("07-maxspeed");
          if (!seenLevels.has(r.level)) {
            seenLevels.add(r.level);
            stats.push({
              level: r.level,
              time: r.time.toFixed(1),
              score: r.score,
              speed: r.speed.toFixed(1),
              renderCalls: r.renderCalls,
            });
          }
          if (r.level === 1 && !specials.has("city") && r.time > 0) {
            await page.evaluate(() => rideCourse(150));
            await shot("08-city");
            specials.add("city");
          }
          if (
            r.level === 1 &&
            specials.has("city") &&
            !specials.has("city-grind") &&
            r.rail &&
            r.particles > 8
          ) {
            await shot("09-city-grind");
            specials.add("city-grind");
          }
          if (r.level === 2 && !specials.has("egypt")) {
            await page.evaluate(() => rideCourse(150));
            await shot("10-egypt");
            specials.add("egypt");
          }
          if (
            r.level === 2 &&
            specials.has("egypt") &&
            !specials.has("egypt-air") &&
            r.trick &&
            r.jumpTime > 0.35 &&
            r.jumpTime < 0.55
          ) {
            await shot("11-egypt-air");
            specials.add("egypt-air");
            break;
          }
          for (const id of ["superman", "christair", "backflip"]) {
            if (
              r.trick === id &&
              r.jumpTime > 0.35 &&
              r.jumpTime < 0.6 &&
              !specials.has(id)
            ) {
              await shot("12-special-" + id);
              specials.add(id);
            }
          }
        }
        console.log("desk level stats", JSON.stringify(stats));
        const end = await inspect();
        console.log(
          "desk final",
          JSON.stringify({
            time: end.time,
            score: end.score,
            speed: end.speed,
            renderCalls: end.renderCalls,
            pixelWidth: end.pixelWidth,
            viewWidth: end.viewWidth,
          }),
        );
        // Let the run crash to capture the explosion and the end screen.
        await page.evaluate(() => {
          for (let i = 0; i < 900 && inspect().state === "playing"; i++)
            advanceFrames(1);
          advanceFrames(14);
        });
        await shot("13-crash");
        await page.evaluate(() => advanceFrames(40));
        await shot("14-crash-chain");
        await page.evaluate(() => advanceFrames(130));
        await page.waitForTimeout(300);
        await shot("15-end");
        await page.click("#back-menu");
        await page.click("#help-toggle");
        await page.waitForTimeout(200);
        await shot("16-help");
      },
    );

    await session(
      browser,
      { width: 390, height: 844, touch: true },
      "phone",
      async ({ page, shot, inspect }) => {
        await shot("01-intro");
        await page.click("#start");
        await page.evaluate(() => advanceFrames(40));
        await page.waitForTimeout(900);
        await shot("02-start");
        let air = false,
          grind = false;
        for (let i = 0; i < 300; i++) {
          await page.evaluate(() => rideCourse(6));
          const r = await inspect();
          if (r.state !== "playing") break;
          if (
            !air &&
            r.trick &&
            r.jumpTime > 0.3 &&
            r.jumpTime < 0.5 &&
            r.time > 4
          ) {
            await shot("03-air");
            air = true;
          }
          if (!grind && r.rail && r.particles > 8) {
            await shot("04-grind");
            grind = true;
          }
          if (r.time > 16) {
            await shot("05-fast");
            break;
          }
        }
      },
    );

    await session(
      browser,
      { width: 844, height: 390, touch: true },
      "land",
      async ({ page, shot, inspect }) => {
        await shot("01-intro");
        await page.click("#start");
        await page.evaluate(() => advanceFrames(40));
        await page.waitForTimeout(900);
        await shot("02-start");
        for (let i = 0; i < 300; i++) {
          await page.evaluate(() => rideCourse(6));
          const r = await inspect();
          if (r.state !== "playing") break;
          if (r.time > 12 && r.trick && r.jumpTime > 0.3) {
            await shot("03-air");
            break;
          }
        }
      },
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
