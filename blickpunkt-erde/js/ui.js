"use strict";
// Karte, Regler, Reise, Gesten, Menü
// ---------- interface ----------
function show(i, on) {
  $(i).classList.toggle("hid", !on);
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const thumb = (t, e) => {
  e.className = "th";
  e.style.backgroundPosition = `${(t.at % 6) * 20}% ${Math.floor(t.at / 6) * 50}%`;
  return e;
};
const el = (n, c, s) => {
  const e = document.createElement(n);
  if (c) e.className = c;
  if (s != null) e.textContent = s;
  return e;
};
let msgT = 0;
function say(s, ms = 3600) {
  const m = $("msg");
  m.textContent = s;
  m.style.top = Math.round(area.y + area.h - 54) + "px";
  m.style.opacity = 1;
  clearTimeout(msgT);
  msgT = setTimeout(() => (m.style.opacity = 0), ms);
}
for (const [g, h] of [
  ["neu", "Neu von Roman"],
  ["alt", "Klassiker"],
]) {
  $("strip").append(el("h2", "", h));
  for (const t of T.filter((t) => t.g === g)) {
    const b = el("button", "t");
    b.append(
      thumb(t, el("span")),
      el("b", "", t.k),
      el("small", "", lj(t.dist, false)),
    );
    b.onclick = () => select(t);
    $("strip").append(b);
  }
}
const pad2 = (x) => String(x).padStart(2, "0"),
  hms = (t) => {
    const h = t.ra / 15;
    let a = Math.floor(h),
      b = Math.round((h - a) * 60);
    if (b === 60) {
      a++;
      b = 0;
    }
    const d = Math.abs(t.de);
    let c = Math.floor(d),
      e = Math.round((d - c) * 60);
    if (e === 60) {
      c++;
      e = 0;
    }
    return `${a}h ${pad2(b)}m, ${t.de < 0 ? "−" : "+"}${c}° ${pad2(e)}′`;
  };
const MON = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];
function rise(t) {
  const h = 90 - Math.abs(47.4 - t.de);
  if (h <= 0) return "kommt nie über den Horizont";
  const m = Math.floor((((t.ra / 15 - 22 + 24) % 24) / 2 + 8.7) % 12);
  return `steigt bis ${Math.round(h)}° hoch, abends am besten im ${MON[m]}`;
}
let ver = 0,
  pre = [],
  mine = false; // mine: the person has moved the divider
function setSplit(v) {
  split.v = clamp(v, 0, 1);
  $("cmpR").value = Math.round(split.v * 1000);
}
function placeSplit() {
  const A = cur && altOf(cur),
    on = !!A && !sp.on && !link && cur.w * RAD * cam.K > 90;
  split.x =
    split.v > 0.999
      ? W + 99
      : split.v < 0.001
        ? -99
        : area.x + split.v * area.w;
  const c = $("cmp"),
    vis = on && split.v > 0.03 && split.v < 0.975;
  c.hidden = !vis;
  if (vis) {
    c.style.transform = `translateX(${split.x.toFixed(1)}px)`;
    const y = area.y + area.h * (WD ? 0.5 : 0.3);
    c.style.height = area.y + area.h + "px";
    $("cmpH").style.top = y - 26 + "px";
    $("tagN").style.top = $("tagO").style.top = y - 15 + "px";
    $("tagN").style.visibility = split.x - area.x > 150 ? "" : "hidden";
    $("tagO").style.visibility =
      area.x + area.w - split.x > 150 ? "" : "hidden";
  }
}
let anim = null;
const wipe = (to, ms) =>
    new Promise((d) => {
      if (still) {
        setSplit(to);
        return d(true);
      }
      anim = { a: split.v, b: to, t: 0, d: ms / 1000, done: d };
    }),
  stopWipe = () => {
    if (anim) {
      const a = anim;
      anim = null;
      a.done(false);
    }
  };
function tags() {
  const A = altOf(cur);
  if (!A) return;
  const n = cur.nn + " " + cur.ny,
    o = A.n + (A.y ? " " + A.y : "");
  $("tagN").textContent = $("lN").textContent = n;
  $("tagO").textContent = $("lO").textContent = o;
}
function fillCard(t) {
  $("cN").textContent = t.n;
  $("meta").textContent =
    `${lj(t.dist, false).replace("Lj", "Lichtjahre")} · ${t.con}`;
  $("txt").textContent = t.txt;
  $("cred").textContent = "Bilder: " + t.cred;
  const A = t.alt || [];
  $("cmpB").hidden = !A.length;
  const o = $("olds");
  o.textContent = "";
  o.hidden = A.length < 2;
  A.forEach((a, i) => {
    const b = el("button", "chip");
    b.append(el("b", "", a.n), el("span", "", a.s));
    b.setAttribute("aria-pressed", i === (t.sel || 0));
    b.onclick = () => pickOld(i);
    o.append(b);
  });
  if (A.length) tags();
  o.scrollLeft = 0;
  const s = $("spots");
  s.textContent = "";
  s.hidden = !t.spots;
  (t.spots || []).forEach((p) => {
    const b = el("button", "chip");
    b.append(el("b", "", p.n), el("span", "", p.s));
    b.onclick = () => {
      open(false);
      spot(p);
    };
    s.append(b);
  });
  const f = $("facts");
  f.textContent = "";
  for (const [k, v] of [
    ["Position", hms(t)],
    ["Am Himmel", t.szT || `${deg(t.w)} × ${deg(t.h)}`],
    ...(t.f || []),
    ["Aus Mitteleuropa", rise(t)],
  ])
    f.append(el("dt", "", k), el("dd", "", v));
  const n = $("nb");
  n.textContent = "";
  T.filter((q) => q !== t)
    .map((q) => [q, sepA(q.d, t.d) / RAD, d3(q, t)])
    .sort((a, b) => a[1] - b[1])
    .forEach(([q, a, d]) => {
      const b = el("button"),
        m = el("span", "", q.k),
        i = el("i", "", deg(a));
      m.append(el("span", "", lj(q.dist, false) + " von uns"));
      i.append(el("span", "", lj(d)));
      b.append(thumb(q, el("span")), m, i);
      b.onclick = () => linkTo(q);
      n.append(b);
    });
  $("more").scrollTop = 0;
}
function open(on) {
  $("card").classList.toggle("open", on);
  $("cMore").setAttribute("aria-expanded", on);
  $("cMore").textContent = on ? "Weniger" : "Mehr dazu";
  setTimeout(room, 430);
}
const viewK = (w, h) => {
  const a = Math.min(area.w / (w * RAD), area.h / (h * RAD)),
    b = Math.max(area.w / (w * RAD), area.h / (h * RAD));
  return clamp(a ** 0.62 * b ** 0.38 * 0.98, Kmin, Kmax());
};
const mark = (i) => {
  try {
    history.replaceState(
      null,
      "",
      i ? "#" + i : location.pathname + location.search,
    );
  } catch (e) {}
};
async function select(t, o = {}) {
  const id = ++ver;
  mine = false;
  if (!o.tour) stopTour();
  stopWipe();
  link = null;
  if (sp.on) spaceOff();
  cur = t;
  mark(t.id);
  fillCard(t);
  open(false);
  $("card").classList.toggle("tour", !!o.tour);
  show("card", 1);
  show("dock", 0);
  room();
  pre = [...t.neu.l, ...(altOf(t) ? altOf(t).l : [])].filter(
    (n) => L[n].z < 1 || L[n].con,
  );
  if (o.stay) {
    setSplit(1);
    return;
  }
  const A = altOf(t);
  setSplit(A && !still ? 0 : A ? 0.6 : 1);
  whoosh();
  const ok = await goTo(t.d, t.u, viewK(t.w * (t.vw || 1), t.h * (t.vw || 1)), {
    slow: o.tour ? 1.35 : 1.12,
  });
  if (!ok || id !== ver) return false;
  if (A) {
    const s = setOf(t.neu)[0];
    for (let i = 0; i < 60 && !s.tex; i++) await wait(100);
    await wait(o.tour ? 1500 : 500);
    if (id !== ver || anim) return false;
    if ((await wipe(1, o.tour ? 3600 : 2400)) === false || id !== ver)
      return false;
    if (!o.tour) {
      await wait(700);
      if (id !== ver || anim || split.v < 0.999) return false;
      await wipe(0.66, 900);
    }
  }
  return id === ver;
}
async function spot(p, A) {
  const id = ++ver;
  stopTour();
  stopWipe();
  link = null;
  p.d = p.d || dir(p.ra, p.de);
  room();
  whoosh();
  await goTo(
    p.d,
    cur.u,
    clamp(Math.min(area.w, area.h) / (p.f * RAD), Kmin, Kmax()),
  );
  if (A && id === ver && split.v > 0.9) wipe(0.5, 900);
}
function pickOld(i) {
  mine = true;
  cur.sel = i;
  [...$("olds").children].forEach((c, j) =>
    c.setAttribute("aria-pressed", i === j),
  );
  tags();
  const A = altOf(cur);
  pre = A.l;
  if (A.go) {
    spot({ ra: A.go[0], de: A.go[1], f: A.go[2] }, 1);
    if (split.v > 0.9) setSplit(0.5);
  } else {
    stopTour();
    stopWipe();
    if (split.v > 0.75) wipe(0.4, 900);
    if (cur.w * RAD * cam.K > Math.max(area.w, area.h) * 3) {
      const id = ++ver;
      goTo(cur.d, cur.u, viewK(cur.w, cur.h));
    }
  }
}
function linkTo(q) {
  const a = cur;
  ++ver;
  stopTour();
  stopWipe();
  open(false);
  setSplit(1);
  link = { a, b: q, t: 0 };
  const g = sepA(a.d, q.d),
    ax = norm(cross(a.d, q.d)),
    m = rotv(a.d, ax, g / 2);
  room();
  let u = norm(add([0, 0, 1], m, -m[2]));
  const tall = area.h > area.w;
  if (tall) {
    const d = norm(add(a.d, m, -dot(a.d, m)));
    u = dot(d, u) < 0 ? d.map((x) => -x) : d;
  }
  const len0 =
      (tall ? area.h : Math.min(area.w, area.h * 1.5)) * (tall ? 0.56 : 0.64),
    K = clamp(len0 / (4 * Math.tan(Math.min(g, 2.9) / 4)), kLow(), Kmax());
  whoosh();
  goTo(m, u, K);
  say("Zurück: Pfeil oben links in der Karte");
}
function home() {
  const id = ++ver;
  stopTour();
  stopWipe();
  if (link) {
    const a = link.a;
    link = null;
    select(a);
    return;
  }
  const f = cam.f;
  cur = null;
  mark("");
  show("card", 0);
  show("dock", 1);
  room();
  let u = add([0, 0, 1], f, -f[2]);
  u = len(u) < 0.12 ? cam.u : norm(u);
  whoosh();
  goTo(f, u, Kmin * 1.05);
}
function near1(d) {
  const l = T.filter((t) => t.g === cur.g);
  return l[(l.indexOf(cur) + d + l.length) % l.length];
}
$("cBack").onclick = home;
$("cNext").onclick = () => select(near1(1));
$("cMore").onclick = () => open(!$("card").classList.contains("open"));
$("cmpR").oninput = (e) => {
  mine = true;
  stopWipe();
  ++ver;
  stopTour();
  split.v = e.target.value / 1000;
};
$("lO").onclick = () => {
  mine = true;
  ++ver;
  stopWipe();
  wipe(0, 900);
};
$("lN").onclick = () => {
  mine = true;
  ++ver;
  stopWipe();
  wipe(1, 900);
};
{
  const h = $("cmpH");
  let on = false;
  h.onpointerdown = (e) => {
    on = mine = true;
    h.setPointerCapture(e.pointerId);
    stopWipe();
    ++ver;
    stopTour();
  };
  h.onpointermove = (e) => {
    if (on) setSplit((e.clientX - area.x) / area.w);
  };
  h.onpointerup = h.onpointercancel = () => (on = false);
  h.onkeydown = (e) => {
    const d = e.key === "ArrowLeft" ? -0.05 : e.key === "ArrowRight" ? 0.05 : 0;
    if (d) {
      e.preventDefault();
      e.stopPropagation();
      mine = true;
      setSplit(split.v + d);
    }
  };
}
// ---------- journey from near to far ----------
const tour = { on: false };
function tourUI() {
  $("cTour").querySelector("span").textContent = tour.on ? "Anhalten" : "Reise";
  $("cTour").setAttribute("aria-pressed", tour.on);
  $("cTour").querySelector("svg").innerHTML = tour.on
    ? '<path d="M8 5v14M16 5v14"/>'
    : '<path d="M7 5l12 7-12 7z"/>';
}
function stopTour() {
  if (!tour.on) return;
  tour.on = false;
  if (tour.wl) {
    tour.wl.release().catch(() => {});
    tour.wl = null;
  }
  tour.k = (tour.k || 0) + 1;
  $("card").classList.remove("tour");
  tourUI();
  setTimeout(room, 60);
}
async function startTour(from) {
  const o = [...T].sort((a, b) => a.dist - b.dist);
  let i = from ? o.indexOf(from) : 0;
  tour.on = true;
  const k = (tour.k = (tour.k || 0) + 1);
  tourUI();
  try {
    navigator.wakeLock &&
      navigator.wakeLock
        .request("screen")
        .then((w) => {
          tour.on && tour.k === k ? (tour.wl = w) : w.release();
        })
        .catch(() => {});
  } catch (e) {}
  for (; i < o.length; i++) {
    if (!(await select(o[i], { tour: true })) || tour.k !== k)
      return stopTour();
    const t = performance.now();
    while (performance.now() - t < 7600) {
      await wait(100);
      if (tour.k !== k) return;
    }
  }
  if (tour.k === k) {
    stopTour();
    home();
    say("Ende der Reise: 4,6 Milliarden Jahre Lichtweg");
  }
}
$("bTour").onclick = () => startTour();
$("cTour").onclick = () => (tour.on ? stopTour() : startTour(cur));
$("bSpace").onclick = spaceOn;
$("spB").onclick = () => spaceOff();
$("spG").onclick = () => spaceOff(sp.two || sp.sel);
for (const [d, x] of [
  ["inf", "infX"],
  ["menu", "menuX"],
]) {
  $(x).onclick = () => $(d).close();
  $(d).onclick = (e) => {
    if (e.target === $(d)) $(d).close();
  };
}
$("bInf").onclick = () => $("inf").showModal();
$("bMenu").onclick = () => $("menu").showModal();
$("mInf").onclick = () => {
  $("menu").close();
  $("inf").showModal();
};
for (const i of ["strip", "olds", "spots"])
  $(i).addEventListener(
    "wheel",
    (e) => {
      const b = $(i);
      if (
        b.scrollWidth > b.clientWidth &&
        Math.abs(e.deltaY) > Math.abs(e.deltaX)
      ) {
        b.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    },
    { passive: false },
  );
$("strip").addEventListener("keydown", (e) => {
  const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0,
    l = [...$("strip").querySelectorAll(".t")],
    n = l[l.indexOf(document.activeElement) + d];
  if (d && n) {
    e.preventDefault();
    n.focus();
    n.scrollIntoView({
      block: "nearest",
      inline: "center",
      behavior: still ? "auto" : "smooth",
    });
  }
});
addEventListener("gesturestart", (e) => e.preventDefault());
// ---------- hands ----------
const pts = new Map();
let tap = null,
  lt = 0,
  lp = [0, 0],
  vel = [0, 0],
  moved = 0,
  hold = 0,
  rest = 0,
  pin = 0;
const touch = () => {
  rest = 0;
  stopFly();
  inert = null;
  if (tour.on) stopTour();
};
cv.onpointerdown = (e) => {
  cv.setPointerCapture(e.pointerId);
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  tap = pts.size === 1 ? [e.clientX, e.clientY, performance.now()] : null;
  moved = 0;
  vel = [0, 0];
  inert = null;
  pin = 0;
};
cv.onpointermove = (e) => {
  const p = pts.get(e.pointerId);
  if (!p) return;
  const x = e.clientX,
    y = e.clientY;
  if (sp.on) {
    sp.idle = 0;
    if (pts.size === 1) {
      sp.yaw -= (x - p[0]) * 0.0062;
      sp.pit = clamp(sp.pit + (y - p[1]) * 0.0052, -1.35, 1.35);
      sp.tp = null;
      moved += Math.hypot(x - p[0], y - p[1]);
    } else {
      const q = [...pts].find(([i]) => i !== e.pointerId)[1],
        a = Math.hypot(p[0] - q[0], p[1] - q[1]),
        b = Math.hypot(x - q[0], y - q[1]);
      sp.D = clamp((sp.D * a) / Math.max(b, 1), 5, 34);
      tap = null;
    }
    p[0] = x;
    p[1] = y;
    return;
  }
  if (pts.size === 1) {
    moved += Math.hypot(x - p[0], y - p[1]);
    if (moved > 6) {
      touch();
      turn(unproj(x, y), unproj(p[0], p[1]));
      const d = Math.max(0.008, (e.timeStamp - (cv.t || 0)) / 1000);
      if (d < 0.2) {
        vel[0] = mix(vel[0], (x - p[0]) / d, 0.35);
        vel[1] = mix(vel[1], (y - p[1]) / d, 0.35);
      }
      cv.t = e.timeStamp;
      p[0] = x;
      p[1] = y;
    }
  } else if (pts.size === 2) {
    touch();
    zt = null;
    const q = [...pts].find(([i]) => i !== e.pointerId)[1],
      a = Math.hypot(p[0] - q[0], p[1] - q[1]),
      b = Math.hypot(x - q[0], y - q[1]),
      m0 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
      m1 = [(x + q[0]) / 2, (y + q[1]) / 2],
      d = unproj(...m0);
    cam.K = clamp((cam.K * b) / Math.max(a, 1), kLow(), Kmax());
    turn(unproj(...m1), d);
    p[0] = x;
    p[1] = y;
    tap = null;
    moved = 99;
  }
};
const up = (e) => {
  if (!pts.delete(e.pointerId)) return;
  if (pts.size) return;
  const T0 = performance.now();
  if (tap && moved < 8 && T0 - tap[2] < 420 && e.type === "pointerup") {
    const x = tap[0],
      y = tap[1];
    if (sp.on) return spTap(x, y);
    if (T0 - lt < 330 && Math.hypot(x - lp[0], y - lp[1]) < 34) {
      touch();
      zt = { x, y, r: Math.log(2.8) };
      lt = 0;
      return;
    }
    lt = T0;
    lp = [x, y];
    if (
      Math.hypot(x - mn.x, y - mn.y) < mn.s * 0.42 &&
      mn.spin <= 0 &&
      !still
    ) {
      mn.spin = 1;
      return;
    }
    if (!cur) {
      let b = null,
        m = 40;
      for (const t of T) {
        const p = proj(t.d);
        if (p[2] < 0) continue;
        const d = Math.hypot(p[0] - x, p[1] - y) - t.w * RAD * cam.K * 0.45;
        if (d < m) {
          m = d;
          b = t;
        }
      }
      if (b) select(b);
    }
  } else if (
    !sp.on &&
    moved > 10 &&
    performance.now() - 0 > 0 &&
    e.timeStamp - (cv.t || 0) < 60 &&
    Math.hypot(...vel) > 60 &&
    !still
  )
    inert = [...vel];
};
cv.onpointerup = up;
cv.onpointercancel = up;
cv.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    const d = clamp(
      -e.deltaY * (e.deltaMode ? 0.05 : 0.0021) * (e.ctrlKey ? 4 : 1),
      -0.9,
      0.9,
    );
    if (sp.on) {
      sp.D = clamp(sp.D * Math.exp(-d), 5, 34);
      sp.idle = 0;
      return;
    }
    touch();
    zt = {
      x: e.clientX,
      y: e.clientY,
      r: clamp((zt ? zt.r : 0) + d, -2.4, 2.4),
    };
  },
  { passive: false },
);
const nudge = (r) => {
  touch();
  zt = { x: cam.cx, y: cam.cy, r: clamp((zt ? zt.r : 0) + r, -2.6, 2.6) };
};
for (const [i, s] of [
  ["zi", 1],
  ["zo", -1],
]) {
  const b = $(i);
  let t0 = 0;
  b.onpointerdown = () => {
    touch();
    hold = s;
    t0 = performance.now();
  };
  b.onpointerup =
    b.onpointerleave =
    b.onpointercancel =
      () => {
        if (hold && performance.now() - t0 < 260) nudge(s * 0.75);
        hold = 0;
      };
  b.onclick = (e) => {
    if (e.detail === 0) nudge(s * 0.75);
  };
}
addEventListener("hashchange", () => {
  const t = byId[location.hash.slice(1)];
  if (t && t !== cur) select(t);
});
addEventListener("keydown", (e) => {
  if ($("inf").open || $("menu").open || e.target.tagName === "INPUT") return;
  const k = e.key;
  if (k === "+" || k === "=") nudge(0.6);
  else if (k === "-") nudge(-0.6);
  else if (k === "Escape") sp.on ? spaceOff() : cur && home();
  else if (document.activeElement === cv && k.startsWith("Arrow")) {
    e.preventDefault();
    touch();
    inert = [
      k === "ArrowLeft" ? 420 : k === "ArrowRight" ? -420 : 0,
      k === "ArrowUp" ? 420 : k === "ArrowDown" ? -420 : 0,
    ];
  }
});
