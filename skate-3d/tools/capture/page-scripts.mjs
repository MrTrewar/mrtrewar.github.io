// Functions in this file are serialised and run inside the game page.

// Fixed seed for Math.random, virtual clock and no CSS motion: same input, same pixels. The wall
// clock (Date) starts at noon UTC of a fixed day and runs with the virtual clock, so the daily
// line and its countdown are the same in every capture; window.setWallClock(ms) moves it.
export function deterministicPage(seed) {
  let state = seed >>> 0;
  Math.random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
  let callbacks = [];
  let now = 0;
  Object.defineProperty(performance, "now", { value: () => now });
  const RealDate = Date;
  let wallStart = RealDate.UTC(2026, 10, 28, 12);
  window.Date = class extends RealDate {
    constructor(...parts) {
      super(...(parts.length ? parts : [wallStart + now]));
    }
    static now() {
      return wallStart + now;
    }
  };
  window.setWallClock = (milliseconds) => {
    wallStart = milliseconds - now;
  };
  window.requestAnimationFrame = (callback) => {
    callbacks.push(callback);
    return callbacks.length;
  };
  window.advanceFrames = (count) => {
    for (let frame = 0; frame < count; frame++) {
      now += 1000 / 60;
      const due = callbacks;
      callbacks = [];
      due.forEach((callback) => callback(now));
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent =
      "*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}";
    document.head.append(style);
  });
}

// Installs window.rideUntil: a bot that jumps by course geometry and taps a kickflip three frames
// after every take-off, so air captures show a trick (ride-v5: no push or brake).
// window.holdKey/releaseKey press game keys for captures of tricks.
export async function installDriver(entryPath) {
  const { planJump } = await import("./tools/course-driver.mjs");
  const game = await import(entryPath);
  window.inspect = game.inspectGame;
  const press = (code) =>
    window.dispatchEvent(new KeyboardEvent("keydown", { code, bubbles: true }));
  const release = (code) =>
    window.dispatchEvent(new KeyboardEvent("keyup", { code, bubbles: true }));
  window.holdKey = press;
  window.releaseKey = release;
  window.releaseBot = () => {};
  let flipIn = -1;
  window.rideUntil = (conditionSource, maxFrames) => {
    const condition = new Function("r", `return (${conditionSource});`);
    for (let frame = 0; frame < maxFrames; frame++) {
      const run = window.inspect();
      if (run.state !== "playing")
        return { reached: false, frame, state: run.state };
      if (condition(run)) return { reached: true, frame, state: run.state };
      const support = run.surfaces.find(
        (surface) => surface.id === run.support,
      );
      if (support && planJump(run, true)?.jump) {
        press("Space");
        release("Space");
        flipIn = 3;
      }
      if (flipIn === 0) press("KeyW");
      if (flipIn === -1) release("KeyW");
      if (flipIn >= -1) flipIn -= 1;
      window.advanceFrames(1);
    }
    return { reached: false, frame: maxFrames, state: window.inspect().state };
  };
}
