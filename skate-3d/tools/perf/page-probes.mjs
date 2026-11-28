// Functions in this file are serialised and run inside the game page.

// Counts WebGL work at the API level, independent of how the game is structured.
// Must run before the virtual clock replaces performance.now.
export function instrumentWebGL() {
  const realNow = performance.now.bind(performance);
  const counters = {
    draws: 0,
    triangles: 0,
    programsLinked: 0,
    buffersLive: 0,
    texturesLive: 0,
  };
  window.__perf = { realNow, counters, frames: [], sampling: false };
  const TRIANGLES = 4;
  const TRIANGLE_STRIP = 5;
  const TRIANGLE_FAN = 6;
  const trianglesOf = (mode, count, instances = 1) => {
    if (mode === TRIANGLES) return Math.floor(count / 3) * instances;
    if (mode === TRIANGLE_STRIP || mode === TRIANGLE_FAN)
      return Math.max(0, count - 2) * instances;
    return 0;
  };
  const wrap = (name, after) => {
    for (const prototype of [
      WebGL2RenderingContext.prototype,
      WebGLRenderingContext.prototype,
    ]) {
      const original = prototype[name];
      prototype[name] = function wrapped(...args) {
        after(args);
        return original.apply(this, args);
      };
    }
  };
  wrap("drawArrays", ([mode, , count]) => {
    counters.draws++;
    counters.triangles += trianglesOf(mode, count);
  });
  wrap("drawElements", ([mode, count]) => {
    counters.draws++;
    counters.triangles += trianglesOf(mode, count);
  });
  wrap("drawArraysInstanced", ([mode, , count, instances]) => {
    counters.draws++;
    counters.triangles += trianglesOf(mode, count, instances);
  });
  wrap("drawElementsInstanced", ([mode, count, , , instances]) => {
    counters.draws++;
    counters.triangles += trianglesOf(mode, count, instances);
  });
  wrap("linkProgram", () => {
    counters.programsLinked++;
  });
  wrap("createBuffer", () => {
    counters.buffersLive++;
  });
  wrap("deleteBuffer", () => {
    counters.buffersLive--;
  });
  wrap("createTexture", () => {
    counters.texturesLive++;
  });
  wrap("deleteTexture", () => {
    counters.texturesLive--;
  });
}

// Wraps the virtual clock so each frame records its WebGL work and real CPU time.
export function installFrameSampler() {
  const perf = window.__perf;
  const advanceOne = window.advanceFrames;
  window.advanceFrames = (count) => {
    for (let frame = 0; frame < count; frame++) {
      const { counters } = perf;
      counters.draws = 0;
      counters.triangles = 0;
      const started = perf.realNow();
      advanceOne(1);
      if (perf.sampling) {
        perf.frames.push({
          draws: counters.draws,
          triangles: counters.triangles,
          cpuMs: perf.realNow() - started,
          level: window.__perfLevel?.() ?? -1,
          ghost: window.__perfGhost?.() ?? false,
          programs: counters.programsLinked,
        });
      }
    }
  };
  window.perfSnapshot = () => ({
    programsLinked: perf.counters.programsLinked,
    buffersLive: perf.counters.buffersLive,
    texturesLive: perf.counters.texturesLive,
    heapBytes: performance.memory?.usedJSHeapSize ?? null,
    gameTime: window.inspect().time,
  });
}

export function rendererInfo() {
  const gl = document.createElement("canvas").getContext("webgl2");
  const debug = gl?.getExtension("WEBGL_debug_renderer_info");
  return debug
    ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
    : (gl?.getParameter(gl.RENDERER) ?? "kein WebGL 2");
}

// Phase 6: the sound runs in every measured run (on after the START click); the report names how
// much it did, so a budget without sound cannot pass unnoticed.
export const soundSummary = (page) =>
  page.evaluate(async () => {
    const audio = (await import("./app/main.mjs")).inspectGame().audio;
    return audio
      ? { context: audio.context, started: audio.started, planned: audio.music.planned }
      : null;
  });

export const soundLine = (sound) =>
  sound
    ? `Ton: Kontext ${sound.context ?? "nie angelegt"}, ${sound.started} Quellen gestartet, davon ${sound.planned} Noten der Musik.`
    : "Ton: nicht vorhanden.";
