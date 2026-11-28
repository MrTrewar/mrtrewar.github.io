// Sound lab of phase 6 (developer page): every effect and piece on a click, with switches for the
// flow stage, SPECIAL, the headphone filter, the ride loops and the angel's continuous fire. Uses
// the game's own audio modules (audio/), so what plays here is what plays in the game.
import { firePitch, fireTick } from "../../audio/fire-sound.mjs";
import { GameAudio } from "../../audio/game-audio.mjs";
import { ANGEL_LEAD_AFTER, mixFor } from "../../audio/mix.mjs";
import { ANGEL_SFX } from "../../audio/sfx-angel.mjs";
import { SKATE_SFX } from "../../audio/sfx-skate.mjs";
import { barStepsOf } from "../../audio/songs/compile.mjs";
import { ANGEL_GROUP, SONG_DATA, SONG_GROUPS } from "../../audio/songs/index.mjs";
import { LAB } from "./lab-texts.mjs";

const audio = new GameAudio();
audio.setEnabled(true);
const RATES = Object.freeze([0.15, 0.12, 0.095, 0.075]);
const lab = { song: null, stage: 0, special: false, angelLate: false, menu: false, loops: false, rail: false, ending: false, braking: false, speed: 15, rate: 0, firing: null };
const fakeRun = { speed: 15, support: 1, rail: null, grind: null, held: { brake: false }, distance: 0 };

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");
const element = (tag, attributes = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (name === "on") node.addEventListener("click", value);
    else node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
};
const button = (text, on, pressed) =>
  element("button", { type: "button", on, ...(pressed === undefined ? {} : { "aria-pressed": String(pressed) }) }, text);
const section = (title, hint, ...rows) =>
  element("section", {}, element("h2", {}, title), hint ? element("p", {}, hint) : "", ...rows);
const row = (...items) => element("div", { class: "row" }, ...items);

// "Kronendach · 160 bpm (4/4) · D-Dorisch · 16 Takte"
function songLine(song) {
  const note = LAB.notes[song.root % 12];
  const key = fill(LAB.scales[song.scale], { note, minor: note.toLowerCase() });
  const tempo = fill(LAB.tempoLine, { bpm: song.bpm, metre: LAB.metres[barStepsOf(song)] });
  return fill(LAB.songLine, { title: song.title, tempo, key, bars: song.bars });
}

// One row per world: its name, then a button per piece.
const songRows = () =>
  Object.entries(SONG_GROUPS).map(([group, ids]) =>
    row(
      element("strong", { class: "group" }, LAB.songGroups[group]),
      ...ids.map((id) => button(songLine(SONG_DATA[id]), () => playSong(id), lab.song === id)),
    ),
  );

function currentMix() {
  if (SONG_DATA[lab.song]?.group === ANGEL_GROUP)
    return mixFor({ scene: "angel", angelTime: lab.angelLate ? ANGEL_LEAD_AFTER : 0 });
  return mixFor({ flowStage: lab.stage, special: lab.special });
}

function playSong(song) {
  lab.song = song;
  audio.setScene(lab.menu ? "menu" : "ride", { song, mix: currentMix() });
  render();
}

function stopSong() {
  lab.song = null;
  audio.setScene("silent");
  render();
}

function refreshMix() {
  if (lab.song) audio.setMix(currentMix());
  render();
}

function setFilter(menu) {
  lab.menu = menu;
  if (lab.song) audio.setScene(menu ? "menu" : "ride", { song: lab.song, mix: currentMix() });
  else audio.music.setFilter(menu ? "menu" : "open");
  render();
}

function startFire() {
  clearInterval(lab.firing?.volley);
  const interval = RATES[lab.rate];
  const started = performance.now();
  let volleys = 0;
  const volley = setInterval(() => {
    const age = performance.now() - started;
    if (age > 6000) {
      clearInterval(volley);
      lab.firing = null;
      return;
    }
    const level = fireTick(++volleys, interval);
    if (level) audio.play("fire", { level, rate: firePitch(interval) });
    if (Math.random() < 0.25) audio.play("hit");
    if (Math.random() < 0.05) audio.play("kill");
  }, interval * 1000);
  lab.firing = { volley };
}

function effectButtons(effects) {
  return row(...Object.keys(effects).map((id) => button(LAB.effectNames[id] ?? id, () => audio.play(id))));
}

function slider(name, value, onInput) {
  const output = element("span", {}, fill(LAB[name] ?? LAB.tempo, { value }));
  const input = element("input", { type: "range", min: name === "tempo" ? 10 : 0, max: name === "tempo" ? 25 : 100, step: 1, value });
  input.addEventListener("input", () => {
    output.textContent = fill(LAB[name] ?? LAB.tempo, { value: input.value });
    onInput(Number(input.value));
  });
  return element("label", {}, input, output);
}

const volumes = { effects: 80, music: 60 };

function render() {
  const root = document.getElementById("lab");
  root.replaceChildren(
    section(
      LAB.songs,
      LAB.songsHint,
      element("p", {}, LAB.songsHint2),
      ...songRows(),
      row(button(LAB.stop, stopSong)),
      row(
        ...LAB.stages.map((name, stage) => button(name, () => ((lab.stage = stage), refreshMix()), lab.stage === stage)),
        button(LAB.special, () => ((lab.special = !lab.special), refreshMix()), lab.special),
        button(LAB.angelTime, () => ((lab.angelLate = !lab.angelLate), refreshMix()), lab.angelLate),
      ),
      row(
        button(LAB.filterMenu, () => setFilter(true), lab.menu),
        button(LAB.filterOpen, () => setFilter(false), !lab.menu),
        button(LAB.bail, () => audio.bail()),
      ),
    ),
    section(LAB.groups.skate, "", effectButtons(SKATE_SFX)),
    section(LAB.groups.angel, "", effectButtons(ANGEL_SFX)),
    section(
      LAB.fire,
      LAB.fireHint,
      row(...LAB.rates.map((name, rate) => button(name, () => ((lab.rate = rate), startFire(), render()), lab.rate === rate))),
    ),
    section(
      LAB.loops,
      LAB.loopsHint,
      row(
        button(LAB.roll, () => ((lab.loops = !lab.loops), render()), lab.loops),
        button(LAB.grind, () => ((lab.rail = !lab.rail), render()), lab.rail),
        button(LAB.railEnd, () => ((lab.ending = !lab.ending), render()), lab.ending),
        button(LAB.brake, () => ((lab.braking = !lab.braking), render()), lab.braking),
        slider("tempo", lab.speed, (value) => (lab.speed = value)),
      ),
    ),
    section(
      LAB.volumes,
      "",
      row(
        slider("effects", volumes.effects, (value) => ((volumes.effects = value), applyVolumes())),
        slider("music", volumes.music, (value) => ((volumes.music = value), applyVolumes())),
      ),
    ),
  );
}

function applyVolumes() {
  audio.setVolumes({ effects: volumes.effects / 100, music: volumes.music / 100 });
}

let lastFrame = performance.now();
let ping = -1;
function frame(time) {
  const dt = Math.min(0.1, (time - lastFrame) / 1000);
  lastFrame = time;
  Object.assign(fakeRun, {
    speed: lab.speed,
    rail: lab.rail ? 1 : null,
    grind: lab.rail ? { ending: lab.ending } : null,
    held: { brake: lab.braking && !lab.rail },
  });
  fakeRun.distance += fakeRun.speed * dt;
  audio.ride(fakeRun, lab.loops || lab.rail);
  const step = lab.rail && lab.ending ? Math.floor(time / 1000 * 7.5) : -1;
  if (step >= 0 && step !== ping) audio.play("rail.end");
  ping = step;
  audio.pump();
  const facts = audio.facts();
  const position = facts.music.position;
  const playing = SONG_DATA[facts.music.song];
  // Bar inside the form and its part: A is the first half, B the second.
  const bar = position && playing ? position.bar % playing.bars : null;
  document.getElementById("status").textContent = facts.context
    ? fill(LAB.status, {
        context: facts.context,
        scene: facts.scene,
        song: playing?.title ?? "–",
        part: bar === null ? "–" : LAB.parts[bar < playing.bars / 2 ? 0 : 1],
        bar: bar === null ? "–" : bar + 1,
        bars: playing?.bars ?? "–",
        step: position ? position.step + 1 : "–",
        voices: facts.music.voices.length,
        active: facts.active,
      })
    : "";
  requestAnimationFrame(frame);
}

document.getElementById("unlock").addEventListener("click", async () => {
  const ok = await audio.unlock();
  applyVolumes();
  document.getElementById("status").textContent = ok ? fill(LAB.ready, { state: audio.engine.context.state }) : LAB.blocked;
  if (ok) audio.play("menu");
});
render();
requestAnimationFrame(frame);
