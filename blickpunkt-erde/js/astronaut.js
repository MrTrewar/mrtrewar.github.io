"use strict";
// Astronaut, Triebwerk, Staub
// ---------- astronaut ----------
const I4 = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul = (a, b) => {
    const o = new Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        o[c * 4 + r] =
          a[r] * b[c * 4] +
          a[4 + r] * b[c * 4 + 1] +
          a[8 + r] * b[c * 4 + 2] +
          a[12 + r] * b[c * 4 + 3];
    return o;
  };
const Tr = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  Ro = (x, y, z) => {
    const a = Math.cos(x),
      b = Math.sin(x),
      c = Math.cos(y),
      d = Math.sin(y),
      e = Math.cos(z),
      f = Math.sin(z); // Ry*Rx*Rz
    return [
      c * e + d * b * f,
      a * f,
      -d * e + c * b * f,
      0,
      -c * f + d * b * e,
      a * e,
      d * f + c * b * e,
      0,
      d * a,
      -b,
      c * a,
      0,
      0,
      0,
      0,
      1,
    ];
  };
const qB = (x, y, z) => {
  const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]],
    t = m[0] + m[4] + m[8];
  let s, q;
  if (t > 0) {
    s = Math.sqrt(t + 1) * 2;
    q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4];
  } else if (m[0] > m[4] && m[0] > m[8]) {
    s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2;
    q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s];
  } else if (m[4] > m[8]) {
    s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2;
    q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s];
  } else {
    s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2;
    q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s];
  }
  return q;
};
const qS = (a, b, t) => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3],
    g = 1;
  if (d < 0) {
    g = -1;
    d = -d;
  }
  let u = 1 - t,
    v = t;
  if (d < 0.9995) {
    const h = Math.acos(d),
      s = Math.sin(h);
    u = Math.sin((1 - t) * h) / s;
    v = Math.sin(t * h) / s;
  }
  const q = a.map((x, i) => x * u + b[i] * v * g),
    l = Math.hypot(...q);
  return q.map((x) => x / l);
};
const qM = (q) => {
  const [x, y, z, w] = q;
  return [
    1 - 2 * (y * y + z * z),
    2 * (x * y + z * w),
    2 * (x * z - y * w),
    0,
    2 * (x * y - z * w),
    1 - 2 * (x * x + z * z),
    2 * (y * z + x * w),
    0,
    2 * (x * z + y * w),
    2 * (y * z - x * w),
    1 - 2 * (x * x + y * y),
    0,
    0,
    0,
    0,
    1,
  ];
};
const DIST = 4.7;
let man = null;
const mn = {
  x: 0,
  y: 0,
  s: 120,
  q: [0, 0, 0, 1],
  w: 0,
  h: [0, 0, -1],
  sp: 0,
  o: 0,
  spin: 0,
  yaw: 0,
  foot: [
    [0, 0, 0],
    [0, 0, 0],
  ],
  heat: 0,
};
async function loadMan() {
  const j = await (await fetch(BASE + "astronaut.json")).json(),
    v = b64(j.v),
    r = b64(j.i),
    i = new Uint16Array(r.buffer, 0, r.length / 2);
  for (const p of j.parts)
    for (let k = p[3]; k < p[3] + p[4]; k++) i[k] += p[1];
  const b = buf(v),
    e = buf(i, gl.ELEMENT_ARRAY_BUFFER);
  j.vao = vao(
    "man",
    [
      [b, 0, 3, gl.SHORT, true, 16, 0],
      [b, 1, 1, gl.UNSIGNED_SHORT, false, 16, 6],
      [b, 2, 3, gl.BYTE, true, 16, 8],
      [b, 3, 1, gl.UNSIGNED_BYTE, true, 16, 11],
      [b, 4, 4, gl.UNSIGNED_BYTE, true, 16, 12],
    ],
    e,
  );
  j.P = {};
  j.parts.forEach((p, k) => (j.P[p[0]] = [p[3], p[4], k]));
  man = j;
}
const Z3 = [0, 0, 0];
function poseM(w) {
  const t = now,
    W4 = {},
    id = man.idle,
    fl = man.fly,
    b = 1 - w,
    add3 = {
      helmet: [Math.sin(t * 0.43) * 5 * b, Math.sin(t * 0.31) * 13 * b, 0],
      uarmL: [
        Math.sin(t * 0.7) * 5 * b + Math.sin(t * 5) * 0.6 * w,
        0,
        Math.sin(t * 0.52) * 4 * b,
      ],
      uarmR: [
        Math.sin(t * 0.61 + 1) * 6 * b,
        0,
        Math.sin(t * 0.47 + 2) * 4 * b,
      ],
      farmL: [Math.sin(t * 0.8 + 1) * 6 * b, 0, 0],
      farmR: [Math.sin(t * 0.66 + 3) * 7 * b, 0, 0],
      thighL: [Math.sin(t * 0.55) * 5 * b + Math.sin(t * 3.1) * 2.4 * w, 0, 0],
      thighR: [
        Math.sin(t * 0.5 + 2) * 5 * b - Math.sin(t * 3.1) * 2.4 * w,
        0,
        0,
      ],
      shinL: [
        Math.sin(t * 0.62 + 1) * 6 * b + Math.sin(t * 3.1 + 1) * 3 * w,
        0,
        0,
      ],
      shinR: [Math.sin(t * 0.58) * 6 * b - Math.sin(t * 3.1 + 1) * 3 * w, 0, 0],
      body: [Math.sin(t * 0.4) * 2.4 * b, 0, Math.sin(t * 0.33) * 2 * b],
    };
  for (const n of man.order) {
    const [p, o] = man.J[n],
      a = id[n] || Z3,
      c = fl[n] || Z3,
      e = add3[n] || Z3,
      f = fl[n + "+"] || Z3,
      g = id[n + "+"] || Z3,
      r = Ro(
        (mix(a[0], c[0], w) + e[0]) * RAD,
        (mix(a[1], c[1], w) + e[1]) * RAD,
        (mix(a[2], c[2], w) + e[2]) * RAD,
      );
    let m = Tr(
      o[0] + mix(g[0], f[0], w),
      o[1] + mix(g[1], f[1], w),
      o[2] + mix(g[2], f[2], w),
    );
    m =
      n === "body" ? mul(mul(mul(m, Tr(0, 1, 0)), r), Tr(0, -1, 0)) : mul(m, r);
    W4[n] = p ? mul(W4[p], m) : m;
  }
  return W4;
}
let pf = null,
  pK = 0;
const mv = { x: 0, y: 0, z: 0, s: 0, vx: 0, vy: 0 };
function motion() {
  // how the view moves, in screens per second
  if (pf && dt > 0) {
    const p = proj(pf);
    let x = -(p[0] - cam.cx) / dt / Math.min(W, H),
      y = (p[1] - cam.cy) / dt / Math.min(W, H);
    const z = Math.log(cam.K / pK) / dt,
      l = Math.hypot(x, y);
    if (l > 3) {
      x *= 3 / l;
      y *= 3 / l;
    }
    const k = 1 - Math.exp(-dt * 9);
    mv.x += (x - mv.x) * k;
    mv.y += (y - mv.y) * k;
    mv.z += (clamp(z, -4, 4) - mv.z) * k;
    mv.s = Math.hypot(mv.x, mv.y, mv.z * 0.75);
  }
  pf = cam.f;
  pK = cam.K;
}
function flyQ(h, b) {
  const dn = [0, -1, h[2] < 0 ? -0.35 : 0.25];
  let bl = norm(add(dn, h, -dot(dn, h)));
  if (b) bl = rotv(bl, h, b);
  return qB(cross(h, bl), h, bl);
}
function manStep() {
  const s = mv.s,
    w = sst(0.05, 0.42, s);
  mn.w += (w - mn.w) * (1 - Math.exp(-dt * (w > mn.w ? 4.2 : 1.5)));
  mn.heat += (clamp(s * 1.1, 0, 1) - mn.heat) * (1 - Math.exp(-dt * 5));
  if (s > 0.04) {
    const z = -mv.z * 0.75,
      tx = clamp((cam.cx - mn.x) / (Math.min(W, H) * 0.3), -1, 1),
      q = Math.abs(z),
      sd = tx < -0.08 ? -1 : 1,
      e = z < 0 ? [tx * 0.8 + 0.16 * sd, 1.12] : [-sd * 1.05, -0.16],
      h = norm([mv.x + e[0] * q, mv.y + e[1] * q, z]),
      k = 1 - Math.exp(-dt * 4.5);
    mn.h = norm(
      add(
        mn.h.map((x) => x * (1 - k)),
        h,
        k,
      ),
    );
  }
  const home = !cur || sp.on,
    b = Math.min(W, H);
  let X, Y, S;
  if (sp.on) {
    X = W * 0.86;
    Y = H * 0.24;
    S = b * 0.17;
  } else if (!cur) {
    X = W * (WD ? 0.5 : 0.3);
    S = clamp(b * 0.36, 110, 210);
    Y = area.y + area.h - S * (WD ? 0.42 : 0.5);
  } else {
    X = area.x + area.w - clamp(area.w * 0.13, 44, 120);
    Y = area.y + area.h - clamp(area.h * 0.14, 50, 120);
    S = clamp(b * 0.235, 88, 150);
  }
  const w2 = mn.w;
  if (!sp.on) {
    X = mix(X, cam.cx + (X > cam.cx + 30 ? area.w * 0.1 : 0), w2 * 0.85);
    Y = mix(Y, cam.cy + area.h * 0.24, w2 * 0.85);
    S *= 1 + 0.42 * w2;
  }
  Y += Math.sin(now * 0.8) * 5 * (1 - w2) + Math.sin(now * 2.3) * 2 * w2;
  X += Math.sin(now * 0.53) * 4 * (1 - w2) + Math.sin(now * 1.7) * 3 * w2;
  const k = 1 - Math.exp(-dt * 2.6);
  if (!mn.i) {
    mn.x = X;
    mn.y = Y;
    mn.s = S;
    mn.i = 1;
  }
  mn.x += (X - mn.x) * k;
  mn.y += (Y - mn.y) * k;
  mn.s += (S - mn.s) * k;
  // target orientation
  const qf = flyQ(mn.h, clamp(-mv.x * 0.5, -0.7, 0.7) * (mn.h[2] < 0 ? 1 : -1));
  mn.yaw = (home ? 0.42 : -0.62) + Math.sin(now * 0.21) * 0.34;
  const tl = 0.1 * Math.sin(now * 0.37),
    y = norm([tl + 0.08, 1, 0.06]),
    f0 = [Math.sin(mn.yaw), 0.04, Math.cos(mn.yaw)],
    z = norm(add(f0, y, -dot(f0, y))),
    qi = qB(cross(y, z), y, z);
  const qt = qS(qi, qf, sst(0.08, 0.8, mn.w));
  mn.q = qS(mn.q, qt, 1 - Math.exp(-dt * 5));
  if (mn.spin > 0) {
    mn.spin = Math.max(0, mn.spin - dt * 0.62);
  }
}
const manProj = (p) => {
  const w = DIST - p[2],
    f = (mn.s * DIST) / 1.87;
  return [mn.x + (p[0] * f) / w, mn.y - (p[1] * f) / w, w];
};
let mT = null;
function manTarget(n) {
  if (mT && mT.n >= n && mT.n < n * 1.7) return mT;
  const G = gl,
    a = mT;
  if (a) {
    G.deleteTexture(a.t);
    G.deleteFramebuffer(a.f);
    G.deleteFramebuffer(a.g);
    G.deleteRenderbuffer(a.c);
    G.deleteRenderbuffer(a.d);
  }
  const o = { n: Math.min(2048, Math.ceil((n * 1.15) / 64) * 64) },
    S = Math.min(4, G.getParameter(G.MAX_SAMPLES));
  n = o.n;
  o.c = G.createRenderbuffer();
  G.bindRenderbuffer(G.RENDERBUFFER, o.c);
  G.renderbufferStorageMultisample(G.RENDERBUFFER, S, G.RGBA8, n, n);
  o.d = G.createRenderbuffer();
  G.bindRenderbuffer(G.RENDERBUFFER, o.d);
  G.renderbufferStorageMultisample(
    G.RENDERBUFFER,
    S,
    G.DEPTH_COMPONENT24,
    n,
    n,
  );
  o.f = G.createFramebuffer();
  G.bindFramebuffer(G.FRAMEBUFFER, o.f);
  G.framebufferRenderbuffer(
    G.FRAMEBUFFER,
    G.COLOR_ATTACHMENT0,
    G.RENDERBUFFER,
    o.c,
  );
  G.framebufferRenderbuffer(
    G.FRAMEBUFFER,
    G.DEPTH_ATTACHMENT,
    G.RENDERBUFFER,
    o.d,
  );
  o.t = G.createTexture();
  G.bindTexture(G.TEXTURE_2D, o.t);
  G.texStorage2D(G.TEXTURE_2D, 2, G.RGBA8, n, n);
  G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.LINEAR_MIPMAP_LINEAR);
  G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE);
  G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE);
  o.g = G.createFramebuffer();
  G.bindFramebuffer(G.FRAMEBUFFER, o.g);
  G.framebufferTexture2D(
    G.FRAMEBUFFER,
    G.COLOR_ATTACHMENT0,
    G.TEXTURE_2D,
    o.t,
    0,
  );
  return (mT = o);
}
// drawn into its own antialiased buffer first, then placed in the picture
function manDraw() {
  const f = DIST / 1.87,
    Q = qM(mn.q),
    W4 = poseM(mn.w),
    v = Math.min(2048, Math.round(mn.s * 2 * dpr * 1.3)),
    o = manTarget(v);
  let M = mul(Tr(0, 0, -DIST), Q);
  if (mn.spin > 0) {
    const a = sst(0, 1, mn.spin) * TAU;
    M = mul(M, Ro(mn.w > 0.4 ? 0 : -a, mn.w > 0.4 ? a : 0, 0));
  }
  M = mul(M, Tr(0, -0.97, 0));
  gl.bindFramebuffer(gl.FRAMEBUFFER, o.f);
  gl.viewport(0, 0, v, v);
  gl.clearColor(0, 0, 0, 0);
  gl.clearDepth(1);
  gl.depthMask(true);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(pMan.p);
  const u = pMan.u;
  gl.uniform4f(u.uQ, f, f, 0, 0);
  gl.uniformMatrix3fv(u.uB, false, B3());
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tSky);
  gl.uniform1i(u.uS, 0);
  const am = (cur && cur.amb) || [0.1, 0.14, 0.24],
    a = cur ? 0.75 : 0.25;
  gl.uniform3f(
    u.uA1,
    mix(0.13, am[0] * 0.75, a),
    mix(0.18, am[1] * 0.75, a),
    mix(0.3, am[2] * 0.8, a),
  );
  gl.uniform3f(u.uA2, 0.05, cur ? 0.05 : 0.1, cur ? 0.07 : 0.19);
  gl.uniform1f(u.uY, mn.heat);
  gl.uniform1f(u.uO, 1);
  gl.bindVertexArray(man.vao);
  for (const n of man.order) {
    const e = n[n.length - 1],
      k = e === "L" || e === "R" ? n.slice(0, -1) : n,
      [i, c, p] = man.P[k];
    let m = mul(M, W4[n]);
    if (e === "R") for (let q = 0; q < 4; q++) m[q] = -m[q];
    gl.uniformMatrix4fv(u.uM, false, m);
    gl.uniform1i(u.uP, p);
    gl.drawElements(gl.TRIANGLES, c, gl.UNSIGNED_SHORT, i * 2);
    if (k === "foot")
      mn.foot[e === "L" ? 0 : 1] = [
        m[12] - m[4] * 0.05,
        m[13] - m[5] * 0.05,
        m[14] - m[6] * 0.05 + DIST,
      ];
  }
  gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, o.f);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, o.g);
  gl.blitFramebuffer(0, 0, v, v, 0, 0, v, v, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, cv.width, cv.height);
  gl.bindTexture(gl.TEXTURE_2D, o.t);
  gl.generateMipmap(gl.TEXTURE_2D);
  mn.uv = v / o.n;
}
function manPass() {
  if (!man || mn.o < 0.01) return;
  const s = mn.s,
    e = mn.uv,
    x0 = ((mn.x - s) / W) * 2 - 1,
    x1 = ((mn.x + s) / W) * 2 - 1,
    y0 = 1 - ((mn.y + s) / H) * 2,
    y1 = 1 - ((mn.y - s) / H) * 2;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(pImg.p);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, mT.t);
  gl.uniform1i(pImg.u.uS, 0);
  gl.uniform1f(pImg.u.uA, mn.o);
  gl.uniform1f(pImg.u.uM, 0);
  gl.uniform1f(pImg.u.uF, 0);
  gl.bindVertexArray(dynQ);
  gl.bindBuffer(gl.ARRAY_BUFFER, quadB);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([
      x0,
      y0,
      0,
      0,
      x1,
      y0,
      e,
      0,
      x0,
      y1,
      0,
      e,
      x1,
      y0,
      e,
      0,
      x1,
      y1,
      e,
      e,
      x0,
      y1,
      0,
      e,
    ]),
    gl.DYNAMIC_DRAW,
  );
  gl.drawArrays(gl.TRIANGLES, 0, 6);
}
// ---------- dust and trail ----------
const N1 = still ? 0 : 90,
  N2 = still ? 0 : 120,
  dust = [],
  tr = [];
for (let i = 0; i < N1; i++)
  dust.push([
    Math.random() * 6 - 3,
    Math.random() * 8 - 4,
    Math.random() * 7 - 3.4,
    0.4 + Math.random() * 0.6,
  ]);
for (let i = 0; i < N2; i++) tr.push({ l: 0 });
let ti = 0,
  te = 0;
const sB = new Float32Array((N1 + N2) * 48),
  dB = new Float32Array((N1 + N2 + 4) * 8),
  segB = gl.createBuffer(),
  dynS = vao("s", [
    [segB, 0, 4, gl.FLOAT, false, 32, 0],
    [segB, 1, 4, gl.FLOAT, false, 32, 16],
  ]);
function seg(o, x0, y0, x1, y1, w0, w1, r, g, b, a0, a1) {
  let dx = x1 - x0,
    dy = y1 - y0;
  const l = Math.hypot(dx, dy);
  if (l < 0.6) {
    dx = 0.7;
    dy = 0;
  } else {
    dx /= l;
    dy /= l;
  }
  const nx = -dy,
    ny = dx,
    v = (x, y, s, w, a) => {
      sB[o++] = x + nx * s * w;
      sB[o++] = y + ny * s * w;
      sB[o++] = s;
      sB[o++] = 0;
      sB[o++] = r;
      sB[o++] = g;
      sB[o++] = b;
      sB[o++] = a;
    };
  v(x0, y0, -1, w0, a0);
  v(x0, y0, 1, w0, a0);
  v(x1, y1, -1, w1, a1);
  v(x0, y0, 1, w0, a0);
  v(x1, y1, 1, w1, a1);
  v(x1, y1, -1, w1, a1);
  return o;
}
function fxPass() {
  if (still || sp.on) return;
  const h = [mv.x, mv.y, -mv.z * 0.75],
    s = mv.s;
  let o = 0;
  const a = sst(0.12, 1.1, s) * 0.5;
  if (a > 0.01)
    for (const d of dust) {
      d[0] -= h[0] * dt * 2.2;
      d[1] -= h[1] * dt * 2.2;
      d[2] -= h[2] * dt * 3;
      for (const [i, m] of [
        [0, 3],
        [1, 4],
        [2, 3.5],
      ]) {
        if (d[i] > m) d[i] -= 2 * m;
        else if (d[i] < -m) d[i] += 2 * m;
      }
      const w = 4 - d[2],
        q = [d[0] + h[0] * 0.05, d[1] + h[1] * 0.05, d[2] + h[2] * 0.1],
        w2 = 4 - q[2];
      if (w < 0.5 || w2 < 0.5) continue;
      const F = Math.max(W, H) * 0.62;
      o = seg(
        o,
        cam.cx + (d[0] * F) / w,
        cam.cy - (d[1] * F) / w,
        cam.cx + (q[0] * F) / w2,
        cam.cy - (q[1] * F) / w2,
        (0.9 / w) * 2.2,
        0.4,
        0.75,
        0.86,
        1,
        a * d[3] * sst(7.4, 5, w) * sst(0.5, 1.1, w),
        0,
      );
    }
  // exhaust from the boots
  const sp0 = clamp(s, 0, 2),
    e = sst(0.1, 0.5, s) * 70;
  te += e * dt * (mn.o > 0.5 ? 1 : 0);
  while (te > 1) {
    te--;
    const f = mn.foot[ti & 1],
      p = tr[ti++ % N2],
      j = () => Math.random() - 0.5;
    p.p = [f[0] + j() * 0.05, f[1] + j() * 0.05, f[2] + j() * 0.05];
    p.v = [
      -mn.h[0] * (1.3 + sp0) + j() * 0.22,
      -mn.h[1] * (1.3 + sp0) + j() * 0.22,
      -mn.h[2] * (1.3 + sp0) + j() * 0.22,
    ];
    p.l = 1;
    p.k = 0.9 + Math.random() * 0.7;
  }
  let m = 0;
  for (const p of tr) {
    if (p.l <= 0) continue;
    p.l -= dt * p.k;
    if (p.l <= 0) continue;
    p.p = add(p.p, p.v, dt);
    if (DIST - p.p[2] < 0.8) {
      p.l = 0;
      continue;
    }
    const c = manProj(p.p),
      b = manProj(add(p.p, p.v, -0.07)),
      z = DIST / c[2],
      l = p.l * p.l;
    o = seg(o, c[0], c[1], b[0], b[1], 1.6 * z, 0.5, 0.62, 0.86, 1, l * 0.5, 0);
    dB.set(
      [c[0], c[1], (5 + 9 * (1 - p.l)) * z, 0, 0.45, 0.72, 1, l * 0.42],
      m,
    );
    m += 8;
  }
  // engine glow
  if (mn.heat > 0.03)
    for (const f of mn.foot) {
      const c = manProj(f);
      dB.set(
        [
          c[0],
          c[1],
          (mn.s * 0.34 * DIST) / c[2],
          0,
          0.35,
          0.66,
          1,
          mn.heat * 0.6 * mn.o,
        ],
        m,
      );
      m += 8;
    }
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  if (o) {
    gl.useProgram(pSeg.p);
    gl.uniform3f(pSeg.u.uV, W, H, dpr);
    gl.bindVertexArray(dynS);
    gl.bindBuffer(gl.ARRAY_BUFFER, segB);
    gl.bufferData(gl.ARRAY_BUFFER, sB.subarray(0, o), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLES, 0, o / 8);
  }
  if (m) {
    gl.useProgram(pDot.p);
    gl.uniform3f(pDot.u.uV, W, H, dpr);
    gl.bindVertexArray(dynD);
    gl.bindBuffer(gl.ARRAY_BUFFER, dotB);
    gl.bufferData(gl.ARRAY_BUFFER, dB.subarray(0, m), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.POINTS, 0, m / 8);
  }
}
