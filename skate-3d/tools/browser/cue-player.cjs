// A player that only reads the key cue over the rider (#rider-cue data-cue) and answers like a
// person, 0.2 s late: holds push/brake/flip while their cue shows, taps jump when a jump cue
// appears. Runs inside the page with the virtual clock (side-helpers.cjs virtualClock).
// Returns the end state, the seconds played, the cues seen and the lesson restarts. With stopCue
// it stops as soon as that cue shows (screenshots and the audit measure it), before reacting.
// reaction: frames between cue and key (12 = 0.2 s); untilLesson: stop once the tutorial reaches
// that lesson index (phase 5: the push lesson is checked for 0.1 to 0.45 s).
function cuePlayer(limitFrames, stopCue = null, reaction = 12, untilLesson = null) {
  const REACTION = reaction;
  const HOLDS = {
    push: "KeyD",
    "hop-push": "KeyD",
    brake: "KeyA",
    "hop-brake": "KeyA",
    flip: "KeyW",
  };
  const JUMPS = ["hop", "hop-push", "hop-brake", "jump"];
  const send = (type, code) =>
    window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));
  const held = new Set();
  const hold = (code, down) => {
    if (down === held.has(code)) return;
    send(down ? "keydown" : "keyup", code);
    if (down) held.add(code);
    else held.delete(code);
  };
  const shown = [];
  const seen = new Set();
  let last = null;
  let restarts = 0;
  let wasCrashing = false;
  const start = game.visualTime;
  for (let frame = 0; frame < limitFrames; frame++) {
    const tag = document.getElementById("rider-cue");
    const cue = tag.hidden ? null : tag.dataset.cue;
    // Keys stay held over a stop, so the next call rides on like one player.
    if (stopCue && cue === stopCue) return { state: game.state, cues: [...seen], stopped: true };
    shown.push(cue);
    if (cue) seen.add(cue);
    const acted =
      shown.length > REACTION ? shown[shown.length - 1 - REACTION] : null;
    for (const code of ["KeyD", "KeyA", "KeyW"])
      hold(code, HOLDS[acted] === code);
    if (JUMPS.includes(acted) && acted !== last) send("keydown", "Space");
    else send("keyup", "Space");
    last = acted;
    advanceFrames(1);
    const crashing = game.state === "crashing";
    if (crashing && !wasCrashing) restarts += 1;
    wasCrashing = crashing;
    if (game.state === "finished") break;
    if (untilLesson !== null && (game.tutorial?.lesson ?? 0) >= untilLesson) break;
  }
  for (const code of held) send("keyup", code);
  return {
    state: game.state,
    seconds: Math.round((game.visualTime - start) * 10) / 10,
    cues: [...seen],
    restarts,
  };
}

module.exports = { cuePlayer };
