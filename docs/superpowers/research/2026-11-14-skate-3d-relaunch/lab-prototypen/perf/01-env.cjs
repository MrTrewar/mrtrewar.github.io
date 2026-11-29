// Measurement 1: GPU identity, canvas backing-store sizes, idle rAF cadence, scene census.
const {
  VIEWPORTS,
  log,
  launch,
  openGame,
  frames,
  distribution,
  roundAll,
  save,
} = require("./lib.cjs");

async function environment(page) {
  return page.evaluate(() => {
    const perf = window.__perf,
      renderer = perf.renderer,
      gl = renderer.getContext();
    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    const canvas = renderer.domElement,
      box = canvas.getBoundingClientRect();
    const census = {
      objects: 0,
      visibleObjects: 0,
      meshes: 0,
      instancedMeshes: 0,
      instances: 0,
      matrixAutoUpdate: 0,
      shadowCasters: 0,
    };
    const perWorld = {};
    const visit = (object, visible, bucket) => {
      const shown = visible && object.visible;
      census.objects++;
      bucket.objects++;
      if (shown) census.visibleObjects++;
      if (object.matrixAutoUpdate) census.matrixAutoUpdate++;
      if (object.isMesh) {
        census.meshes++;
        bucket.meshes++;
        if (object.castShadow) census.shadowCasters++;
      }
      if (object.isInstancedMesh) {
        census.instancedMeshes++;
        census.instances += object.count;
        bucket.instancedMeshes++;
        bucket.instances += object.count;
        bucket.triangles +=
          (object.count *
            (object.geometry.index
              ? object.geometry.index.count
              : object.geometry.attributes.position.count)) /
          3;
      }
      for (const child of object.children) visit(child, shown, bucket);
    };
    for (const child of perf.scene.children) {
      const name = child.name || child.type;
      const bucket =
        perWorld[name] ||
        (perWorld[name] = {
          objects: 0,
          meshes: 0,
          instancedMeshes: 0,
          instances: 0,
          triangles: 0,
        });
      visit(child, true, bucket);
    }
    return {
      renderer: debug
        ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
        : "extension unavailable",
      vendor: debug
        ? gl.getParameter(debug.UNMASKED_VENDOR_WEBGL)
        : "extension unavailable",
      version: gl.getParameter(gl.VERSION),
      maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      timerQuery: Boolean(gl.getExtension("EXT_disjoint_timer_query_webgl2")),
      parallelCompile: Boolean(gl.getExtension("KHR_parallel_shader_compile")),
      canvasBackingStore: canvas.width + "x" + canvas.height,
      drawingBuffer: gl.drawingBufferWidth + "x" + gl.drawingBufferHeight,
      canvasCssSize: Math.round(box.width) + "x" + Math.round(box.height),
      inner: innerWidth + "x" + innerHeight,
      devicePixelRatio,
      pixelRatio: renderer.getPixelRatio(),
      coarsePointer: matchMedia("(pointer: coarse)").matches,
      focused: document.hasFocus(),
      visibility: document.visibilityState,
      hardwareConcurrency: navigator.hardwareConcurrency,
      userAgent: navigator.userAgent,
      shadowMap: perf.scene.children
        .filter((o) => o.isDirectionalLight && o.castShadow)
        .map((o) => o.shadow.mapSize.x + "x" + o.shadow.mapSize.y),
      threeRevision: window.__THREE__,
      memory: { ...renderer.info.memory },
      programs: renderer.info.programs.length,
      census,
      perWorld,
    };
  });
}

(async () => {
  const browser = await launch();
  const result = { chrome: browser.version(), viewports: {} };
  try {
    for (const name of Object.keys(VIEWPORTS)) {
      const session = await openGame(browser, name, {});
      await session.page.evaluate(() => {
        window.__perf.recording = true;
      });
      await session.page.waitForTimeout(3000);
      const rows = (await frames(session.page)).slice(30);
      const env = await environment(session.page);
      env.introRafDelta = roundAll(distribution(rows.map((row) => row.delta)));
      env.introGameMs = roundAll(distribution(rows.map((row) => row.gameMs)));
      env.errors = session.errors;
      result.viewports[name] = env;
      log(name, JSON.stringify(env, null, 1));
      await session.context.close();
    }
  } finally {
    await browser.close();
  }
  log("saved", save("01-env.json", result));
})().catch((error) => {
  process.stderr.write(String(error.stack || error) + "\n");
  process.exit(1);
});
