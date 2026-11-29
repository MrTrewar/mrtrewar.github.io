// Measurements 2 + 5 (GL part): draw calls / triangles / instances per world, shadow pass share,
// resource churn, shader compile timing, leak check over three restarts.
// Usage: node 02-drawcalls.cjs [desktop|phoneLandscape|phonePortrait]
const {
  STATE,
  LEVEL_NAMES,
  log,
  launch,
  openGame,
  frames,
  distribution,
  round,
  save,
} = require("./lib.cjs");

const viewportName = process.argv[2] || "desktop";
const RUN_PLAN = [
  { crashAtLevel: 2, crashAfter: 6 },
  { crashAtLevel: 0, crashAfter: 6 },
  { crashAtLevel: 1, crashAfter: 6 },
];
const SHADOW_OFF_WINDOW = { from: 3, to: 4.5 };
const pick = (rows, key) => rows.map((row) => row[key]);
const brief = (values) => {
  const d = distribution(values);
  return { p50: round(d.p50, 1), max: round(d.max, 1), n: d.n };
};

async function resources(page, label) {
  return page.evaluate((name) => {
    const perf = window.__perf,
      gl = perf.glByName,
      info = perf.renderer.info;
    return {
      label: name,
      frame: perf.frameCount,
      liveBuffers: gl.createBuffer - gl.deleteBuffer,
      liveVertexArrays: gl.createVertexArray - gl.deleteVertexArray,
      liveTextures: gl.createTexture - gl.deleteTexture,
      livePrograms: gl.createProgram - gl.deleteProgram,
      threeGeometries: info.memory.geometries,
      threeTextures: info.memory.textures,
      threePrograms: info.programs.length,
      heapMB: performance.memory.usedJSHeapSize / 1048576,
    };
  }, label);
}

async function waitForState(page, wanted, timeout = 90000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const state = await page.evaluate(() => window.__perf.inspect().state);
    if (state === wanted) return true;
    await page.waitForTimeout(250);
  }
  return false;
}

function drawSummary(rows) {
  const total = rows.map((row) => row.calls + row.shadowCalls);
  return {
    frames: rows.length,
    drawCallsTotal: brief(total),
    mainCalls: brief(pick(rows, "calls")),
    shadowCalls: brief(pick(rows, "shadowCalls")),
    trianglesTotal: brief(rows.map((row) => row.tris + row.shadowTris)),
    mainTriangles: brief(pick(rows, "tris")),
    shadowTriangles: brief(pick(rows, "shadowTris")),
    instancedCalls: brief(pick(rows, "instCalls")),
    mainInstances: brief(pick(rows, "instances")),
    shadowInstances: brief(pick(rows, "shadowInstances")),
    threeInfoCalls: brief(pick(rows, "infoCalls")),
    threeInfoTriangles: brief(pick(rows, "infoTris")),
    infoCallsMismatchFrames: rows.filter(
      (row) => row.infoCalls !== row.calls + row.shadowCalls,
    ).length,
    glCallsPerFrame: brief(pick(rows, "glCalls")),
    vertexAttribPointer: brief(pick(rows, "vertexAttribPointer")),
    uniformCalls: brief(pick(rows, "uniformCalls")),
    bufferSubData: brief(pick(rows, "bufferSubData")),
    particles: brief(pick(rows, "particles")),
    entities: brief(pick(rows, "entityCount")),
    gameMs: brief(pick(rows, "gameMs")),
  };
}

function churn(rows) {
  const seconds = rows.length
    ? (rows[rows.length - 1].t - rows[0].t) / 1000
    : 0;
  const perSecond = (key) =>
    round(
      pick(rows, key).reduce((sum, value) => sum + value, 0) /
        Math.max(seconds, 0.001),
      1,
    );
  return {
    seconds: round(seconds, 1),
    createBuffer: perSecond("createBuffer"),
    deleteBuffer: perSecond("deleteBuffer"),
    createVertexArray: perSecond("createVertexArray"),
    createTexture: perSecond("createTexture"),
    bufferData: perSecond("bufferData"),
    bufferDataKB: round(perSecond("bufferDataBytes") / 1024, 1),
    bufferSubData: perSecond("bufferSubData"),
    createProgram: perSecond("createProgram"),
    linkProgram: perSecond("linkProgram"),
    texUpload: perSecond("texUpload"),
  };
}

function shaderEvents(rows) {
  return rows
    .map((row, index) => ({ row, index }))
    .filter(
      ({ row }) =>
        row.linkProgram > 0 || row.compileShader > 0 || row.createTexture > 0,
    )
    .map(({ row, index }) => ({
      frame: index,
      runTime: round(row.runTime, 2),
      state: Object.keys(STATE)[row.state],
      level: LEVEL_NAMES[row.level],
      levelChanged: index > 0 && rows[index - 1].level !== row.level,
      programsLinked: row.linkProgram,
      shadersCompiled: row.compileShader,
      shaderMs: round(row.shaderMs, 1),
      texturesCreated: row.createTexture,
      texUploads: row.texUpload,
      buffersCreated: row.createBuffer,
      buffersDeleted: row.deleteBuffer,
      bufferDataKB: round(row.bufferDataBytes / 1024, 1),
      gameMs: round(row.gameMs, 1),
      rafDelta: round(rows[index + 1]?.delta, 1),
    }));
}

(async () => {
  const browser = await launch();
  const result = { viewport: viewportName, resources: [], runs: [] };
  try {
    const session = await openGame(browser, viewportName, { gl: true });
    const { page } = session;
    await page.evaluate((window_) => {
      document.querySelector('[data-mode="daily"]').click();
      window.__perf.shadowWindow = window_;
    }, SHADOW_OFF_WINDOW);
    await page.waitForTimeout(1500);
    result.resources.push(await resources(page, "intro at boot (daily seed)"));
    for (const [index, plan] of RUN_PLAN.entries()) {
      for (let attempt = 1; attempt <= 3; attempt++) {
        await page.evaluate((auto) => {
          const perf = window.__perf;
          Object.assign(perf.auto, auto, { restart: false });
          perf.botOn = true;
          perf.recording = true;
          for (const key of Object.keys(localStorage))
            if (key.endsWith(":ghost")) localStorage.removeItem(key);
          document.getElementById("start").click();
        }, plan);
        if (!(await waitForState(page, "over")))
          throw new Error("run did not finish");
        await page.waitForTimeout(1500);
        const reached = await page.evaluate(() => ({
          level: window.__perf.inspect().level,
          time: window.__perf.inspect().time,
          crashes: window.__perf.crashes.length,
        }));
        result.resources.push(
          await resources(
            page,
            `over after run ${index + 1}.${attempt} (level ${LEVEL_NAMES[reached.level]}, ${round(reached.time, 1)} s)`,
          ),
        );
        await page.evaluate(() => {
          for (const key of Object.keys(localStorage))
            if (key.endsWith(":ghost")) localStorage.removeItem(key);
          document.getElementById("back-menu").click();
        });
        await page.waitForTimeout(1500);
        result.resources.push(
          await resources(page, `intro after run ${index + 1}.${attempt}`),
        );
        result.runs.push({ plan, attempt, reached });
        log("run", index + 1, "attempt", attempt, JSON.stringify(reached));
        if (reached.level >= plan.crashAtLevel) break;
      }
    }
    const rows = await frames(page);
    result.errors = session.errors;
    result.glCallsByName = await page.evaluate(() =>
      Object.entries(window.__perf.glByName)
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 25),
    );
    result.totalFrames = rows.length;
    result.perWorld = {};
    for (const [level, name] of LEVEL_NAMES.entries()) {
      const inLevel = rows.filter((row) => row.level === level);
      const playing = inLevel.filter((row) => row.state === STATE.playing);
      result.perWorld[name] = {
        play: drawSummary(playing.filter((row) => row.shadowsOn === 1)),
        playShadowsOff: drawSummary(
          playing.filter((row) => row.shadowsOn === 0),
        ),
        crash: drawSummary(
          inLevel.filter((row) => row.state === STATE.crashing),
        ),
        over: drawSummary(inLevel.filter((row) => row.state === STATE.over)),
        churnPerSecondWhilePlaying: churn(playing),
      };
    }
    result.intro = drawSummary(rows.filter((row) => row.state === STATE.intro));
    result.shaderEvents = shaderEvents(rows);
    save(
      `02-frames-${viewportName}.json`,
      rows.map((row) =>
        Object.fromEntries(
          Object.entries(row).map(([key, value]) => [key, round(value, 3)]),
        ),
      ),
    );
    await session.context.close();
  } finally {
    await browser.close();
  }
  log("saved", save(`02-drawcalls-${viewportName}.json`, result));
})().catch((error) => {
  process.stderr.write(String(error.stack || error) + "\n");
  process.exit(1);
});
