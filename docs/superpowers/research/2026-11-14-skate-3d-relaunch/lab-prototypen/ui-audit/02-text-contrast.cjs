// Measures computed font size and real contrast (text colour vs. the pixels behind it) for every visible
// text node in each state and viewport. Background pixels come from a second screenshot with text hidden.
const fs = require("node:fs");
const path = require("node:path");
const {
  launch,
  openGame,
  decodePng,
  parseColor,
  contrastOverPixels,
  OUT,
} = require("./lib.cjs");

const SHOTS = path.join(OUT, "shots");
fs.mkdirSync(SHOTS, { recursive: true });

function installProbes() {
  const style = document.createElement("style");
  style.id = "audit-hide-text";
  style.textContent =
    "*,*::before,*::after{color:transparent!important;text-shadow:none!important;caret-color:transparent!important}::placeholder{color:transparent!important}";
  // A style sheet only honours `disabled` once it is attached.
  document.head.append(style);
  style.disabled = true;
  window.__hideText = (on) => {
    style.disabled = !on;
  };
  const describe = (el) => {
    const own = (node) =>
      node.tagName.toLowerCase() +
      (node.classList.length ? "." + [...node.classList].join(".") : "") +
      (node.dataset.action ? `[action=${node.dataset.action}]` : "") +
      (node.dataset.mode ? `[mode=${node.dataset.mode}]` : "");
    if (el.id) return "#" + el.id;
    const anchor = el.parentElement?.closest("[id]");
    const parent = el.parentElement;
    const parentBit = parent && parent !== anchor ? own(parent) + " > " : "";
    return (anchor ? "#" + anchor.id + " " : "") + parentBit + own(el);
  };
  window.__collectText = () => {
    const modal = [...document.querySelectorAll(".modal-layer")].find(
      (layer) => !layer.hidden,
    );
    const root = modal || document.body;
    const rows = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const push = (el, text, rects, color, extra = {}) => {
      const cs = getComputedStyle(el);
      let opacity = 1;
      for (let node = el; node; node = node.parentElement)
        opacity *= parseFloat(getComputedStyle(node).opacity);
      if (opacity < 0.05) return;
      const scroller = el.closest(".dialog");
      const clip = scroller
        ? scroller.getBoundingClientRect()
        : { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
      const clipped = rects
        .map((r) => {
          const x = Math.max(r.left, clip.left, 0),
            y = Math.max(r.top, clip.top, 0);
          const right = Math.min(r.right, clip.right, innerWidth),
            bottom = Math.min(r.bottom, clip.bottom, innerHeight);
          return { x, y, w: right - x, h: bottom - y };
        })
        .filter((r) => r.w > 0.5 && r.h > 0.5);
      if (!clipped.length) return;
      const full = rects.reduce(
        (box, r) => ({
          left: Math.min(box.left, r.left),
          top: Math.min(box.top, r.top),
          right: Math.max(box.right, r.right),
          bottom: Math.max(box.bottom, r.bottom),
        }),
        { left: 1e9, top: 1e9, right: -1e9, bottom: -1e9 },
      );
      rows.push({
        key: describe(el),
        text: text.slice(0, 60),
        fontSize: parseFloat(cs.fontSize),
        family: cs.fontFamily.split(",")[0].replace(/['"]/g, ""),
        weight: cs.fontWeight,
        letterSpacing: cs.letterSpacing,
        lineHeight: cs.lineHeight,
        color: color || cs.color,
        opacity: +opacity.toFixed(3),
        shadow: cs.textShadow !== "none",
        disabled: Boolean(el.closest("button:disabled")),
        box: [full.left, full.top, full.right, full.bottom].map((v) =>
          Math.round(v),
        ),
        offscreen:
          full.left < -0.5 ||
          full.top < -0.5 ||
          full.right > innerWidth + 0.5 ||
          full.bottom > innerHeight + 0.5,
        rects: clipped,
        ...extra,
      });
    };
    for (let node; (node = walker.nextNode());) {
      const text = node.textContent.replace(/\s+/g, " ").trim();
      if (!text) continue;
      const el = node.parentElement;
      if (!el || el.closest("script,style,noscript,[hidden]")) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()].filter(
        (r) => r.width > 0 && r.height > 0,
      );
      if (rects.length) push(el, text, rects, null);
    }
    for (const input of root.querySelectorAll("input")) {
      if (input.closest("[hidden]") || !input.getClientRects().length) continue;
      const box = input.getBoundingClientRect();
      const inner = {
        left: box.left + 13,
        top: box.top + 13,
        right: box.left + 110,
        bottom: box.bottom - 13,
        width: 97,
        height: box.height - 26,
      };
      if (!input.value)
        push(
          input,
          "[placeholder] " + input.placeholder,
          [inner],
          getComputedStyle(input, "::placeholder").color,
          { pseudo: true },
        );
    }
    return rows;
  };
}

async function sample(page, viewportName, state, results, shotLabel) {
  // CSS transitions and the banner animation run on real time (0.18 s / 0.4 s).
  await page.waitForTimeout(460);
  const rows = await page.evaluate(() => window.__collectText());
  if (shotLabel)
    await page.screenshot({
      path: path.join(SHOTS, `${viewportName}-${shotLabel}.png`),
    });
  await page.evaluate(() => window.__hideText(true));
  const image = decodePng(await page.screenshot());
  await page.evaluate(() => window.__hideText(false));
  for (const row of rows) {
    const measured = contrastOverPixels(
      image,
      row.rects,
      parseColor(row.color),
      row.opacity,
    );
    if (!measured) continue;
    delete row.rects;
    results.push({ viewport: viewportName, state, ...row, ...measured });
  }
  return rows.length;
}

async function sampleHelp(page, viewportName, results) {
  await page.click("#help-toggle");
  for (let step = 0; step < 40; step++) {
    await sample(
      page,
      viewportName,
      "help",
      results,
      step < 3 ? `help-${step}` : null,
    );
    const done = await page.evaluate(() => {
      const dialog = document.querySelector(".help-dialog");
      const before = dialog.scrollTop;
      dialog.scrollTop += dialog.clientHeight - 70;
      return dialog.scrollTop === before;
    });
    if (done) break;
  }
  await page.click("#help-close");
}

async function pauseSample(page, viewport, viewportName, state, results, shot) {
  if (viewport.touch) await page.click("#pause");
  else await page.keyboard.press("KeyP");
  await sample(page, viewportName, state, results, shot);
  await page.click("#resume");
}

async function runViewport(browser, viewportName, results) {
  const { context, page, errors, viewport } = await openGame(
    browser,
    viewportName,
    { seed: 7 },
  );
  await page.evaluate(installProbes);
  await sample(page, viewportName, "intro", results, "intro");
  await sampleHelp(page, viewportName, results);

  await page.click("#start");
  await page.evaluate(() => advanceFrames(40));
  await page.waitForTimeout(800);
  await sample(page, viewportName, "play-jungle", results, "play-start");

  const levelNames = ["jungle", "city", "egypt"];
  const taken = { 0: 1, 1: 0, 2: 0 },
    paused = new Set(),
    qualityTaken = { 0: 0, 1: 0, 2: 0 },
    coachSeen = new Set();
  let lastSampleTime = 0.7,
    lastLevel = 0;
  for (let step = 0; step < 2400; step++) {
    await page.evaluate(() => rideCourse(3));
    const info = await page.evaluate(() => {
      const r = inspect();
      return {
        state: r.state,
        time: r.time,
        level: r.level,
        quality: document.getElementById("quality").textContent,
        coach: document.getElementById("coach").hidden
          ? ""
          : document.getElementById("coach").textContent,
        banner: !document.getElementById("level-banner").hidden,
        phase: document.getElementById("level-progress").dataset.phase,
      };
    });
    if (info.state !== "playing") break;
    const level = info.level;
    const state = "play-" + levelNames[level];
    const changed = level !== lastLevel;
    lastLevel = level;
    const wantQuality = info.quality && qualityTaken[level] < 3;
    const wantCoach = info.coach && !coachSeen.has(level + info.coach);
    const interval = info.time - lastSampleTime >= 1.6 && taken[level] < 9;
    const bannerShot = info.banner && info.time - lastSampleTime > 0.5;
    if (changed || wantQuality || wantCoach || interval || bannerShot) {
      if (wantQuality) qualityTaken[level]++;
      if (info.coach) coachSeen.add(level + info.coach);
      taken[level]++;
      lastSampleTime = info.time;
      const label =
        taken[level] <= 4 || bannerShot
          ? `play-${levelNames[level]}-${String(taken[level]).padStart(2, "0")}`
          : null;
      await sample(page, viewportName, state, results, label);
    }
    if (!paused.has(level) && taken[level] >= 3) {
      paused.add(level);
      await pauseSample(
        page,
        viewport,
        viewportName,
        "paused-" + levelNames[level],
        results,
        "paused-" + levelNames[level],
      );
    }
    if (level === 2 && taken[2] >= 9) break;
  }
  console.log(viewportName, "samples per level", JSON.stringify(taken));

  // Let the rider fall: crash HUD, then the end screen in Egypt colours.
  await page.evaluate(() => {
    releaseBotKeys();
    for (let i = 0; i < 900 && inspect().state === "playing"; i++)
      advanceFrames(1);
    advanceFrames(20);
  });
  await sample(page, viewportName, "crash", results, "crash");
  await page.evaluate(() => {
    for (let i = 0; i < 300 && inspect().state !== "over"; i++)
      advanceFrames(1);
  });
  await sample(page, viewportName, "end-egypt", results, "end-egypt");
  await page.click("#open-entry");
  await sample(
    page,
    viewportName,
    "end-egypt-entry",
    results,
    "end-egypt-entry",
  );
  if (errors.length) console.log(viewportName, "ERRORS", errors);
  await context.close();

  // First-timer path: no input, death in the jungle after 1.6 s.
  const second = await openGame(browser, viewportName, { seed: 7 });
  await second.page.evaluate(installProbes);
  await second.page.click("#start");
  await second.page.evaluate(() => {
    for (let i = 0; i < 600 && inspect().state !== "over"; i++)
      advanceFrames(1);
  });
  await sample(second.page, viewportName, "end-jungle", results, "end-jungle");
  await second.page.click("#open-entry");
  await second.page.fill("#name", "Testfahrerin");
  await second.page.click("#entry button[type=submit]");
  await sample(
    second.page,
    viewportName,
    "end-jungle-saved",
    results,
    "end-jungle-saved",
  );
  await second.context.close();
}

(async () => {
  const browser = await launch();
  const results = [];
  try {
    for (const name of process.argv[2]
      ? process.argv[2].split(",")
      : ["desk", "land", "phone"])
      await runViewport(browser, name, results);
  } finally {
    await browser.close();
  }
  const target = path.join(
    OUT,
    `text-contrast${process.argv[2] ? "-" + process.argv[2] : ""}.json`,
  );
  fs.writeFileSync(target, JSON.stringify(results));
  console.log("rows", results.length, "->", target);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
