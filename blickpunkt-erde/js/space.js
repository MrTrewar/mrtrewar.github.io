"use strict";
// Abstände in 3D
// ---------- distances in 3D ----------
const Gx = dir(266.40499, -28.93617),
  Gz = dir(192.85948, 27.12825),
  Gy = cross(Gz, Gx),
  lr = (d) => Math.log10(d) - 1.5;
T.forEach((t) => {
  const r = lr(t.dist);
  t.p3 = [dot(t.d, Gx) * r, dot(t.d, Gz) * r, -dot(t.d, Gy) * r];
});
const sp = {
  on: false,
  a: 0,
  yaw: 0,
  pit: 0.4,
  d: 0.02,
  D: 17.5,
  tp: null,
  sel: null,
  two: null,
  idle: 0,
  spr: [],
};
function mkSprites(im) {
  const c = im.width / 6;
  sp.spr = T.map((t) => {
    const s = 132,
      k = document.createElement("canvas");
    k.width = k.height = s;
    const x = k.getContext("2d");
    x.save();
    x.beginPath();
    x.arc(s / 2, s / 2, s / 2 - 5, 0, TAU);
    x.clip();
    x.drawImage(im, (t.at % 6) * c, Math.floor(t.at / 6) * c, c, c, 0, 0, s, s);
    x.restore();
    x.beginPath();
    x.arc(s / 2, s / 2, s / 2 - 4, 0, TAU);
    x.lineWidth = 5;
    x.strokeStyle = t.g === "neu" ? "#ff8d63" : "#a9c4ff";
    x.stroke();
    return k;
  });
  const s = 160,
    k = document.createElement("canvas");
  k.width = k.height = s;
  const x = k.getContext("2d");
  let g = x.createRadialGradient(80, 80, 48, 80, 80, 80);
  g.addColorStop(0, "rgba(90,170,255,.75)");
  g.addColorStop(0.25, "rgba(80,150,255,.32)");
  g.addColorStop(1, "rgba(60,120,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, s, s);
  x.beginPath();
  x.arc(80, 80, 50, 0, TAU);
  x.clip();
  x.fillStyle = "#1c5fb4";
  x.fillRect(0, 0, s, s);
  x.fillStyle = "#4f8a4c";
  for (const [a, b, c, d, e] of [
    [62, 60, 20, 13, 0.5],
    [74, 92, 11, 20, -0.2],
    [106, 64, 20, 12, 0.3],
    [104, 96, 9, 13, 0.2],
    [92, 46, 16, 6, 0],
  ]) {
    x.beginPath();
    x.ellipse(a, b, c, d, e, 0, TAU);
    x.fill();
  }
  x.strokeStyle = "rgba(255,255,255,.75)";
  x.lineCap = "round";
  for (const [a, b, c, d, w] of [
    [44, 74, 84, 68, 6],
    [70, 108, 118, 104, 7],
    [60, 46, 98, 40, 5],
    [94, 82, 124, 80, 4],
  ]) {
    x.lineWidth = w;
    x.beginPath();
    x.moveTo(a, b);
    x.quadraticCurveTo((a + c) / 2, (b + d) / 2 - 8, c, d);
    x.stroke();
  }
  g = x.createRadialGradient(62, 58, 10, 84, 84, 66);
  g.addColorStop(0, "rgba(255,255,255,.18)");
  g.addColorStop(0.5, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,4,20,.85)");
  x.fillStyle = g;
  x.fillRect(0, 0, s, s);
  sp.earth = k;
}
const spB = () => {
  const a = Math.cos(sp.pit),
    b = Math.sin(sp.pit),
    f = [-a * Math.sin(sp.yaw), -b, -a * Math.cos(sp.yaw)],
    r = norm(cross(f, [0, 1, 0]));
  return { f, r, u: cross(r, f) };
};
const g2i = (v) => [
  Gx[0] * v[0] + Gz[0] * v[1] - Gy[0] * v[2],
  Gx[1] * v[0] + Gz[1] * v[1] - Gy[1] * v[2],
  Gx[2] * v[0] + Gz[2] * v[1] - Gy[2] * v[2],
];
function spaceOn() {
  if (sp.on) return;
  stopTour();
  stopFly();
  link = null;
  const f = [dot(cam.f, Gx), dot(cam.f, Gz), -dot(cam.f, Gy)];
  sp.on = true;
  sp.yaw = Math.atan2(-f[0], -f[2]);
  sp.pit = clamp(-Math.asin(f[1]), -1.3, 1.3);
  sp.d = 0.02;
  sp.tp = WD ? 0.42 : 0.72;
  sp.idle = 9;
  sp.sel = cur;
  sp.two = null;
  cur = null;
  show("card", 0);
  show("dock", 0);
  show("spc", 1);
  show("hud", 0);
  $("side").hidden = true;
  $("cmp").hidden = true;
  spText();
  room();
}
function spaceOff(t) {
  if (!sp.on) return;
  const B = spB();
  if (!t) {
    cam.f = norm(g2i(B.f));
    cam.u = norm(g2i(B.u));
    cam.K = Math.max(Kmin * 1.04, cam.K < Kmin * 3 ? cam.K : Kmin * 1.2);
    basis();
    pf = null;
  }
  sp.on = false;
  show("spc", 0);
  show("hud", 1);
  $("side").hidden = false;
  if (t) {
    cam.f = t.d;
    cam.u = t.u;
    cam.K = Kmin * 1.6;
    basis();
    pf = null;
    select(t);
  } else show("dock", 1);
  room();
}
function spText() {
  const s = sp.sel,
    q = sp.two,
    e = $("spT"),
    b = $("spG");
  e.textContent = "";
  const h = document.createElement("b");
  if (s && q) {
    h.textContent = s.k + " und " + q.k;
    e.append(
      h,
      `${lj(d3(s, q))} liegen im Raum dazwischen. Von der Erde aus gesehen trennen sie ${deg(sepA(s.d, q.d) / RAD)} am Himmel.`,
    );
  } else if (s) {
    h.textContent = s.k;
    e.append(
      h,
      `${lj(s.dist, false)} von uns entfernt, im Sternbild ${s.con}. Tippe ein zweites Ziel an, um den Abstand zu sehen.`,
    );
  } else {
    h.textContent = "Alles auf einmal";
    e.append(
      h,
      "In der Mitte steht die Erde. Jeder Ring ist zehnmal so weit weg wie der davor. Tippe zwei Ziele an, um ihren Abstand zu sehen.",
    );
  }
  b.hidden = !s;
  if (s) b.textContent = (q || s).k + " anfliegen";
}
function spTap(x, y) {
  let b = null,
    m = 44;
  for (const t of T) {
    if (!t.sc) continue;
    const d = Math.hypot(t.sc[0] - x, t.sc[1] - y);
    if (d < m) {
      m = d;
      b = t;
    }
  }
  if (!b) {
    sp.sel = sp.two = null;
  } else if (sp.sel && !sp.two && b !== sp.sel) {
    sp.two = b;
  } else {
    sp.sel = b;
    sp.two = null;
  }
  spText();
}
function spacePass() {
  const e = 1 - Math.exp(-dt * 1.7);
  sp.d += (sp.D - sp.d) * e;
  if (sp.tp !== null) {
    sp.pit += (sp.tp - sp.pit) * e * 0.8;
    if (Math.abs(sp.tp - sp.pit) < 0.004) sp.tp = null;
  }
  sp.idle += dt;
  if (sp.idle > 2.5 && !still) sp.yaw += dt * 0.055 * sst(2.5, 6, sp.idle);
  const B = spB(),
    F = Math.min(W * 1.12, H * (WD ? 1.02 : 0.62)),
    cx = W / 2,
    cy = H * 0.42,
    c = [-B.f[0] * sp.d, -B.f[1] * sp.d, -B.f[2] * sp.d],
    P = (v) => {
      const q = [v[0] - c[0], v[1] - c[1], v[2] - c[2]],
        w = dot(q, B.f);
      return [cx + (F * dot(q, B.r)) / w, cy - (F * dot(q, B.u)) / w, w];
    };
  const M = [...g2i(B.r), ...g2i(B.u), ...g2i(B.f)];
  skyPass(M, cx, cy, F * 0.9, 0.62);
  starPass(M, cx, cy, F * 0.9, 2.7, 0.7, 0, 0);
  const x = lab,
    al = sst(1.5, 9, sp.d);
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.clearRect(0, 0, W, H);
  labDirty = true;
  x.lineCap = "round";
  for (let n = 2; n <= 9; n++) {
    const r = n - 1.5;
    x.beginPath();
    let pen = false;
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * TAU,
        p = P([Math.cos(a) * r, 0, Math.sin(a) * r]);
      if (p[2] < 0.4) {
        pen = false;
        continue;
      }
      pen ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]);
      pen = true;
    }
    x.lineWidth = n === 5 ? 1.6 : 1;
    x.strokeStyle =
      n === 5
        ? `rgba(190,210,255,${0.5 * al})`
        : `rgba(150,180,240,${0.26 * al})`;
    x.stroke();
  }
  const bx = [],
    hit = (b) =>
      bx.some((c) => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]),
    L = T.map((t) => ({ t, p: P(t.p3) }))
      .filter((o) => o.p[2] > 0.5)
      .sort((a, b) => b.p[2] - a.p[2]);
  T.forEach((t) => (t.sc = null));
  const E = P([0, 0, 0]);
  x.setLineDash([]);
  for (const { t, p } of L) {
    const f = P([t.p3[0], 0, t.p3[2]]);
    if (f[2] < 0.4) continue;
    const on = t === sp.sel || t === sp.two;
    x.strokeStyle = on
      ? "rgba(255,217,168,.9)"
      : `rgba(150,180,240,${0.34 * al})`;
    x.lineWidth = on ? 1.8 : 1;
    x.beginPath();
    x.moveTo(f[0], f[1]);
    x.lineTo(p[0], p[1]);
    x.stroke();
    x.beginPath();
    x.ellipse(f[0], f[1], 3.4, 1.9, 0, 0, TAU);
    x.fillStyle = `rgba(170,196,250,${0.6 * al})`;
    x.fill();
    if (on && !(sp.sel && sp.two)) {
      x.setLineDash([2, 6]);
      x.beginPath();
      x.moveTo(E[0], E[1]);
      x.lineTo(p[0], p[1]);
      x.stroke();
      x.setLineDash([]);
    }
  }
  if (sp.sel && sp.two) {
    const a = P(sp.sel.p3),
      b = P(sp.two.p3);
    if (a[2] > 0.4 && b[2] > 0.4) {
      x.strokeStyle = "#ffd9a8";
      x.lineWidth = 2.4;
      x.setLineDash([3, 7]);
      x.beginPath();
      x.moveTo(a[0], a[1]);
      x.lineTo(b[0], b[1]);
      x.stroke();
      x.setLineDash([]);
    }
  }
  const drawE = () => {
    if (!sp.earth || E[2] < 0.5 || al < 0.02) return;
    const s = clamp((F * 1.5) / E[2], 24, 60) * 1.6;
    x.globalAlpha = al;
    x.drawImage(sp.earth, E[0] - s / 2, E[1] - s / 2, s, s);
    x.globalAlpha = 1;
    E.s = s;
  };
  let de = false;
  for (const { t, p } of L) {
    if (!de && p[2] < E[2]) {
      drawE();
      de = true;
    }
    const s =
      clamp((F * (WD ? 1.75 : 1.5)) / p[2], 24, 76) *
      (t === sp.sel || t === sp.two ? 1.35 : 1);
    t.sc = [p[0], p[1]];
    if (sp.spr[t.i]) x.drawImage(sp.spr[t.i], p[0] - s / 2, p[1] - s / 2, s, s);
    t.ss = s;
  }
  if (!de) drawE();
  const pic = L.map(({ t, p }) => [
      p[0] - t.ss / 2 + 3,
      p[1] - t.ss / 2 + 3,
      p[0] + t.ss / 2 - 3,
      p[1] + t.ss / 2 - 3,
      t,
    ]),
    free = (b, t) =>
      !pic.some(
        (c) =>
          c[4] !== t &&
          b[0] < c[2] &&
          b[2] > c[0] &&
          b[1] < c[3] &&
          b[3] > c[1],
      ) && !hit(b);
  if (E.s) {
    const b = [E[0] - 20, E[1] + E.s * 0.34, E[0] + 20, E[1] + E.s * 0.34 + 16];
    if (free(b, null)) {
      bx.push(b);
      halo("Erde", E[0], b[1] + 12, "#cfe2ff", "700 13px " + F1);
    }
  }
  for (const { t, p } of [...L]
    .reverse()
    .sort(
      (a, b) =>
        (b.t === sp.sel || b.t === sp.two ? 1 : 0) -
          (a.t === sp.sel || a.t === sp.two ? 1 : 0) ||
        (a.t.g === "neu" ? 0 : 1) - (b.t.g === "neu" ? 0 : 1),
    )) {
    const w = Math.max(t.k.length * 7.2, 60) / 2,
      y = p[1] + t.ss / 2 + 14,
      on = t === sp.sel || t === sp.two,
      X = on ? clamp(p[0], w + 4, W - w - 4) : p[0],
      b = [X - w, y - 12, X + w, y + 18];
    if (X < w || X > W - w || (!on && !free(b, t))) continue;
    bx.push(b);
    halo(t.k, X, y, "#fff", "700 13px " + F1);
    halo(lj(t.dist, false), X, y + 15, "#b9c6e2", "400 13px " + F1);
  }
  const nm = [
    "100 Lj",
    "1.000 Lj",
    "10.000 Lj",
    "100.000 Lj",
    "1 Mio. Lj",
    "10 Mio. Lj",
    "100 Mio. Lj",
    "1 Mrd. Lj",
  ];
  if (al > 0.6)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 14; j++) {
        const r = i + 0.5,
          a = sp.yaw + (j & 1 ? 1 : -1) * (0.25 + j * 0.21),
          p = P([Math.sin(a) * r, 0, Math.cos(a) * r]);
        if (p[2] < 1 || p[0] < 40 || p[0] > W - 40 || p[1] > H - 190) continue;
        const b = [p[0] - 36, p[1] - 12, p[0] + 36, p[1] + 8];
        if (!free(b, null)) continue;
        bx.push(b);
        halo(
          nm[i],
          p[0],
          p[1] + 4,
          `rgba(169,196,255,${al})`,
          "500 13px " + F1,
        );
        break;
      }
}
