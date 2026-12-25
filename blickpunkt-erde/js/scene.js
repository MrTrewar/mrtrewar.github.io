"use strict";
// Himmel, Sterne, Bildebenen, Beschriftung
// ---------- sky ----------
let tSky = null,
  tAtl = null,
  stA = null,
  stB = null,
  stN = null,
  sky = null,
  lineV = null,
  lineN = 0,
  dt = 0.016,
  now = 0,
  nearMix = 0;
const needRes = () => 206264.8 / (cam.K * dpr),
  split = { v: 1, x: 9e9 },
  FM = 0.52;
async function loadStars(u) {
  const j = await (await fetch(BASE + u)).json(),
    b = buf(b64(j.d));
  return {
    v: vao(u, [
      [b, 0, 3, gl.SHORT, true, 8, 0],
      [b, 1, 2, gl.UNSIGNED_BYTE, true, 8, 6],
    ]),
    n: j.n,
  };
}
async function loadSky() {
  sky = await (await fetch(BASE + "sky.json")).json();
  const o = [];
  for (const c of sky.con) {
    c.d = dir(c.c[0], c.c[1]);
    c.n = c.n.replace(/[\u2000-\u200a]/g, " ");
    for (const p of c.l)
      for (let i = 2; i < p.length; i += 2) {
        const a = dir(p[i - 2], p[i - 1]),
          b = dir(p[i], p[i + 1]),
          n = Math.max(1, Math.ceil(sepA(a, b) / RAD / 2.5)),
          g = [0.0, 1];
        for (let j = 0; j < n; j++) {
          const q = norm(
              add(
                a.map((x) => x * (1 - j / n)),
                b,
                j / n,
              ),
            ),
            r = norm(
              add(
                a.map((x) => x * (1 - (j + 1) / n)),
                b,
                (j + 1) / n,
              ),
            );
          o.push(...q, ...r);
        }
      }
  }
  const b = buf(new Float32Array(o));
  lineV = vao("con", [
    [b, 0, 3, gl.FLOAT, false, 24, 0],
    [b, 1, 3, gl.FLOAT, false, 24, 12],
  ]);
  gl.bindVertexArray(lineV);
  gl.vertexAttribDivisor(0, 1);
  gl.vertexAttribDivisor(1, 1);
  gl.bindVertexArray(null);
  lineN = o.length / 6;
  sky.names.forEach((s) => (s.d = dir(s[0], s[1])));
  const n = sky.near.length / 4,
    a = new ArrayBuffer(n * 16),
    F = new Float32Array(a),
    U = new Uint8Array(a);
  for (let i = 0; i < n; i++) {
    const d = dir(sky.near[i * 4], sky.near[i * 4 + 1]);
    F.set(d, i * 4);
    U[i * 16 + 12] = clamp((sky.near[i * 4 + 2] + 2) * 20, 0, 255);
    U[i * 16 + 13] = clamp((sky.near[i * 4 + 3] + 0.5) * 100, 0, 255);
  }
  const c = buf(a);
  stN = {
    v: vao("near", [
      [c, 0, 3, gl.FLOAT, false, 16, 0],
      [c, 1, 2, gl.UNSIGNED_BYTE, true, 16, 12],
    ]),
    n,
  };
}
function skyPass(B, cx, cy, K, dim) {
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(pSky.p);
  gl.bindVertexArray(empty);
  const u = pSky.u;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tSky);
  gl.uniform1i(u.uS, 0);
  gl.uniformMatrix3fv(u.uB, false, B);
  gl.uniform4f(u.uC, cx, H - cy, K, dpr);
  gl.uniform4f(u.uV, W, H, 0, 0);
  gl.uniform1f(u.uL, Math.max(0, Math.log2(4096 / (TAU * K * dpr)) + 0.2));
  gl.uniform1f(u.uD, dim);
  gl.uniform1f(u.uT, now);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function earthPass(e, hor) {
  if (e < 0.004) return;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(pEar.p);
  gl.bindVertexArray(empty);
  const u = pEar.u;
  gl.uniform4f(u.uC, 0, 0, 1, dpr);
  gl.uniform4f(u.uV, W, H, hor, 0);
  gl.uniform1f(u.uE, e);
  gl.uniform1f(u.uT, now);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
const camU = (u, B, cx, cy, K) => {
  gl.uniformMatrix3fv(u.uB, false, B);
  gl.uniform4f(u.uC, cx, H - cy, K, dpr);
  gl.uniform2f(u.uV, W, H);
};
function starPass(B, cx, cy, K, M, G, mixN, tw) {
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.useProgram(pStar.p);
  const u = pStar.u;
  camU(u, B, cx, cy, K);
  gl.uniform1f(u.uM, M);
  gl.uniform1f(u.uT, now);
  gl.uniform1f(u.uW, tw);
  const d = (s, g) => {
    if (!s || g < 0.01) return;
    gl.uniform1f(u.uG, g);
    gl.bindVertexArray(s.v);
    gl.drawArrays(gl.POINTS, 0, s.n);
  };
  d(stA, G * (1 - mixN));
  if (M > 3.4) d(stB, G * (1 - mixN));
  d(stN, G * mixN);
}
function linePass(B, cx, cy, K, a) {
  if (!lineN || a < 0.004) return;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.useProgram(pLine.p);
  camU(pLine.u, B, cx, cy, K);
  gl.uniform4f(pLine.u.uA, 0.45 * a, 0.62 * a, 1 * a, 0);
  gl.bindVertexArray(lineV);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, lineN);
}
// ---------- image layers ----------
const viewR = () =>
  2 *
  Math.atan(
    Math.hypot(Math.max(cam.cx, W - cam.cx), Math.max(cam.cy, H - cam.cy)) /
      (2 * cam.K),
  );
let vR = 1;
const seen = (l) => sepA(l.c, cam.f) < l.r + vR,
  qv = new Float32Array(14 * 14 * 24);
function drawLayer(l, al, mode, fe) {
  const k = l.k,
    n = k + 1,
    V = l.V,
    P = l.P || (l.P = new Float64Array(n * n * 2)),
    f = cam.f,
    u = cam.u,
    K = cam.K;
  for (let i = 0, j = 0, m = n * n; i < m; i++, j += 3) {
    const x = V[j],
      y = V[j + 1],
      z = V[j + 2],
      c = x * f[0] + y * f[1] + z * f[2];
    if (c < -0.4) return;
    const s = (2 * K) / (1 + c);
    P[2 * i] = ((cam.cx + s * (x * R[0] + y * R[1] + z * R[2])) / W) * 2 - 1;
    P[2 * i + 1] =
      1 - ((cam.cy - s * (x * u[0] + y * u[1] + z * u[2])) / H) * 2;
  }
  let o = 0;
  const put = (i, a, b) => {
    qv[o++] = P[2 * i];
    qv[o++] = P[2 * i + 1];
    qv[o++] = a / k;
    qv[o++] = b / k;
  };
  for (let y = 0; y < k; y++)
    for (let x = 0; x < k; x++) {
      const a = y * n + x,
        b = a + 1,
        c = a + n,
        d = c + 1,
        X0 = Math.min(P[2 * a], P[2 * b], P[2 * c], P[2 * d]),
        X1 = Math.max(P[2 * a], P[2 * b], P[2 * c], P[2 * d]),
        Y0 = Math.min(P[2 * a + 1], P[2 * b + 1], P[2 * c + 1], P[2 * d + 1]),
        Y1 = Math.max(P[2 * a + 1], P[2 * b + 1], P[2 * c + 1], P[2 * d + 1]);
      if (X1 < -1 || X0 > 1 || Y1 < -1 || Y0 > 1) continue;
      put(a, x, y);
      put(b, x + 1, y);
      put(c, x, y + 1);
      put(b, x + 1, y);
      put(d, x + 1, y + 1);
      put(c, x, y + 1);
    }
  if (!o) return;
  gl.bindVertexArray(dynQ);
  gl.bindBuffer(gl.ARRAY_BUFFER, quadB);
  gl.bufferData(gl.ARRAY_BUFFER, qv.subarray(0, o), gl.DYNAMIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D, l.tex);
  gl.uniform1f(pImg.u.uA, al);
  gl.uniform1f(pImg.u.uM, mode);
  gl.uniform1f(pImg.u.uF, fe);
  gl.drawArrays(gl.TRIANGLES, 0, o / 4);
}
const sets = new Map();
function setOf(a) {
  let s = sets.get(a);
  if (!s) {
    s = a.l
      .map((n) => L[n])
      .filter(Boolean)
      .sort((p, q) => p.z - q.z || q.s - p.s);
    s.forEach((l) => {
      l.par = Math.min(...s.filter((m) => m.z < l.z).map((m) => m.s));
      l.con = l.n[0] === "o";
    });
    sets.set(a, s);
  }
  return s;
}
function drawSet(a, al, mode, fe, pr = 0) {
  const r = needRes();
  for (const l of setOf(a)) {
    if (
      l.con ? l.big * RAD * cam.K < 24 && l.z > 0 : l.z > 0 && r > l.par * 1.02
    )
      continue;
    if (!seen(l)) continue;
    l.seen = frame;
    if (!l.tex) {
      want(l, pr + l.z * 10 + sepA(l.c, cam.f) / (vR + 1e-9));
      continue;
    }
    if (l.a < 1) l.a = Math.min(1, l.a + dt * 2.4);
    drawLayer(
      l,
      al * l.a * (l.con && l.z === 0 && a.l.length > 1 ? 0.34 : 1),
      mode,
      l.con && l.z === 0 ? 0.05 : fe,
    );
  }
}
const altOf = (t) => t.alt && t.alt[t.sel || 0];
function imagePass() {
  gl.useProgram(pImg.p);
  gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(pImg.u.uS, 0);
  gl.enable(gl.BLEND);
  const K = cam.K;
  // wide-field surroundings
  const ca = sst(650, 2600, K) * mix(1, 0.26, sst(4e3, 1.7e4, K));
  if (ca > 0.01) {
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    for (const n of D.X) {
      const l = L[n];
      if (!seen(l)) continue;
      l.seen = frame;
      if (!l.tex) {
        want(l, 30);
        continue;
      }
      l.a = Math.min(1, l.a + dt * 1.5);
      drawLayer(l, ca * l.a * (D.XA[n] || 1), 0, 0.1);
    }
  }
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform1f(pImg.u.uX, Math.round(split.x * dpr));
  const o = T.filter((t) => t !== cur);
  if (cur) o.push(cur);
  for (const t of o) {
    const px = t.w * RAD * K;
    if (px < 12 || sepA(t.d, cam.f) > vR + t.w * RAD) continue;
    const al = sst(12, 50, px),
      fe = t.g === "neu" ? 0 : 0.012,
      A = altOf(t);
    if (t === cur && A && split.v < 0.999) {
      drawSet(A, al, split.v < 0.001 ? 0 : -1, fe, 1);
      if (split.v > 0.001) drawSet(t.neu, al, 1, fe);
    } else drawSet(t.neu, al, 0, fe, t === cur ? 0 : 40);
  }
}
// ---------- markers and labels ----------
const marks = T.map((t) => {
  const b = document.createElement("button");
  b.className = "mk" + (t.g === "neu" ? " n" : "");
  b.setAttribute("aria-label", t.k + " ansteuern");
  b.innerHTML = "<i></i><span></span>";
  b.lastChild.textContent = t.k;
  b.onclick = () => select(t);
  $("marks").append(b);
  return { t, b, w: t.k.length * 7.4 + 10, on: null, q: null };
});
marks.sort(
  (a, b) =>
    (a.t.g === "neu" ? 0 : 1) - (b.t.g === "neu" ? 0 : 1) || a.t.i - b.t.i,
);
function markPass() {
  const bx = [],
    bot =
      H -
      ($("dock").classList.contains("hid") ? 0 : $("dock").offsetHeight - 50);
  for (const m of marks) {
    const t = m.t,
      px = t.w * RAD * cam.K;
    let on = !sp.on && t !== cur && px < 70;
    let x = 0,
      y = 0;
    if (on) {
      const p = proj(t.d);
      x = p[0];
      y = p[1];
      on = p[2] > -0.3 && x > 4 && x < W - 4 && y > 50 && y < bot;
      if (on && cur && link && t !== link.b) on = false;
    }
    if (on !== m.on) {
      m.on = on;
      m.b.hidden = !on;
    }
    if (!on) continue;
    m.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    const b = [x - m.w / 2, y - 14, x + m.w / 2, y + 34],
      q =
        x - m.w / 2 < 2 ||
        x + m.w / 2 > W - 2 ||
        bx.some(
          (c) => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1],
        );
    if (!q) bx.push(b);
    else bx.push([x - 12, y - 12, x + 12, y + 12]);
    if (q !== m.q) {
      m.q = q;
      m.b.classList.toggle("q", q);
    }
  }
  return bx;
}
let link = null,
  labDirty = false;
const F1 = '"Red Hat Text",system-ui,sans-serif',
  txt = (s, x, y, c, f, al = "center") => {
    lab.font = f;
    lab.textAlign = al;
    lab.fillStyle = c;
    lab.fillText(s, x, y);
  };
function halo(s, x, y, c, f, al) {
  lab.font = f;
  lab.textAlign = al || "center";
  lab.lineJoin = "round";
  lab.lineWidth = 4;
  lab.strokeStyle = "rgba(3,6,14,.72)";
  lab.strokeText(s, x, y);
  lab.fillStyle = c;
  lab.fillText(s, x, y);
}
function labelPass(bx) {
  lab.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (labDirty) lab.clearRect(0, 0, W, H);
  labDirty = false;
  if (sp.on) return;
  const K = cam.K;
  if (sky) {
    const a = 0.62 * sst(Kmin * 0.6, Kmin * 1.15, K) * (1 - sst(5e3, 1.3e4, K)),
      hit = (x, y, w) =>
        bx.some(
          (c) => x - w < c[2] && x + w > c[0] && y - 12 < c[3] && y + 6 > c[1],
        );
    if (a > 0.02) {
      labDirty = true;
      for (const c of sky.con) {
        if (c.r > (K < 520 ? 1 : K < 1100 ? 2 : 3)) continue;
        const p = proj(c.d);
        if (p[2] < -0.2 || p[0] < -40 || p[0] > W + 40 || p[1] < 60 || p[1] > H)
          continue;
        const w = c.n.length * 3.6;
        if (hit(p[0], p[1], w)) continue;
        txt(c.n, p[0], p[1], `rgba(160,188,245,${a})`, "500 13px " + F1);
      }
      const b = 0.75 * sst(420, 800, K) * (1 - sst(9e3, 2e4, K));
      if (b > 0.02)
        for (const s of sky.names) {
          const p = proj(s.d),
            c = s[5],
            x = p[0] + (c ? 0 : 9),
            y = p[1] + (c ? -c * RAD * K - 8 : 4);
          if (
            p[2] < 0 ||
            p[0] < 0 ||
            p[0] > W ||
            Math.min(p[1], y) < 60 ||
            p[1] > H ||
            (c ? hit(x, y, s[3].length * 3.6) : hit(p[0] + 30, p[1], 30))
          )
            continue;
          txt(
            s[3],
            x,
            y,
            `rgba(236,241,252,${b})`,
            "400 13px " + F1,
            c ? "center" : "left",
          );
        }
    }
  }
  if (cur && cur.spots && !link && !fly) {
    labDirty = true;
    let o = null;
    for (const s of cur.spots) {
      const p = proj(s.d || (s.d = dir(s.ra, s.de))),
        r = clamp(s.f * RAD * K * 0.5, 9, 1e5);
      if (
        r > Math.min(area.w, area.h) * 0.42 ||
        s.f * RAD * K < 16 ||
        p[0] < area.x ||
        p[0] > area.x + area.w ||
        p[1] < area.y ||
        p[1] > area.y + area.h
      )
        continue;
      const q = Math.min(r, 26);
      lab.strokeStyle = "rgba(255,255,255,.85)";
      lab.lineWidth = 1.5;
      lab.beginPath();
      lab.arc(p[0], p[1], q, -0.6, 1.2);
      lab.moveTo(p[0] + q * Math.cos(2.54), p[1] + q * Math.sin(2.54));
      lab.arc(p[0], p[1], q, 2.54, 4.34);
      lab.stroke();
      const wd =
        ((lab.font = "700 13px " + F1), lab.measureText(s.n).width / 2 + 6);
      const lx = clamp(p[0], area.x + wd, area.x + area.w - wd),
        up =
          o &&
          Math.abs(o[0] - lx) < o[2] + wd &&
          Math.abs(o[1] - p[1] - q) < 34,
        ly = up ? p[1] - q - 8 : p[1] + q + 17;
      halo(s.n, lx, ly, "#fff", "700 13px " + F1);
      o = [lx, p[1] + q, wd];
    }
  }
  if (link) {
    labDirty = true;
    link.t = Math.min(1, link.t + dt * 0.8);
    const a = link.a.d,
      b = link.b.d,
      g = sepA(a, b),
      ax = norm(cross(a, b)),
      n = 64,
      e = sst(0, 1, link.t);
    lab.lineWidth = 2;
    lab.strokeStyle = "#ffd9a8";
    lab.setLineDash([2, 7]);
    lab.lineCap = "round";
    lab.beginPath();
    let pen = false,
      mid = null;
    for (let i = 0; i <= n * e; i++) {
      const p = proj(rotv(a, ax, (g * i) / n));
      if (p[2] < -0.5) {
        pen = false;
        continue;
      }
      pen ? lab.lineTo(p[0], p[1]) : lab.moveTo(p[0], p[1]);
      pen = true;
      if (i === n / 2) mid = p;
    }
    lab.stroke();
    lab.setLineDash([]);
    for (const t of [link.a, link.b]) {
      const p = proj(t.d);
      if (p[2] < -0.3) continue;
      lab.beginPath();
      lab.arc(p[0], p[1], 7, 0, TAU);
      lab.strokeStyle = "#fff";
      lab.stroke();
      if (t === link.a) halo(t.k, p[0], p[1] + 26, "#fff", "700 14px " + F1);
    }
    if (mid && e > 0.6) {
      const w = Math.max(80, 0);
      halo(
        deg(g / RAD) + " am Himmel",
        clamp(mid[0], w, W - w),
        mid[1] - 26,
        "#ffd9a8",
        "700 16px " + F1,
      );
      halo(
        lj(d3(link.a, link.b)) + " im Raum",
        clamp(mid[0], w, W - w),
        mid[1] - 8,
        "#fff",
        "400 14px " + F1,
      );
    }
  }
}
const d3 = (a, b) => {
  const c = Math.cos(sepA(a.d, b.d));
  return Math.sqrt(
    Math.max(0, a.dist * a.dist + b.dist * b.dist - 2 * a.dist * b.dist * c),
  );
};
const nf = (x, d = 0) =>
    x.toLocaleString("de-DE", {
      maximumFractionDigits: d,
      minimumFractionDigits: 0,
    }),
  r2 = (x) => {
    const p = 10 ** (Math.floor(Math.log10(x)) - 1);
    return Math.round(x / p) * p;
  };
const deg = (x) =>
  x >= 1
    ? nf(x, x < 10 ? 1 : 0) + "°"
    : x * 60 >= 1
      ? nf(x * 60, x * 60 < 10 ? 1 : 0) + "′"
      : nf(x * 3600, x * 3600 < 10 ? 1 : 0) + "″";
const lj = (x, r = true) => {
  if (r) x = r2(x);
  return x >= 1e9
    ? nf(x / 1e9, 1) + " Mrd. Lj"
    : x >= 1e6
      ? nf(x / 1e6, x < 1e7 ? 1 : 0) + " Mio. Lj"
      : nf(x) + " Lj";
};
