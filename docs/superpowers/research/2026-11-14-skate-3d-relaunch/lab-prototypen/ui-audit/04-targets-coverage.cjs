// (A) Size, spacing and thumb-reach of every interactive control per state on the phone viewports.
// (B) During a bot run: how much of the viewport and of the zone ahead of the rider the HUD/controls cover,
//     which UI boxes collide with the rider, with upcoming landing surfaces and with each other.
const fs = require("node:fs");
const path = require("node:path");
const { launch, openGame, OUT, MM_PER_PX_PHONE } = require("./lib.cjs");

const SHOTS = path.join(OUT, "shots");
fs.mkdirSync(SHOTS, { recursive: true });
const RIDER_HEIGHT = 3.2, // metres, measured from desk-02-start.png (136 px at 42.9 px/m)
  RIDER_HALF = 1.3,
  TILT = 32 / Math.hypot(32, 5.2);

function installProbes() {
  window.__targets = () => {
    const modal = [...document.querySelectorAll(".modal-layer")].find(
      (layer) => !layer.hidden,
    );
    const root = modal || document.body;
    const clipBox = modal
      ? modal.querySelector(".dialog").getBoundingClientRect()
      : { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    const items = [];
    for (const el of root.querySelectorAll("button,a[href],input")) {
      if (el.closest("[hidden]") || !el.getClientRects().length) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden") continue;
      const r = el.getBoundingClientRect();
      items.push({
        name:
          (el.id ? "#" + el.id : "") ||
          (el.dataset.action ? "touch:" + el.dataset.action : "") ||
          (el.dataset.mode ? "mode:" + el.dataset.mode : "") ||
          (el.dataset.deck ? "deck:" + el.dataset.deck : "") ||
          el.textContent.trim().slice(0, 18) ||
          el.className,
        label: el.textContent.replace(/\s+/g, " ").trim().slice(0, 24),
        x: r.left,
        y: r.top,
        w: r.width,
        h: r.height,
        disabled: el.disabled || false,
        belowFold:
          r.bottom > Math.min(clipBox.bottom, innerHeight) + 0.5 ||
          r.top < Math.max(clipBox.top, 0) - 0.5,
      });
    }
    return {
      items,
      viewport: [innerWidth, innerHeight],
      dialog: modal
        ? (() => {
            const d = modal.querySelector(".dialog");
            return {
              clientHeight: d.clientHeight,
              scrollHeight: d.scrollHeight,
              top: d.getBoundingClientRect().top,
            };
          })()
        : null,
    };
  };
  window.__uiBoxes = () => {
    const boxes = [];
    const add = (name, el, kind) => {
      if (!el || el.closest("[hidden]") || !el.getClientRects().length) return;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      boxes.push({ name, kind, x: r.left, y: r.top, w: r.width, h: r.height });
    };
    const id = (name) => document.getElementById(name);
    add("hud", id("hud"), "panel");
    add("biome", id("biome"), "text");
    add("run-challenge", id("run-challenge"), "text");
    add("ghost-label", id("ghost-label"), "text");
    add("level-progress", id("level-progress"), "panel");
    add("coach", id("coach"), "panel");
    if (id("trick").classList.contains("visible") && id("trick").textContent)
      add("trick", id("trick"), "text");
    if (id("quality").textContent) add("quality", id("quality"), "text");
    add("level-banner", id("level-banner"), "panel");
    add("wordmark", document.querySelector(".wordmark"), "text");
    add("sound", id("sound"), "panel");
    add("pause", id("pause"), "panel");
    for (const button of document.querySelectorAll("[data-action]"))
      add("touch:" + button.dataset.action, button, "panel");
    document
      .querySelectorAll(".footer>span")
      .forEach((span, i) => add("footer" + i, span, "text"));
    const r = inspect();
    return {
      boxes,
      game: {
        time: r.time,
        speed: r.speed,
        level: r.level,
        viewWidth: r.viewWidth,
        lookAhead: r.lookAhead,
        pixelWidth: r.pixelWidth,
        riderScreenX: r.riderScreenX,
        x: r.x,
        y: r.y,
        distance: r.distance,
        support: r.support,
        lastSurfaceY: window.__run ? window.__run.lastSurfaceY : 0,
        surfaces: r.surfaces.map((s) => ({
          id: s.id,
          at: s.at,
          y: s.y,
          length: s.length,
          optional: Boolean(s.optional),
          type: s.type,
        })),
      },
    };
  };
  window.__debugOverlay = (rects) => {
    document.querySelectorAll(".audit-debug").forEach((el) => el.remove());
    for (const rect of rects || []) {
      const el = document.createElement("div");
      el.className = "audit-debug";
      el.style.cssText = `position:fixed;left:${rect.x}px;top:${rect.y}px;width:${rect.w}px;height:${rect.h}px;outline:2px solid ${rect.color};z-index:99;pointer-events:none`;
      document.body.append(el);
    }
  };
}

const intersect = (a, b) => {
  const x = Math.max(a.x, b.x),
    y = Math.max(a.y, b.y);
  const w = Math.min(a.x + a.w, b.x + b.w) - x,
    h = Math.min(a.y + a.h, b.y + b.h) - y;
  return w > 0 && h > 0 ? w * h : 0;
};
const gap = (a, b) => {
  const dx = Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w));
  const dy = Math.max(0, Math.max(a.y, b.y) - Math.min(a.y + a.h, b.y + b.h));
  return Math.hypot(dx, dy);
};

function unionArea(rects, width, height, clip) {
  const zone = clip || { x: 0, y: 0, w: width, h: height };
  const mask = new Uint8Array(width * height);
  for (const r of rects) {
    const x0 = Math.max(0, Math.floor(Math.max(r.x, zone.x))),
      x1 = Math.min(width, Math.ceil(Math.min(r.x + r.w, zone.x + zone.w)));
    const y0 = Math.max(0, Math.floor(Math.max(r.y, zone.y))),
      y1 = Math.min(height, Math.ceil(Math.min(r.y + r.h, zone.y + zone.h)));
    for (let y = y0; y < y1; y++)
      mask.fill(1, y * width + x0, y * width + Math.max(x0, x1));
  }
  let count = 0;
  for (let i = 0; i < mask.length; i++) count += mask[i];
  return count;
}

function geometry(game, width, height) {
  const ppm = width / game.viewWidth;
  const pixel = game.viewWidth / game.pixelWidth;
  const lookZ = game.viewWidth / 2 - game.lookAhead - game.x;
  const lookY = Math.round((1.1 + game.lastSurfaceY * 0.45) / pixel) * pixel;
  const sx = (worldZ) => width / 2 - (worldZ - lookZ) * ppm;
  const sy = (worldY) => height / 2 - (worldY - lookY) * TILT * ppm;
  const riderX = sx(-game.x);
  const rider = {
    x: riderX - RIDER_HALF * ppm,
    y: sy(game.y + RIDER_HEIGHT),
    w: 2 * RIDER_HALF * ppm,
    h: RIDER_HEIGHT * TILT * ppm,
  };
  const strips = [];
  for (const surface of game.surfaces) {
    const centre = game.distance - surface.at;
    const left = sx(centre + surface.length / 2),
      right = sx(centre - surface.length / 2);
    if (right < 0 || left > width) continue;
    const strip = {
      id: surface.id,
      optional: surface.optional,
      current: surface.id === game.support,
      ahead: left > riderX,
      x: Math.max(0, left),
      y: sy(surface.y + RIDER_HEIGHT),
      w: Math.min(width, right) - Math.max(0, left),
      h: RIDER_HEIGHT * TILT * ppm + 6,
      edgeX: left,
      edgeY: sy(surface.y),
    };
    strips.push(strip);
  }
  const relevant = strips.filter((s) => s.x + s.w > riderX);
  const top = Math.max(0, Math.min(rider.y, ...relevant.map((s) => s.y)));
  const bottom = Math.min(
    height,
    Math.max(rider.y + rider.h, ...relevant.map((s) => s.y + s.h)) + 0.6 * ppm,
  );
  const zone = { x: riderX, y: top, w: width - riderX, h: bottom - top };
  const next = strips
    .filter((s) => s.ahead && !s.optional)
    .sort((a, b) => a.edgeX - b.edgeX)[0];
  return {
    ppm,
    riderX,
    rider,
    strips,
    zone,
    next,
    checkX: game.riderScreenX * width,
  };
}

async function measureTargets(page, state, viewportName, out) {
  const data = await page.evaluate(() => window.__targets());
  const [width, height] = data.viewport;
  for (const item of data.items) {
    const others = data.items.filter((o) => o !== item);
    const nearest = others
      .map((o) => ({ name: o.name, gap: gap(item, o) }))
      .sort((a, b) => a.gap - b.gap)[0];
    const cx = item.x + item.w / 2,
      cy = item.y + item.h / 2;
    const cornerLeft = Math.hypot(cx, height - cy),
      cornerRight = Math.hypot(width - cx, height - cy);
    out.push({
      viewport: viewportName,
      state,
      name: item.name,
      label: item.label,
      w: +item.w.toFixed(1),
      h: +item.h.toFixed(1),
      x: Math.round(item.x),
      y: Math.round(item.y),
      nearestGap: nearest ? +nearest.gap.toFixed(1) : null,
      nearest: nearest?.name,
      fromBottomEdge: Math.round(height - (item.y + item.h)),
      fromSideEdge: Math.round(Math.min(item.x, width - item.x - item.w)),
      cornerPx: Math.round(Math.min(cornerLeft, cornerRight)),
      cornerMm: +(Math.min(cornerLeft, cornerRight) * MM_PER_PX_PHONE).toFixed(
        0,
      ),
      rightCornerMm: +(cornerRight * MM_PER_PX_PHONE).toFixed(0),
      disabled: item.disabled,
      belowFold: item.belowFold,
      dialog: data.dialog,
    });
  }
}

async function runViewport(browser, viewportName, targets, coverage) {
  const { context, page, viewport } = await openGame(browser, viewportName, {
    seed: 7,
  });
  await page.evaluate(installProbes);
  const { width, height } = viewport;
  await measureTargets(page, "intro", viewportName, targets);
  await page.click("#help-toggle");
  await measureTargets(page, "help", viewportName, targets);
  await page.click("#help-close");
  await page.click("#start");
  await page.evaluate(() => advanceFrames(30));
  await measureTargets(page, "playing", viewportName, targets);
  if (viewport.touch) await page.click("#pause");
  else await page.keyboard.press("KeyP");
  await measureTargets(page, "paused", viewportName, targets);
  await page.click("#resume");

  const frames = [];
  const debugAt = [1.5, 9, 21, 30];
  for (let step = 0; step < 600; step++) {
    await page.evaluate(() => rideCourse(4));
    const snapshot = await page.evaluate(() => window.__uiBoxes());
    if (inspectState(snapshot) !== "ok") break;
    const geo = geometry(snapshot.game, width, height);
    frames.push({ ...snapshot, geo });
    if (debugAt.length && snapshot.game.time >= debugAt[0]) {
      const label = debugAt.shift();
      await page.evaluate(
        (rects) => window.__debugOverlay(rects),
        [
          { ...geo.zone, color: "#ff00ff" },
          { ...geo.rider, color: "#00ffff" },
          ...geo.strips.map((s) => ({
            ...s,
            color: s.ahead ? "#ffff00" : "#ffffff",
          })),
        ],
      );
      await page.waitForTimeout(300);
      await page.screenshot({
        path: path.join(SHOTS, `${viewportName}-debug-zone-${label}s.png`),
      });
      await page.evaluate(() => window.__debugOverlay([]));
    }
    if (snapshot.game.time > 36) break;
  }

  // Aggregate coverage.
  const area = width * height;
  const stats = {
    viewport: viewportName,
    frames: frames.length,
    seconds: frames.at(-1).game.time,
    projectionErrorPx: Math.max(
      ...frames.map((f) => Math.abs(f.geo.riderX - f.geo.checkX)),
    ),
  };
  const mean = (values) =>
    values.reduce((a, b) => a + b, 0) / (values.length || 1);
  const pct = (value) => +(value * 100).toFixed(1);
  const all = frames.map((f) => unionArea(f.boxes, width, height) / area);
  const panels = frames.map(
    (f) =>
      unionArea(
        f.boxes.filter((b) => b.kind === "panel"),
        width,
        height,
      ) / area,
  );
  const zone = frames.map(
    (f) =>
      unionArea(f.boxes, width, height, f.geo.zone) /
      Math.max(1, f.geo.zone.w * f.geo.zone.h),
  );
  const zoneShare = frames.map((f) => (f.geo.zone.w * f.geo.zone.h) / area);
  stats.viewportCoverageAll = {
    mean: pct(mean(all)),
    max: pct(Math.max(...all)),
  };
  stats.viewportCoveragePanels = {
    mean: pct(mean(panels)),
    max: pct(Math.max(...panels)),
  };
  stats.aheadZoneCoverage = {
    mean: pct(mean(zone)),
    max: pct(Math.max(...zone)),
  };
  stats.aheadZoneShareOfViewport = pct(mean(zoneShare));
  stats.riderHeightPx = {
    start: +(RIDER_HEIGHT * TILT * frames[0].geo.ppm).toFixed(0),
    end: +(RIDER_HEIGHT * TILT * frames.at(-1).geo.ppm).toFixed(0),
  };
  stats.pxPerMetre = {
    start: +frames[0].geo.ppm.toFixed(1),
    end: +frames.at(-1).geo.ppm.toFixed(1),
  };
  stats.riderScreenX = {
    start: pct(frames[0].game.riderScreenX),
    end: pct(frames.at(-1).game.riderScreenX),
  };
  stats.lookAheadSeconds = {
    start: +(frames[0].game.lookAhead / frames[0].game.speed).toFixed(2),
    end: +(frames.at(-1).game.lookAhead / frames.at(-1).game.speed).toFixed(2),
  };
  stats.zoneHeightPx = {
    mean: Math.round(mean(frames.map((f) => f.geo.zone.h))),
    viewport: height,
  };

  const names = [...new Set(frames.flatMap((f) => f.boxes.map((b) => b.name)))];
  stats.elements = names.map((name) => {
    const present = frames.filter((f) => f.boxes.some((b) => b.name === name));
    const box = (f) => f.boxes.find((b) => b.name === name);
    const focal = (f) =>
      f.geo.next
        ? {
            x: Math.min(width, Math.max(0, f.geo.next.edgeX)),
            y: f.geo.next.edgeY,
          }
        : { x: f.geo.riderX, y: f.geo.rider.y };
    const centre = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
    return {
      name,
      visiblePct: pct(present.length / frames.length),
      rect: (() => {
        const b = box(present[Math.floor(present.length / 2)]);
        return [b.x, b.y, b.w, b.h].map(Math.round).join(",");
      })(),
      areaPct: pct(mean(present.map((f) => (box(f).w * box(f).h) / area))),
      overRiderPct: pct(
        present.filter((f) => intersect(box(f), f.geo.rider) > 0).length /
          frames.length,
      ),
      overLandingPct: pct(
        present.filter((f) =>
          f.geo.strips.some((s) => s.ahead && intersect(box(f), s) > 0),
        ).length / frames.length,
      ),
      overNextLandingPct: pct(
        present.filter((f) => f.geo.next && intersect(box(f), f.geo.next) > 0)
          .length / frames.length,
      ),
      inAheadZonePct: pct(
        present.filter((f) => intersect(box(f), f.geo.zone) > 0).length /
          frames.length,
      ),
      eyeTravelFromLandingPx: Math.round(
        mean(
          present.map((f) =>
            Math.hypot(
              centre(box(f)).x - focal(f).x,
              centre(box(f)).y - focal(f).y,
            ),
          ),
        ),
      ),
      eyeTravelFromRiderPx: Math.round(
        mean(
          present.map((f) =>
            Math.hypot(
              centre(box(f)).x - f.geo.riderX,
              centre(box(f)).y - (f.geo.rider.y + f.geo.rider.h / 2),
            ),
          ),
        ),
      ),
    };
  });
  const collisions = new Map();
  for (const f of frames)
    for (let i = 0; i < f.boxes.length; i++)
      for (let j = i + 1; j < f.boxes.length; j++) {
        const overlap = intersect(f.boxes[i], f.boxes[j]);
        if (!overlap) continue;
        const key = f.boxes[i].name + " x " + f.boxes[j].name;
        const entry = collisions.get(key) || { frames: 0, max: 0 };
        entry.frames++;
        entry.max = Math.max(entry.max, Math.round(overlap));
        collisions.set(key, entry);
      }
  stats.uiCollisions = [...collisions.entries()].map(([pair, entry]) => ({
    pair,
    framesPct: pct(entry.frames / frames.length),
    maxOverlapPx2: entry.max,
  }));
  // HUD layout shift: x position of the multiplier while the score gains digits.
  stats.hudWidth = {
    min: Math.round(
      Math.min(...frames.map((f) => f.boxes.find((b) => b.name === "hud").w)),
    ),
    max: Math.round(
      Math.max(...frames.map((f) => f.boxes.find((b) => b.name === "hud").w)),
    ),
  };
  coverage.push(stats);

  // End screen targets.
  await page.evaluate(() => {
    releaseBotKeys();
    for (let i = 0; i < 1500 && inspect().state !== "over"; i++)
      advanceFrames(1);
  });
  await measureTargets(page, "end", viewportName, targets);
  await page.click("#open-entry");
  await measureTargets(page, "end-entry", viewportName, targets);
  await context.close();
}
const inspectState = (snapshot) => (snapshot.game.time > 0 ? "ok" : "ok");

(async () => {
  const browser = await launch();
  const targets = [],
    coverage = [];
  try {
    for (const name of ["desk", "land", "phone"])
      await runViewport(browser, name, targets, coverage);
  } finally {
    await browser.close();
  }
  fs.writeFileSync(
    path.join(OUT, "targets.json"),
    JSON.stringify(targets, null, 1),
  );
  fs.writeFileSync(
    path.join(OUT, "coverage.json"),
    JSON.stringify(coverage, null, 1),
  );
  console.log("== TARGETS ==");
  for (const t of targets)
    console.log(
      [
        t.viewport,
        t.state,
        t.name,
        `${t.w}x${t.h}`,
        `@${t.x},${t.y}`,
        `gap ${t.nearestGap} to ${t.nearest}`,
        `bottom ${t.fromBottomEdge}`,
        `side ${t.fromSideEdge}`,
        `corner ${t.cornerPx}px/${t.cornerMm}mm`,
        `rightCorner ${t.rightCornerMm}mm`,
        t.disabled ? "disabled" : "",
        t.belowFold ? "BELOW-FOLD" : "",
      ].join("\t"),
    );
  console.log("== COVERAGE ==");
  for (const c of coverage) {
    const { elements, uiCollisions, ...rest } = c;
    console.log(JSON.stringify(rest));
    for (const e of elements) console.log("  ", JSON.stringify(e));
    for (const u of uiCollisions)
      console.log("   collision", JSON.stringify(u));
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
