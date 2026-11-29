// Serialised into the game page: window.flyBot(frames) presses WASD like a player from the
// dodging lab bot's choice (tools/lab/angel-bots.mjs) and returns the state afterwards.
export async function installFlyBot() {
  const { makeBot } = await import("./tools/lab/angel-bots.mjs");
  const game = await import("./app/main.mjs");
  window.inspect = game.inspectGame;
  const bot = makeBot("dodge", 0.2);
  const held = new Set();
  const key = (code, down) => {
    if (down === held.has(code)) return;
    window.dispatchEvent(
      new KeyboardEvent(down ? "keydown" : "keyup", { code, bubbles: true }),
    );
    if (down) held.add(code);
    else held.delete(code);
  };
  window.flyBot = (frames) => {
    for (let frame = 0; frame < frames; frame++) {
      const { angel, state } = window.inspect();
      if (state !== "angel") break;
      const [x, y] = bot(
        { ...angel, width: angel.field.width, height: angel.field.height },
        1 / 60,
      );
      key("KeyD", x > 0.3);
      key("KeyA", x < -0.3);
      key("KeyW", y > 0.3);
      key("KeyS", y < -0.3);
      window.advanceFrames(1);
    }
    for (const code of [...held]) key(code, false);
    return window.inspect().state;
  };
}
