// Shared helpers for the UI audit: headless launch, virtual clock, bot driver, PNG decode, contrast maths.
const zlib = require("node:zlib");
const {
  chromium,
} = require("/Users/gerorawert/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core");

const BASE = "http://127.0.0.1:4173/skate-3d/";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = __dirname + "/out";
const VIEWPORTS = {
  desk: { width: 1440, height: 900 },
  land: { width: 844, height: 390, touch: true },
  phone: { width: 390, height: 844, touch: true },
};
// iPhone 14 class device: 390x844 pt on a 6.06 inch diagonal.
const MM_PER_PX_PHONE = (6.06 * 25.4) / Math.hypot(390, 844);

function virtualClock(seed) {
  let callbacks = [],
    time = 0,
    state = seed >>> 0;
  Object.defineProperty(performance, "now", { value: () => time });
  // Seeded Math.random keeps bot runs repeatable.
  Math.random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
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
  window.virtualTime = () => time;
}

async function installDriver(page) {
  await page.evaluate(async () => {
    const { planJump } = await import("./tools/course-driver.mjs");
    const sim = await import("./simulation.mjs");
    window.inspect = (await import("./game.js")).inspectGame;
    // Read handle on the live run (runtime only, nothing on disk changes).
    const originalTick = sim.Run.prototype.tick;
    sim.Run.prototype.tick = function (dt) {
      window.__run = this;
      return originalTick.call(this, dt);
    };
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
    window.releaseBotKeys = () => {
      if (held) release(held);
      held = "";
    };
  });
}

async function launch() {
  return chromium.launch({
    headless: true,
    executablePath: CHROME,
    args: ["--enable-webgl", "--ignore-gpu-blocklist", "--use-angle=metal"],
  });
}

async function openGame(browser, viewportName, options = {}) {
  const viewport = VIEWPORTS[viewportName] || viewportName;
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    hasTouch: Boolean(viewport.touch),
    isMobile: Boolean(viewport.touch),
    reducedMotion: options.reducedMotion ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.addInitScript(virtualClock, options.seed ?? 7);
  await page.goto(BASE + "?v=ui-audit", { waitUntil: "networkidle" });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await installDriver(page);
  await page.evaluate(() => advanceFrames(20));
  return { context, page, errors, viewport };
}

function decodePng(buffer) {
  let position = 8,
    width = 0,
    height = 0,
    colorType = 0;
  const chunks = [];
  while (position < buffer.length) {
    const length = buffer.readUInt32BE(position);
    const type = buffer.toString("ascii", position + 4, position + 8);
    const data = buffer.subarray(position + 8, position + 8 + length);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
      if (data[8] !== 8 || ![2, 6].includes(colorType) || data[12] !== 0)
        throw new Error("Unsupported PNG layout");
    } else if (type === "IDAT") chunks.push(data);
    position += 12 + length;
  }
  const channels = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(chunks));
  const stride = width * channels;
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const source = y * (stride + 1) + 1,
      current = y * stride,
      previous = current - stride;
    for (let x = 0; x < stride; x++) {
      const left = x >= channels ? pixels[current + x - channels] : 0;
      const up = y ? pixels[previous + x] : 0;
      const upLeft = y && x >= channels ? pixels[previous + x - channels] : 0;
      let predictor = 0;
      if (filter === 1) predictor = left;
      else if (filter === 2) predictor = up;
      else if (filter === 3) predictor = (left + up) >> 1;
      else if (filter === 4) {
        const estimate = left + up - upLeft;
        const dl = Math.abs(estimate - left),
          du = Math.abs(estimate - up),
          dul = Math.abs(estimate - upLeft);
        predictor = dl <= du && dl <= dul ? left : du <= dul ? up : upLeft;
      }
      pixels[current + x] = (raw[source + x] + predictor) & 255;
    }
  }
  return { width, height, channels, pixels };
}

const channelLuminance = (value) => {
  const scaled = value / 255;
  return scaled <= 0.04045
    ? scaled / 12.92
    : Math.pow((scaled + 0.055) / 1.055, 2.4);
};
const luminance = ([r, g, b]) =>
  0.2126 * channelLuminance(r) +
  0.7152 * channelLuminance(g) +
  0.0722 * channelLuminance(b);
function contrast(first, second) {
  const a = luminance(first),
    b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
const blend = (foreground, background, alpha) =>
  foreground.map((value, i) => value * alpha + background[i] * (1 - alpha));
function parseColor(text) {
  const match = text.match(/rgba?\(([^)]+)\)/);
  if (!match) return { rgb: [0, 0, 0], alpha: 1 };
  const parts = match[1].split(/[ ,/]+/).map(Number);
  return { rgb: parts.slice(0, 3), alpha: parts[3] ?? 1 };
}
function hexColor(hex) {
  const clean = hex.replace("#", "");
  const full =
    clean.length <= 4 ? [...clean].map((c) => c + c).join("") : clean;
  const value = (i) => parseInt(full.slice(i, i + 2), 16);
  return {
    rgb: [value(0), value(2), value(4)],
    alpha: full.length === 8 ? value(6) / 255 : 1,
  };
}

// Contrast of a text colour against the real pixels inside the given rects of a text-free screenshot.
function contrastOverPixels(image, rects, color, opacity) {
  const ratios = [];
  const alpha = color.alpha * opacity;
  let sum = [0, 0, 0],
    count = 0;
  for (const rect of rects) {
    const x0 = Math.max(0, Math.floor(rect.x)),
      x1 = Math.min(image.width, Math.ceil(rect.x + rect.w));
    const y0 = Math.max(0, Math.floor(rect.y)),
      y1 = Math.min(image.height, Math.ceil(rect.y + rect.h));
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const offset = (y * image.width + x) * image.channels;
        const pixel = [
          image.pixels[offset],
          image.pixels[offset + 1],
          image.pixels[offset + 2],
        ];
        ratios.push(contrast(blend(color.rgb, pixel, alpha), pixel));
        sum = sum.map((value, i) => value + pixel[i]);
        count++;
      }
  }
  if (!count) return null;
  ratios.sort((a, b) => a - b);
  const at = (q) =>
    ratios[Math.min(ratios.length - 1, Math.floor(q * ratios.length))];
  const mean = sum.map((value) => Math.round(value / count));
  return {
    median: at(0.5),
    p10: at(0.1),
    min: ratios[0],
    meanBackground: mean,
    pixels: count,
  };
}

module.exports = {
  BASE,
  OUT,
  VIEWPORTS,
  MM_PER_PX_PHONE,
  launch,
  openGame,
  decodePng,
  contrast,
  blend,
  parseColor,
  hexColor,
  luminance,
  contrastOverPixels,
};
