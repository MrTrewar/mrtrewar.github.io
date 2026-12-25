"use strict";
// Bildschleife und Start
// ---------- every frame ----------
let last = 0,
  slow = 0,
  cnt = 0,
  started = false,
  autoT = 0;
const dprMax = Math.min(window.devicePixelRatio || 1, 2),
  dprMin = Math.min(1, dprMax);
function autoSel() {
  if (fly || link || sp.on || tour.on || (pts.size && moved < 6)) return;
  const m = Math.min(area.w, area.h);
  if (cur) {
    if (cam.K * cur.w * RAD < m * 0.16 && cam.K < viewK(cur.w, cur.h) * 0.3) {
      ++ver;
      stopWipe();
      cur = null;
      mark("");
      show("card", 0);
      show("dock", 1);
      room();
      return;
    }
    if (sepA(cur.d, cam.f) < Math.max(cur.w * 0.8 * RAD, vR * 0.8)) return;
  }
  let b = null,
    s = 0;
  for (const t of T) {
    const px = t.w * RAD * cam.K,
      p = proj(t.d);
    if (
      px < m * 0.5 ||
      p[2] < 0 ||
      Math.hypot(p[0] - cam.cx, p[1] - cam.cy) > Math.max(px * 0.55, m * 0.3)
    )
      continue;
    if (!b || t.w < b.w) {
      b = t;
    }
  }
  if (b && b !== cur) select(b, { stay: true });
}
function step() {
  frame++;
  now += dt;
  if (fly) {
    fly.t += dt;
    const p = Math.min(1, fly.t / fly.dur),
      f = fly;
    f.step(p);
    if (p >= 1) {
      fly = null;
      f.done(true);
    }
  } else {
    if (zt) {
      const d = zt.r * (1 - Math.exp(-dt * 7));
      zt.r -= d;
      zoomAt(zt.x, zt.y, d);
      if (Math.abs(zt.r) < 0.002) zt = null;
    }
    if (hold) zoomAt(cam.cx, cam.cy, hold * dt * 1.5);
    if (inert && !pts.size) {
      const x = cam.cx,
        y = cam.cy;
      turn(unproj(x + inert[0] * dt, y + inert[1] * dt), unproj(x, y));
      const k = Math.exp(-dt * 3.1);
      inert[0] *= k;
      inert[1] *= k;
      if (Math.hypot(...inert) < 6) inert = null;
    }
    if (tour.on && cur && !still) cam.K *= Math.exp(dt * 0.012);
    rest += dt;
    if (!cur && !sp.on && !pts.size && !inert && !zt && !still && started) {
      const a = dt * 0.0065 * sst(1, 5, rest);
      cam.f = rotv(cam.f, [0, 0, 1], a);
      cam.u = rotv(cam.u, [0, 0, 1], a);
      basis();
    }
  }
  const k = 1 - Math.exp(-dt * 4.2);
  if (!pts.size || fly) {
    const x = cam.cx,
      y = cam.cy;
    cam.cx += (tc[0] - cam.cx) * k;
    cam.cy += (tc[1] - cam.cy) * k;
    if (!fly && !sp.on) {
      /* keep the target steady under the new centre */
    }
  }
  if (anim) {
    anim.t += dt;
    const p = Math.min(1, anim.t / anim.d),
      a = anim;
    setSplit(mix(a.a, a.b, sst(0, 1, p)));
    if (p >= 1) {
      anim = null;
      a.done(true);
    }
  }
  autoT += dt;
  if (autoT > 0.25) {
    autoT = 0;
    autoSel();
    if (
      cur &&
      !mine &&
      !anim &&
      !fly &&
      !link &&
      split.v > 0.5 &&
      split.v < 0.999 &&
      cam.K > 2.1 * viewK(cur.w, cur.h)
    )
      wipe(1, 900);
  }
  mn.o += ((started && man ? 1 : 0) - mn.o) * (1 - Math.exp(-dt * 1.6));
  motion();
  manStep();
  placeSplit();
  windStep();
}
function render() {
  if (man && mn.o > 0.01) manDraw();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, cv.width, cv.height);
  queue.clear();
  if (sp.on) {
    spacePass();
    manPass();
    markPass();
  } else {
    vR = viewR();
    const K = cam.K,
      B = B3(),
      e = link ? 0 : 1 - sst(Kmin * 1.02, Kmin * 2.1, K),
      dim = mix(mix(1.08, 0.55, sst(900, 5e3, K)), 0.13, sst(5e3, 2.4e4, K));
    const nr = T.some((t) => sepA(t.d, cam.f) < 2.1 * RAD)
      ? sst(2e4, 5e4, K)
      : 0;
    nearMix += (nr - nearMix) * (1 - Math.exp(-dt * 4));
    skyPass(B, cam.cx, cam.cy, K, dim);
    linePass(B, cam.cx, cam.cy, K, 0.2 * (1 - sst(3e3, 9e3, K)));
    starPass(
      B,
      cam.cx,
      cam.cy,
      K,
      3.05 + 2.2 * Math.log10(K / 300),
      1,
      nearMix,
      1 - sst(1e3, 8e3, K),
    );
    for (const n of pre) if (L[n] && !L[n].tex) want(L[n], -2);
    if (started && !lite && frame > 120 && queue.size < 2)
      for (const t of T)
        if (t.g === "neu") {
          const l = L[t.neu.l[0]];
          if (l.st === 0) {
            want(l, 90 + t.i);
            break;
          }
        }
    imagePass();
    earthPass(e, WD ? H * 0.27 : 252);
    fxPass();
    manPass();
    labelPass(markPass());
  }
  upload(fly ? 1 : 2);
  pump();
  if (frame % 50 === 0) evict();
  hud();
}
let hf = "";
function hud() {
  if (frame % 4 || sp.on) return;
  const f = fov(),
    n = f / FM,
    a = "Blickfeld " + deg(f),
    b =
      n >= 1.5
        ? nf(n) + " Vollmonde breit"
        : n >= 0.7
          ? "etwa ein Vollmond breit"
          : nf(1 / n) + "-mal schmaler als der Vollmond";
  if (a + b !== hf) {
    hf = a + b;
    $("fT").textContent = a;
    $("fS").textContent = b;
  }
  const px = FM * RAD * cam.K,
    m = $("moon");
  m.hidden = px < 12 || px > 46;
  if (!m.hidden) m.style.width = m.style.height = px + "px";
}
function tick(t) {
  requestAnimationFrame(tick);
  if (document.hidden) {
    last = 0;
    return;
  }
  const d = last ? (t - last) / 1000 : 0.016;
  last = t;
  dt = Math.min(d, 0.05);
  step();
  render();
  if (started && frame > 90) {
    slow += d;
    if (++cnt === 45) {
      const a = slow / 45;
      slow = cnt = 0;
      if (a > 0.034 && dpr > dprMin) {
        dpr = Math.max(dprMin, dpr - 0.35);
        layout();
      } else if (a < 0.0145 && dpr < dprMax && !mob) {
        dpr = Math.min(dprMax, dpr + 0.25);
        layout();
      }
    }
  }
}
let rz = 0;
addEventListener("resize", () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    layout();
    if (cur && !link) cam.K = clamp(cam.K, Kmin, Kmax());
  }, 60);
});
cv.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  say("Die Grafik wurde angehalten. Bitte lade die Seite neu.", 1e7);
});
// ---------- start ----------
setTimeout(() => {
  if (!started) $("bootN").hidden = false;
}, 6000);
if (gl)
  (async () => {
    dpr = dprMax;
    tourUI();
    const home0 = [88, -41];
    cam.f = dir(...home0);
    const E = EA(cam.f);
    cam.u = cross(cam.f, E);
    basis();
    layout();
    cam.K = Kmin * 2.4;
    const im = loadImg("img/atlas.webp")
      .then(mkSprites)
      .catch(() => {});
    const s = await loadImg("img/sky_s.webp");
    tSky = mkTex(s, 1024, 512, { op: 1, rep: 1 });
    requestAnimationFrame(tick);
    await Promise.all([
      loadStars("stars1.json").then((x) => (stA = x)),
      loadSky(),
      loadMan(),
      im,
    ]);
    $("boot").classList.add("gone");
    started = true;
    rest = 0;
    {
      const t = byId[location.hash.slice(1)];
      if (t) select(t);
      else goTo(cam.f, cam.u, Kmin * 1.05, { slow: 2.4 });
    }
    if (lite) return;
    loadImg("img/sky.webp")
      .then((i) => {
        const o = tSky;
        tSky = mkTex(i, 4096, 2048, { op: 1, rep: 1 });
        gl.deleteTexture(o);
      })
      .catch(() => {});
    loadStars("stars2.json")
      .then((x) => (stB = x))
      .catch(() => {});
  })().catch((e) => {
    console.error(e);
    fail(
      "Die Himmelskarte konnte nicht geladen werden. Bitte lade die Seite neu.",
    );
  });
