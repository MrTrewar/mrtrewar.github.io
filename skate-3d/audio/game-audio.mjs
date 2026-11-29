// The game's sound (spec 9, phase 6) behind one object: engine (context, mix), effects, ride loops
// and music. Nothing is created before unlock(), which the page calls from its first gesture
// (pointer, touch or key) while sound is on. app/sound.mjs decides what plays when.
import { AudioEngine } from "./engine.mjs";
import { RideLoops } from "./loops.mjs";
import { MusicPlayer } from "./music.mjs";
import { SoundEffects } from "./sfx.mjs";

export class GameAudio {
  constructor(options) {
    this.engine = new AudioEngine(options);
    this.effects = new SoundEffects(this.engine);
    this.loops = new RideLoops(this.engine);
    this.music = new MusicPlayer(this.engine);
    this.enabled = false;
    this.scene = "silent";
  }

  get running() {
    return this.enabled && this.engine.running;
  }

  // From a user gesture. Resolves true when sound plays.
  async unlock() {
    if (!this.enabled || (this.engine.running && !this.engine.interrupted)) return this.running;
    const ok = await this.engine.unlock();
    if (ok) this.effects.warm();
    return ok;
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    if (this.enabled) return;
    this.halt();
    this.engine.suspend();
  }

  setVolumes(volumes) {
    this.engine.setVolumes(volumes);
  }

  play(id, options) {
    return this.running && this.effects.play(id, options);
  }

  // scene: "menu" (closed filter), "ride" and "angel" (open), "silent". song, mix: see audio/mix.mjs.
  setScene(scene, { song, mix } = {}) {
    if (!this.running) {
      this.scene = "silent";
      return;
    }
    const changed = scene !== this.scene;
    this.scene = scene;
    if (scene === "silent") {
      this.loops.stop();
      this.music.stop();
      return;
    }
    this.music.play(song, mix);
    if (changed) this.music.setFilter(scene === "menu" ? "menu" : "open");
  }

  setMix(mix) {
    if (this.running) this.music.setMix(mix);
  }

  bail() {
    if (this.running) this.music.setFilter("bail");
  }

  // Ride loops follow the run while it plays.
  ride(run, playing) {
    if (!playing || !this.running) {
      this.loops.stop();
      return;
    }
    this.loops.start();
    this.loops.update(run);
  }

  // Every frame: plans the next notes against the audio clock.
  pump() {
    if (this.running) this.music.pump();
  }

  // Pause, hidden tab, error: nothing keeps sounding.
  halt() {
    this.loops.stop();
    this.music.stop();
    this.engine.halt();
    this.scene = "silent";
  }

  facts() {
    const { engine } = this;
    return {
      enabled: this.enabled,
      context: engine.context ? engine.context.state : null,
      interrupted: engine.interrupted,
      scene: this.scene,
      active: engine.count(),
      activeByGroup: {
        effects: engine.count("effects"),
        loops: engine.count("loops"),
        music: engine.count("music"),
      },
      started: engine.started,
      volumes: { ...engine.volumes },
      gains: engine.bus
        ? {
            effects: engine.bus.effects.gain.value,
            music: engine.bus.music.gain.value,
          }
        : null,
      music: this.music.facts(),
    };
  }
}
