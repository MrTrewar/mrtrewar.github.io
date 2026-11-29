// Runs inside the game page (serialised). Course bot for the phase-4 captures: follows the
// markings with push and brake (tools/course-driver.mjs `drive`) and taps a kickflip in four of
// five flights. window.botUntil(condition, maxFrames, extraFrames) rides until inspect() meets the
// condition; window.crashSoon() stops jumping; window.layoutFacts() returns the rider box and the
// boxes of every visible display element in CSS pixels.
export async function installPhase4Bot() {
  const { drive, nextTarget } = await import("./tools/course-driver.mjs");
  const game = await import("./app/main.mjs");
  window.inspect = game.inspectGame;
  const held = new Set();
  const send = (type, code) =>
    window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));
  const hold = (code, down) => {
    if (down === held.has(code)) return;
    send(down ? "keydown" : "keyup", code);
    if (down) held.add(code);
    else held.delete(code);
  };
  let flights = 0;
  let jumping = true;
  window.botCue = () => {
    const run = window.inspect();
    const plan = run.support === null ? null : nextTarget(run, true);
    if (!plan) return null;
    const edge = plan.support.at + plan.support.length / 2;
    if (edge - run.distance > run.speed * 1.1) return null;
    if (plan.target.demand === "push") return "push";
    if (plan.target.demand === "brake" || plan.target.motif === "stone")
      return "brake";
    return null;
  };
  const step = () => {
    const run = window.inspect();
    if (run.support !== null) {
      hold("KeyW", false);
      const driven = jumping ? drive(run, true) : { axis: 0, jump: false };
      hold("ArrowRight", driven.axis > 0);
      hold("ArrowLeft", driven.axis < 0);
      if (driven.jump) {
        send("keydown", "Space");
        send("keyup", "Space");
        flights++;
      }
    } else if (run.air) {
      const time = run.air.time;
      hold("KeyW", flights % 5 !== 4 && time > 0.03 && time < 0.06);
    }
    window.advanceFrames(1);
  };
  window.botUntil = (source, maxFrames, extraFrames = 0) => {
    const condition = new Function("r", `return (${source});`);
    for (let frame = 0; frame < maxFrames; frame++) {
      const run = window.inspect();
      if (run.state !== "playing")
        return { reached: false, frame, state: run.state };
      if (condition(run)) {
        for (let extra = 0; extra < extraFrames; extra++) step();
        return { reached: true, frame };
      }
      step();
    }
    return { reached: false, frame: maxFrames };
  };
  window.advanceUntil = (source, maxFrames, extraFrames = 0) => {
    const condition = new Function("r", `return (${source});`);
    for (let frame = 0; frame < maxFrames; frame++) {
      if (condition(window.inspect())) {
        window.advanceFrames(extraFrames);
        return { reached: true, frame };
      }
      window.advanceFrames(1);
    }
    return { reached: false, frame: maxFrames };
  };
  window.crashSoon = () => {
    jumping = false;
    for (const code of [...held]) hold(code, false);
    for (
      let frame = 0;
      frame < 60 * 30 && window.inspect().state === "playing";
      frame++
    )
      step();
  };
  const PANELS = [
    ".topbar .wordmark",
    ".toolbar",
    "#hud",
    "#run-strip",
    "#level-progress",
    "#coach",
    "#trick",
    "#quality",
    ".angel-hud",
    "#angel-chain",
    "[data-hud]",
    ".float-points span",
    "#rider-cue",
    "#combo-badge",
    "#landscape-hint",
    "#mission-toast",
    ".touch-controls button",
    "#end .dialog",
  ];
  const visible = (element) => {
    if (element.closest("[hidden]")) return false;
    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") return false;
    if (Number(style.opacity) < 0.05) return false;
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0;
  };
  window.layoutFacts = () => {
    const run = window.inspect();
    const canvas = document.getElementById("world").getBoundingClientRect();
    const toCss = run.grid
      ? run.grid.scale / (window.devicePixelRatio || 1)
      : 1;
    const feetX = canvas.left + run.riderScreenX * canvas.width;
    const feetY = canvas.top + run.riderScreenY * canvas.height;
    const rider =
      run.riderVisible && run.state !== "angel"
        ? [
            feetX - 26 * toCss,
            feetY - 72 * toCss,
            feetX + 26 * toCss,
            feetY + 4 * toCss,
          ].map(Math.round)
        : null;
    const panels = [];
    for (const selector of PANELS)
      for (const element of document.querySelectorAll(selector)) {
        if (!visible(element)) continue;
        const box = element.getBoundingClientRect();
        panels.push({
          selector,
          id: element.id || element.dataset.hud || element.dataset.action || "",
          box: [box.left, box.top, box.right, box.bottom].map(Math.round),
        });
      }
    return {
      time: run.time,
      gameState: run.state,
      viewport: [innerWidth, innerHeight],
      canvas: [canvas.left, canvas.top, canvas.right, canvas.bottom].map(
        Math.round,
      ),
      rider,
      panels,
    };
  };
}
