// Runs inside the game page (serialised). A course bot for captures: jumps by geometry. Style
// "flip" taps a kickflip in four of five flights (clean landings: flow climbs to Fire, few points);
// style "grab" holds a grab and lets go 0.15 s before the planned touchdown (PERFECT).
// Every fifth flight is plain, so combos bank. window.botStyle switches the style.
// window.botUntil(condition, maxFrames, extraFrames) rides until inspect() meets the condition;
// window.crashNow() stops jumping and advances to 0.1 s after the crash.
export async function installTrickBot(entryPath) {
  const { planJump } = await import("./tools/course-driver.mjs");
  const game = await import(entryPath);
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
  let plan = null;
  let flights = 0;
  let jumping = true;
  window.botStyle = "flip";
  const step = () => {
    const run = window.inspect();
    if (run.state !== "playing") return run;
    const support = run.surfaces.find((surface) => surface.id === run.support);
    if (support) {
      hold("KeyW", false);
      hold("KeyS", false);
      const next = jumping ? planJump(run, true) : null;
      if (next?.jump) {
        send("keydown", "Space");
        send("keyup", "Space");
        plan = next;
        flights++;
      }
    } else if (run.air && plan) {
      const kind = flights % 5;
      const time = run.air.time;
      const grab = window.botStyle === "grab";
      const tricks = kind !== 4;
      hold("KeyW", !grab && tricks && time > 0.03 && time < 0.06);
      hold("KeyS", grab && tricks && time > 0.05 && time < plan.airtime - 0.15);
    }
    window.advanceFrames(1);
    return run;
  };
  window.botUntil = (source, maxFrames, extraFrames = 0) => {
    const condition = new Function("r", `return (${source});`);
    for (let frame = 0; frame < maxFrames; frame++) {
      const run = window.inspect();
      if (run.state !== "playing")
        return { reached: false, frame, state: run.state };
      if (condition(run)) {
        window.advanceFrames(extraFrames);
        return { reached: true, frame };
      }
      step();
    }
    return { reached: false, frame: maxFrames };
  };
  window.crashNow = () => {
    jumping = false;
    for (
      let frame = 0;
      frame < 3600 && window.inspect().state === "playing";
      frame++
    )
      step();
    window.advanceFrames(6);
    return window.inspect().state;
  };
}
