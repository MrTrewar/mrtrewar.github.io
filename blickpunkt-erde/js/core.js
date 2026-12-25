"use strict";
// Rechnen auf der Himmelskugel, Kamera, Flugbahnen
// Ordner dieser Seite, unabhängig davon, von wo aus sie eingebunden ist
const BASE = new URL("../", document.currentScript.src).href;
const $ = (i) => document.getElementById(i),
  RAD = Math.PI / 180,
  AS = RAD / 3600,
  TAU = Math.PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  mix = (a, b, t) => a + (b - a) * t,
  sst = (a, b, x) => {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
const len = (a) => Math.hypot(a[0], a[1], a[2]),
  norm = (a) => {
    const l = len(a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const dir = (ra, de) => {
  ra *= RAD;
  de *= RAD;
  const c = Math.cos(de);
  return [c * Math.cos(ra), c * Math.sin(ra), Math.sin(de)];
};
const rotv = (v, k, a) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    d = dot(k, v) * (1 - c),
    x = cross(k, v);
  return [
    v[0] * c + x[0] * s + k[0] * d,
    v[1] * c + x[1] * s + k[1] * d,
    v[2] * c + x[2] * s + k[2] * d,
  ];
};
const sepA = (a, b) => Math.atan2(len(cross(a, b)), dot(a, b)),
  EA = (d) => {
    const e = cross([0, 0, 1], d);
    return norm(e);
  };
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
// ---------- data ----------
const L = D.L,
  T = D.T,
  byId = {};
T.forEach((t, i) => {
  t.i = i;
  t.d = dir(t.ra, t.de);
  const E = EA(t.d),
    N = cross(t.d, E),
    p = (t.phi || 0) * RAD;
  t.u = norm(
    add(
      [N[0] * Math.cos(p), N[1] * Math.cos(p), N[2] * Math.cos(p)],
      E,
      Math.sin(p),
    ),
  );
  byId[t.id] = t;
});
for (const n in L) {
  const a = L[n],
    g = a.slice(0, 8),
    o = (L[n] = {
      n,
      g,
      w: a[8],
      h: a[9],
      s: a[10],
      z: a[11],
      tex: null,
      st: 0,
      a: 0,
      seen: 0,
    });
  const C = dir(g[0], g[1]),
    E = EA(C),
    N = cross(C, E),
    q = (x, y) => {
      const X = (g[2] + x * g[4] + y * g[6]) * AS,
        Y = (g[3] + x * g[5] + y * g[7]) * AS;
      return norm([
        C[0] + E[0] * X + N[0] * Y,
        C[1] + E[1] * X + N[1] * Y,
        C[2] + E[2] * X + N[2] * Y,
      ]);
    };
  const big = Math.max(Math.hypot(g[4], g[5]), Math.hypot(g[6], g[7])) / 3600,
    k = clamp(Math.ceil(big / 1.1), 1, 14);
  o.k = k;
  o.c = q(0.5, 0.5);
  o.r = sepA(o.c, q(0, 0));
  o.big = big;
  const V = (o.V = new Float64Array((k + 1) * (k + 1) * 3));
  let j = 0;
  for (let y = 0; y <= k; y++)
    for (let x = 0; x <= k; x++) {
      const v = q(x / k, y / k);
      V[j++] = v[0];
      V[j++] = v[1];
      V[j++] = v[2];
    }
}
// ---------- camera ----------
let W = 1,
  H = 1,
  dpr = 1,
  WD = false;
const cam = { f: dir(150, -28), u: null, K: 400, cx: 0, cy: 0 };
{
  const E = EA(cam.f);
  cam.u = cross(cam.f, E);
}
let R = [0, 0, 0];
const basis = () => {
  cam.f = norm(cam.f);
  cam.u = norm(add(cam.u, cam.f, -dot(cam.u, cam.f)));
  R = cross(cam.f, cam.u);
};
basis();
const proj = (d) => {
  const c = dot(d, cam.f),
    k = (2 * cam.K) / (1 + Math.max(c, -0.9999));
  return [cam.cx + k * dot(d, R), cam.cy - k * dot(d, cam.u), c];
};
const unproj = (x, y) => {
  const X = (x - cam.cx) / cam.K,
    Y = (cam.cy - y) / cam.K,
    q = (X * X + Y * Y) / 4,
    c = (1 - q) / (1 + q),
    a = (X * (1 + c)) / 2,
    b = (Y * (1 + c)) / 2,
    f = cam.f,
    u = cam.u;
  return [
    a * R[0] + b * u[0] + c * f[0],
    a * R[1] + b * u[1] + c * f[1],
    a * R[2] + b * u[2] + c * f[2],
  ];
};
const turn = (a, b) => {
  const x = cross(a, b),
    s = len(x);
  if (s < 1e-15) return;
  const k = [x[0] / s, x[1] / s, x[2] / s],
    g = Math.atan2(s, dot(a, b));
  cam.f = rotv(cam.f, k, g);
  cam.u = rotv(cam.u, k, g);
  basis();
};
const vw = () => Math.min(W, H * 0.8),
  fov = (K = cam.K) => (4 * Math.atan(vw() / (4 * K))) / RAD;
let Kmin = 300;
const kLow = () => (link ? Kmin * 0.4 : Kmin),
  Kmax = () => (cur && cur.id === "betacar" ? 3.2e7 : 7e6);
const zoomAt = (x, y, dl) => {
  const d = unproj(x, y);
  cam.K = clamp(cam.K * Math.exp(dl), kLow(), Kmax());
  turn(unproj(x, y), d);
};
// ---------- motion ----------
let fly = null,
  zt = null,
  za = [0, 0],
  inert = null,
  cur = null;
function goTo(f, u, K, o = {}) {
  // smooth zoom-pan path (van Wijk & Nuij)
  const a = { f: cam.f, u: cam.u, K: cam.K },
    th = sepA(a.f, f),
    ax = th > 1e-10 ? norm(cross(a.f, f)) : a.u,
    r = 1.22,
    w0 = vw() / a.K,
    w1 = vw() / K;
  let S, ue, we;
  if (th < 1e-10 || th < Math.min(w0, w1) * 1e-3) {
    S = Math.abs(Math.log(w1 / w0)) / r;
    const k = w1 < w0 ? -1 : 1;
    ue = (s) => (S ? (s / S) * th : th);
    we = (s) => w0 * Math.exp(k * r * s);
  } else {
    const d = th * th,
      b0 = (w1 * w1 - w0 * w0 + r ** 4 * d) / (2 * w0 * r * r * th),
      b1 = (w1 * w1 - w0 * w0 - r ** 4 * d) / (2 * w1 * r * r * th),
      r0 = -Math.asinh(b0),
      r1 = -Math.asinh(b1);
    S = (r1 - r0) / r;
    ue = (s) =>
      (w0 / (r * r)) * (Math.cosh(r0) * Math.tanh(r * s + r0) - Math.sinh(r0));
    we = (s) => (w0 * Math.cosh(r0)) / Math.cosh(r * s + r0);
  }
  const u0 = rotv(a.u, ax, th),
    ro = Math.atan2(dot(cross(u0, u), f), dot(u0, u));
  zt = null;
  inert = null;
  const dur = still
    ? 0.01
    : clamp(
        S * (o.slow || 1.05) + Math.abs(ro) * 0.3,
        0.7,
        o.slow > 1.2 ? 10 : 7.4,
      );
  return new Promise((done) => {
    fly = {
      t: 0,
      dur,
      done,
      step(p) {
        const e =
            p < 0.5
              ? 4 * p * p * p * 0.5 + p * p * 1
              : 1 - (4 * (1 - p) ** 3 * 0.5 + (1 - p) ** 2 * 1),
          s = S * clamp(e, 0, 1),
          q = p >= 1 ? 1 : clamp(ue(s) / (th || 1), 0, 1);
        cam.f = rotv(a.f, ax, th * q);
        cam.u = rotv(rotv(a.u, ax, th * q), cam.f, ro * sst(0.08, 0.96, p));
        cam.K = Math.max(
          link ? 1 : Math.min(Kmin * 0.98, a.K),
          vw() / (p >= 1 ? w1 : we(s)),
        );
        if (p >= 1) {
          cam.f = f;
          cam.u = u;
        }
        basis();
      },
    };
  });
}
const stopFly = () => {
  if (fly) {
    const d = fly.done;
    fly = null;
    d(false);
  }
};
// free area above / beside the card decides where a target is centred
const area = { x: 0, y: 0, w: 1, h: 1 };
function layout() {
  W = innerWidth;
  H = innerHeight;
  WD = W >= 900 || (W > H && H < 520);
  for (const c of [$("gl"), $("lab")]) {
    c.width = Math.round(W * dpr);
    c.height = Math.round(H * dpr);
  }
  Kmin = Math.max(W, H) / (4 * Math.tan((74 * RAD) / 2));
  cam.K = Math.max(cam.K, kLow());
  room();
}
let tc = [0, 0];
function room() {
  const c = $("card"),
    wide = WD,
    on = !c.classList.contains("hid"),
    top = $("side").offsetTop - 12 || 66;
  if (on) {
    const b = c.getBoundingClientRect();
    if (wide) {
      area.x = b.right;
      area.w = W - b.right;
      area.y = top * 0.4;
      area.h = H - top * 0.4;
    } else {
      area.x = 0;
      area.w = W;
      area.y = top;
      area.h = Math.max(160, b.top - top);
    }
  } else {
    const h = sp.on
      ? 150
      : $("dock").classList.contains("hid")
        ? 0
        : $("dock").offsetHeight - 40;
    area.x = 0;
    area.w = W;
    area.y = top * 0.6;
    area.h = H - top * 0.6 - h;
  }
  tc = [area.x + area.w / 2, area.y + area.h / 2];
  if (!cam.cx) {
    cam.cx = tc[0];
    cam.cy = tc[1];
  }
}
const fitK = (wd, hd, m = 1) =>
  Math.min((area.w * 0.98) / (wd * RAD), (area.h * 0.98) / (hd * RAD)) * m;
