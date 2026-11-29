// Smoke test + onboarding timing: how long until the first forced jump, death and end screen with no input,
// and how far the QA bot gets per viewport/seed (needed to reach city and Egypt for sampling).
const { launch, openGame } = require("./lib.cjs");

(async () => {
  const browser = await launch();
  try {
    // 1) No-input run: first forced decision.
    for (const seed of [7, 11, 23, 42, 99]) {
      const { context, page } = await openGame(browser, "desk", { seed });
      await page.click("#start");
      const result = await page.evaluate(() => {
        let leftPlatformAt = null,
          crashAt = null,
          overAt = null,
          frames = 0;
        const firstEdge = inspect().surfaces[0];
        while (frames < 600) {
          advanceFrames(1);
          frames++;
          const r = inspect();
          if (leftPlatformAt === null && r.support === null)
            leftPlatformAt = r.time;
          if (crashAt === null && r.state === "crashing")
            crashAt = { time: r.time, frames };
          if (r.state === "over") {
            overAt = frames;
            break;
          }
        }
        return {
          firstPlatform: firstEdge,
          leftPlatformAt,
          crashAt,
          overAtFrames: overAt,
          overAtSeconds: overAt / 60,
          endTitle: document.getElementById("end-title").textContent,
          endReason: document.getElementById("end-reason").textContent,
          finalScore: document.getElementById("final-score").textContent,
          focus: document.activeElement?.id,
        };
      });
      console.log("no-input seed", seed, JSON.stringify(result));
      await context.close();
    }
    // 2) Bot reach per viewport.
    for (const name of ["desk", "land", "phone"]) {
      for (const seed of [7, 11, 23]) {
        const { context, page, errors } = await openGame(browser, name, {
          seed,
        });
        await page.click("#start");
        const log = await page.evaluate(() => {
          const levels = {};
          for (let i = 0; i < 4200; i += 6) {
            rideCourse(6);
            const r = inspect();
            if (!(r.level in levels))
              levels[r.level] = { time: +r.time.toFixed(1), score: r.score };
            if (r.state !== "playing")
              return { levels, died: +r.time.toFixed(1), score: r.score };
          }
          const r = inspect();
          return { levels, alive: +r.time.toFixed(1), score: r.score };
        });
        console.log(
          name,
          "seed",
          seed,
          JSON.stringify(log),
          errors.length ? errors : "",
        );
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
