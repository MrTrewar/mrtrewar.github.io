// Which piece of a group plays (phase 6 round 2, user 2026-11-28: "mehr auswahl"): the pieces of a
// world, or of the angel section, take turns. advance() moves to the next one, so a group with at
// least two pieces never plays the same piece twice in a row; seed() only picks where each group
// starts, so not every visit begins with the same piece. No simulation state is read or written.
// Pure, tested in Node (tools/audio-rotation.test.mjs).
export class SongRotation {
  // groups: { group: [song ids] }
  constructor(groups) {
    this.groups = groups;
    this.index = Object.fromEntries(Object.keys(groups).map((group) => [group, 0]));
  }

  // Start of every group from one number (the run seed); each group reads its own digits.
  seed(value) {
    let rest = Math.floor(Math.abs(value)) % 1000003;
    for (const [group, ids] of Object.entries(this.groups)) {
      this.index[group] = rest % ids.length;
      rest = Math.floor(rest / ids.length);
    }
  }

  current(group) {
    return this.groups[group][this.index[group]];
  }

  advance(group) {
    this.index[group] = (this.index[group] + 1) % this.groups[group].length;
    return this.current(group);
  }
}

// What app/sound.mjs asks every frame: the piece for the scene that plays now. Every new visit (a
// new run, a stage gate, a new angel flight, back on the start screen) takes the group's next
// piece. Only a run that starts from the start screen keeps the piece that plays there, so the
// headphone filter just opens.
const MENU = "menu";

export class SongDirector {
  constructor(groups) {
    this.rotation = new SongRotation(groups);
    this.seeded = false;
    this.last = { key: null, group: null };
  }

  // scene: "menu" | "ride" | "angel"; entry: what makes this visit its own (run and stage, or
  // the angel flight); seed: the run seed, read once.
  songFor({ scene, group, entry, seed = 0 }) {
    if (!this.seeded) {
      this.rotation.seed(seed);
      this.seeded = true;
    }
    const { last } = this;
    const key = scene === MENU ? MENU : entry;
    const fresh = key !== last.key || group !== last.group;
    const carried = scene !== MENU && last.key === MENU && last.group === group;
    if (fresh && !carried && last.key !== null) this.rotation.advance(group);
    this.last = { key, group };
    return this.rotation.current(group);
  }
}
