// Injected before any page script. Real-time instrumentation only: rAF is NOT replaced.
// A "pre" rAF callback is registered first (runs before the game's animate),
// a "post" callback is registered later by the driver (runs after animate).
(() => {
  const config = window.__perfConfig || {};
  const COLUMNS = [
    "t",
    "preStart",
    "preEnd",
    "postStart",
    "heap",
    "state",
    "level",
    "runTime",
    "score",
    "maxEntityId",
    "entityCount",
    "particles",
    "infoCalls",
    "infoTris",
    "speed",
    "gpuMs",
    "calls",
    "tris",
    "instCalls",
    "instances",
    "shadowCalls",
    "shadowTris",
    "shadowInstances",
    "glCalls",
    "createBuffer",
    "deleteBuffer",
    "createVertexArray",
    "deleteVertexArray",
    "createTexture",
    "deleteTexture",
    "bufferData",
    "bufferDataBytes",
    "createProgram",
    "linkProgram",
    "compileShader",
    "shaderMs",
    "texUpload",
    "vertexAttribPointer",
    "uniformCalls",
    "bufferSubData",
    "shadowsOn",
    "domWrites",
    "mutations",
  ];
  const COLUMN_INDEX = Object.fromEntries(
    COLUMNS.map((name, index) => [name, index]),
  );
  const FIRST_COUNTER = COLUMN_INDEX.calls,
    WIDTH = COLUMNS.length,
    MAX_FRAMES = 30000;
  const STATES = [
    "loading",
    "intro",
    "playing",
    "crashing",
    "over",
    "paused",
    "error",
  ];
  const perf = (window.__perf = {
    columns: COLUMNS,
    states: STATES,
    data: new Float64Array(WIDTH * MAX_FRAMES),
    frameCount: 0,
    counters: new Float64Array(WIDTH),
    glByName: {},
    renderer: null,
    scene: null,
    botOn: false,
    wild: true,
    auto: {
      restart: false,
      crashAtLevel: null,
      crashAfter: 0,
      restartDelayFrames: 45,
    },
    shadowWindow: null,
    inspect: null,
    planJump: null,
    postInstalled: false,
    recording: false,
    restarts: 0,
    crashes: [],
    domByKey: {},
    mutationByKey: {},
    idLookups: 0,
    longFrames: [],
    notes: [],
    gpuDisjoint: 0,
  });
  const counters = perf.counters;
  const bump = (name, amount = 1) => {
    counters[COLUMN_INDEX[name]] += amount;
  };

  // three.js announces renderer and scene to devtools; this is the only handle on them.
  const devtools = new EventTarget();
  devtools.addEventListener("observe", (event) => {
    const target = event.detail;
    if (target?.isWebGLRenderer) perf.renderer = target;
    if (target?.isScene) perf.scene = target;
  });
  window.__THREE_DEVTOOLS__ = devtools;
  window.__perfInstallCounters?.(perf, bump, config);

  // ---- optional GPU timer (EXT_disjoint_timer_query_webgl2), one TIME_ELAPSED query per frame ----
  const gpu = { gl: null, ext: null, active: null, pending: [] };
  function gpuBegin() {
    if (!config.gpuTimer || !perf.renderer) return;
    if (!gpu.gl) {
      gpu.gl = perf.renderer.getContext();
      gpu.ext = gpu.gl.getExtension("EXT_disjoint_timer_query_webgl2");
    }
    if (!gpu.ext || gpu.pending.length > 8) return;
    gpu.active = gpu.gl.createQuery();
    gpu.gl.beginQuery(gpu.ext.TIME_ELAPSED_EXT, gpu.active);
  }
  function gpuEnd(rowIndex) {
    if (!gpu.ext) return;
    const gl = gpu.gl;
    if (gpu.active) {
      gl.endQuery(gpu.ext.TIME_ELAPSED_EXT);
      gpu.pending.push({ query: gpu.active, rowIndex });
      gpu.active = null;
    }
    const disjoint = gl.getParameter(gpu.ext.GPU_DISJOINT_EXT);
    if (disjoint) perf.gpuDisjoint++;
    while (
      gpu.pending.length &&
      gl.getQueryParameter(gpu.pending[0].query, gl.QUERY_RESULT_AVAILABLE)
    ) {
      const done = gpu.pending.shift();
      const nanoseconds = gl.getQueryParameter(done.query, gl.QUERY_RESULT);
      if (done.rowIndex >= 0 && !disjoint)
        perf.data[done.rowIndex * WIDTH + COLUMN_INDEX.gpuMs] =
          nanoseconds / 1e6;
      gl.deleteQuery(done.query);
    }
  }

  // ---- bot (same decisions as rideCourse in capture.cjs) + per-frame bookkeeping ----
  let held = "",
    lastLevel = -1,
    levelEnteredAt = 0,
    overFrames = 0;
  const press = (code) =>
    window.dispatchEvent(new KeyboardEvent("keydown", { code, bubbles: true }));
  const release = (code) =>
    window.dispatchEvent(new KeyboardEvent("keyup", { code, bubbles: true }));
  const hold = (nextKey) => {
    if (held === nextKey) return;
    if (held) release(held);
    if (nextKey) press(nextKey);
    held = nextKey;
  };
  const frame = new Float64Array(WIDTH);

  function pre(time) {
    requestAnimationFrame(pre);
    if (!perf.postInstalled) return;
    frame.fill(0);
    frame[COLUMN_INDEX.t] = time;
    frame[COLUMN_INDEX.preStart] = performance.now();
    counters.fill(0);
    const snapshot = perf.inspect();
    if (snapshot.level !== lastLevel) {
      lastLevel = snapshot.level;
      levelEnteredAt = snapshot.time;
    }
    const auto = perf.auto,
      playing = snapshot.state === "playing",
      levelTime = snapshot.time - levelEnteredAt;
    if (
      playing &&
      perf.botOn &&
      auto.crashAtLevel === snapshot.level &&
      levelTime >= auto.crashAfter
    ) {
      perf.botOn = false;
      perf.crashes.push({
        level: snapshot.level,
        runTime: snapshot.time,
        frame: perf.frameCount,
      });
    }
    if (playing && perf.botOn) {
      const support = snapshot.surfaces.find(
        (entity) => entity.id === snapshot.support,
      );
      if (support && perf.planJump(snapshot, perf.wild)?.jump) {
        press("Space");
        release("Space");
      }
      const error = -snapshot.x,
        threshold = 0.13;
      hold(error > threshold ? "KeyD" : error < -threshold ? "KeyA" : "");
    } else hold("");
    overFrames = snapshot.state === "over" ? overFrames + 1 : 0;
    if (auto.restart && overFrames === auto.restartDelayFrames) {
      perf.restarts++;
      perf.botOn = true;
      document.getElementById("retry").click();
    }
    // A/B switch for the shadow pass: off while levelTime is inside [from, to) or on alternating periods.
    const shadow = perf.shadowWindow;
    if (shadow && perf.renderer) {
      perf.renderer.shadowMap.enabled = !playing
        ? true
        : shadow.period
          ? Math.floor(levelTime / shadow.period) % 2 === 0
          : !(levelTime >= shadow.from && levelTime < shadow.to);
    }
    let maxEntityId = 0;
    for (const surface of snapshot.surfaces)
      if (surface.id > maxEntityId) maxEntityId = surface.id;
    frame[COLUMN_INDEX.state] = STATES.indexOf(snapshot.state);
    frame[COLUMN_INDEX.level] = snapshot.level;
    frame[COLUMN_INDEX.runTime] = snapshot.time;
    frame[COLUMN_INDEX.score] = snapshot.score;
    frame[COLUMN_INDEX.maxEntityId] = maxEntityId;
    frame[COLUMN_INDEX.entityCount] = snapshot.surfaces.length;
    frame[COLUMN_INDEX.particles] = snapshot.particles;
    frame[COLUMN_INDEX.speed] = snapshot.speed;
    frame[COLUMN_INDEX.shadowsOn] = perf.renderer?.shadowMap.enabled ? 1 : 0;
    gpuBegin();
    frame[COLUMN_INDEX.preEnd] = performance.now();
  }
  requestAnimationFrame(pre);

  perf.post = () => {
    requestAnimationFrame(perf.post);
    const postStart = performance.now();
    const keep =
      perf.recording &&
      frame[COLUMN_INDEX.preStart] > 0 &&
      perf.frameCount < MAX_FRAMES;
    gpuEnd(keep ? perf.frameCount : -1);
    if (!keep) return;
    for (let column = FIRST_COUNTER; column < WIDTH; column++) {
      if (column !== COLUMN_INDEX.shadowsOn) frame[column] = counters[column];
    }
    frame[COLUMN_INDEX.postStart] = postStart;
    frame[COLUMN_INDEX.heap] = performance.memory.usedJSHeapSize;
    const info = perf.renderer?.info.render;
    frame[COLUMN_INDEX.infoCalls] = info ? info.calls : -1;
    frame[COLUMN_INDEX.infoTris] = info ? info.triangles : -1;
    perf.data.set(frame, perf.frameCount * WIDTH);
    perf.frameCount++;
  };
  perf.export = (from = 0) =>
    Array.from(perf.data.subarray(from * WIDTH, perf.frameCount * WIDTH));
})();
