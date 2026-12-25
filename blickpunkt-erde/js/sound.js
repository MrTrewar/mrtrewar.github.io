"use strict";
// Klang aus dem Browser
// ---------- calm sound, made in the browser ----------
let au = null;
function mkSound() {
  const C = new (window.AudioContext || window.webkitAudioContext)(),
    out = C.createGain(),
    wet = C.createGain(),
    cv = C.createConvolver(),
    n = C.sampleRate * 4.5,
    ir = C.createBuffer(2, n, C.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    let l = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      l += (Math.random() * 2 - 1 - l) * (0.5 - 0.42 * t);
      d[i] = l * (1 - t) ** 3.2;
    }
  }
  cv.buffer = ir;
  out.gain.value = 0;
  wet.gain.value = 1.4;
  const cp = C.createDynamicsCompressor();
  out.connect(cp);
  cp.connect(C.destination);
  wet.connect(cv);
  cv.connect(out);
  const nb = C.createBuffer(1, C.sampleRate * 3, C.sampleRate),
    nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const ns = C.createBufferSource();
  ns.buffer = nb;
  ns.loop = true;
  const bp = C.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 260;
  bp.Q.value = 0.7;
  const wg = C.createGain();
  wg.gain.value = 0;
  ns.connect(bp);
  bp.connect(wg);
  wg.connect(out);
  wg.connect(wet);
  ns.start();
  au = { C, out, wet, wg, bp, on: false, k: 0 };
  return au;
}
const CH = [
    [38, 45, 54, 57, 64],
    [43, 50, 55, 59, 66],
    [35, 47, 54, 57, 62],
    [40, 47, 55, 59, 66],
    [45, 52, 57, 61, 64],
  ],
  hz = (m) => 440 * 2 ** ((m - 69) / 12);
function chord() {
  if (!au || !au.on) return;
  const { C, wet, out } = au,
    t = C.currentTime + 0.05,
    c = CH[au.k++ % CH.length];
  c.forEach((m, i) => {
    for (const s of [-4, 5]) {
      const o = C.createOscillator(),
        g = C.createGain(),
        f = C.createBiquadFilter();
      o.type = i ? "triangle" : "sine";
      o.frequency.value = hz(m);
      o.detune.value = s + Math.random() * 3;
      f.type = "lowpass";
      f.frequency.setValueAtTime(260, t);
      f.frequency.linearRampToValueAtTime(900 + i * 160, t + 5);
      f.frequency.linearRampToValueAtTime(240, t + 13);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(i ? 0.028 : 0.06, t + 4.5);
      g.gain.linearRampToValueAtTime(0, t + 14);
      o.connect(f);
      f.connect(g);
      g.connect(wet);
      if (!i) g.connect(out);
      o.start(t);
      o.stop(t + 14.2);
    }
  });
  const top = [69, 71, 74, 76, 78, 81, 83];
  for (let i = 0; i < 2 + Math.random() * 2; i++) {
    const s = t + 1 + Math.random() * 7,
      o = C.createOscillator(),
      g = C.createGain();
    o.frequency.value = hz(top[Math.floor(Math.random() * 7)]);
    g.gain.setValueAtTime(0, s);
    g.gain.linearRampToValueAtTime(0.02, s + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0002, s + 3.4);
    o.connect(g);
    g.connect(wet);
    o.start(s);
    o.stop(s + 3.6);
  }
  au.tm = setTimeout(chord, 8600);
}
$("bSnd").onclick = () => {
  const a = au || mkSound(),
    b = $("bSnd");
  a.on = !a.on;
  b.setAttribute("aria-pressed", a.on);
  b.setAttribute(
    "aria-label",
    a.on ? "Klang ausschalten" : "Ruhigen Klang einschalten",
  );
  a.C.resume();
  a.out.gain.cancelScheduledValues(0);
  a.out.gain.linearRampToValueAtTime(
    a.on ? 0.85 : 0,
    a.C.currentTime + (a.on ? 1.6 : 0.7),
  );
  clearTimeout(a.tm);
  if (a.on) chord();
};
const whoosh = () => {}; // the wind follows the flight, see windStep
function windStep() {
  if (!au || !au.on) return;
  const s = clamp(mv.s, 0, 1.6),
    t = au.C.currentTime;
  au.wg.gain.setTargetAtTime(s * 0.09, t, 0.18);
  au.bp.frequency.setTargetAtTime(180 + s * 620, t, 0.25);
}
document.addEventListener("visibilitychange", () => {
  if (au && au.on) document.hidden ? au.C.suspend() : au.C.resume();
});
