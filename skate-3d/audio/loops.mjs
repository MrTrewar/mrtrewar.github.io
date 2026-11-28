// Continuous sounds of a ride (spec 9): wind by tempo, rolling on the ground, the grind on a rail
// (noise plus a metal tone whose pitch follows the tempo, louder at the rail end) and the tail
// scraping while braking. They exist only while a run plays: start() builds them, stop() fades
// and ends every source, so a pause, a crash or a hidden tab leaves nothing running.
const FADE = 0.03;
const LAYERS = Object.freeze([
  { name: "wind", filter: "lowpass", frequency: 450, q: 0.6 },
  { name: "roll", filter: "bandpass", frequency: 750, q: 0.6 },
  { name: "grind", filter: "highpass", frequency: 2100, q: 0.6 },
  { name: "scrape", filter: "bandpass", frequency: 1300, q: 1.5 },
]);

export class RideLoops {
  constructor(engine) {
    this.engine = engine;
    this.layers = null;
    this.ring = null;
  }

  get running() {
    return this.layers !== null;
  }

  start() {
    if (this.layers || !this.engine.running) return;
    const { context, bus } = this.engine;
    const time = context.currentTime;
    this.layers = Object.fromEntries(
      LAYERS.map(({ name, filter, frequency, q }) => {
        const source = context.createBufferSource();
        source.buffer = bus.noise;
        source.loop = true;
        const shape = context.createBiquadFilter();
        shape.type = filter;
        shape.frequency.value = frequency;
        shape.Q.value = q;
        const gain = context.createGain();
        gain.gain.value = 0;
        source.connect(shape).connect(gain).connect(bus.effectsFade);
        source.start(time, (frequency % 7) * 0.2);
        this.engine.track(source, "loops", [shape, gain]);
        return [name, { source, filter: shape, gain }];
      }),
    );
    // The pitched part of the grind: a quiet saw through a band-pass.
    const ring = context.createOscillator();
    ring.type = "sawtooth";
    const band = context.createBiquadFilter();
    band.type = "bandpass";
    band.Q.value = 4;
    const gain = context.createGain();
    gain.gain.value = 0;
    ring.connect(band).connect(gain).connect(bus.effectsFade);
    ring.start(time);
    this.engine.track(ring, "loops", [band, gain]);
    this.ring = { source: ring, filter: band, gain };
  }

  stop() {
    if (!this.layers) return;
    const time = this.engine.now;
    for (const layer of [...Object.values(this.layers), this.ring]) {
      layer.gain.gain.cancelScheduledValues(time);
      layer.gain.gain.setValueAtTime(layer.gain.gain.value, time);
      layer.gain.gain.linearRampToValueAtTime(0, time + FADE);
      try {
        layer.source.stop(time + FADE + 0.01);
      } catch {
        // already stopped
      }
    }
    this.layers = null;
    this.ring = null;
  }

  // run: the skate Run; braking: brake held on the ground.
  update(run) {
    if (!this.layers) return;
    const time = this.engine.now;
    const speed = run.speed / 25;
    const set = (param, value, rate) => param.setTargetAtTime(value, time, rate);
    const { wind, roll, grind, scrape } = this.layers;
    const onGround = run.support !== null && run.rail === null;
    const onRail = run.rail !== null;
    const ending = Boolean(run.grind?.ending);
    set(wind.gain.gain, 0.018 + speed * speed * 0.09, 0.1);
    set(wind.filter.frequency, 220 + speed * 900, 0.1);
    const rumble = 0.6 + 0.4 * Math.abs(Math.sin((run.distance * Math.PI) / 1.15));
    set(roll.gain.gain, onGround ? 0.055 * speed * rumble : 0, 0.025);
    set(grind.gain.gain, onRail ? 0.045 + (ending ? 0.05 : 0) : 0, 0.035);
    set(grind.filter.frequency, 1400 + speed * 1600, 0.06);
    set(scrape.gain.gain, onGround && run.held.brake ? 0.07 * speed : 0, 0.03);
    const pitch = 160 + speed * 140 + (ending ? 60 : 0);
    set(this.ring.source.frequency, pitch, 0.05);
    set(this.ring.filter.frequency, pitch * 4, 0.05);
    set(this.ring.gain.gain, onRail ? 0.025 : 0, 0.03);
  }
}
