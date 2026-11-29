// Optional counters, installed by page-hooks.js according to window.__perfConfig.
// gl: wraps every WebGL2 function (call counts, triangles, resource churn, shader time).
// dom: wraps DOM write APIs and observes effective mutations.
window.__perfInstallCounters = (perf, bump, config) => {
  if (config.gl) installGlCounters();
  if (config.dom) installDomCounters();
  if (config.longFrames) installLongFrames();

  function installGlCounters() {
    const proto = WebGL2RenderingContext.prototype;
    const TRIANGLES = 4,
      TRIANGLE_STRIP = 5,
      TRIANGLE_FAN = 6,
      FRAMEBUFFER = 0x8d40,
      DRAW_FRAMEBUFFER = 0x8ca9;
    let offscreen = false;
    const triangles = (mode, count) =>
      mode === TRIANGLES
        ? count / 3
        : mode === TRIANGLE_STRIP || mode === TRIANGLE_FAN
          ? Math.max(0, count - 2)
          : 0;
    const draw = (mode, count, instanceCount, instanced) => {
      const tris = triangles(mode, count) * instanceCount;
      if (offscreen) {
        bump("shadowCalls");
        bump("shadowTris", tris);
        if (instanced) bump("shadowInstances", instanceCount);
        return;
      }
      bump("calls");
      bump("tris", tris);
      if (instanced) {
        bump("instCalls");
        bump("instances", instanceCount);
      }
    };
    const special = {
      drawElements: (args) => draw(args[0], args[1], 1, false),
      drawArrays: (args) => draw(args[0], args[2], 1, false),
      drawElementsInstanced: (args) => draw(args[0], args[1], args[4], true),
      drawArraysInstanced: (args) => draw(args[0], args[2], args[3], true),
      bindFramebuffer: (args) => {
        if (args[0] === FRAMEBUFFER || args[0] === DRAW_FRAMEBUFFER)
          offscreen = args[1] !== null;
      },
      bufferData: (args) =>
        bump(
          "bufferDataBytes",
          typeof args[1] === "number" ? args[1] : args[1]?.byteLength || 0,
        ),
      texImage2D: () => bump("texUpload"),
      texSubImage2D: () => bump("texUpload"),
      texStorage2D: () => bump("texUpload"),
    };
    const counted = new Set([
      "createBuffer",
      "deleteBuffer",
      "createVertexArray",
      "deleteVertexArray",
      "createTexture",
      "deleteTexture",
      "createProgram",
      "linkProgram",
      "compileShader",
      "vertexAttribPointer",
      "bufferSubData",
      "bufferData",
    ]);
    const timed = new Set([
      "compileShader",
      "linkProgram",
      "getProgramParameter",
      "getShaderParameter",
      "getProgramInfoLog",
      "getShaderInfoLog",
      "getActiveUniform",
      "getActiveAttrib",
      "getUniformLocation",
      "getAttribLocation",
      "getUniformBlockIndex",
    ]);
    for (const name of Object.getOwnPropertyNames(proto)) {
      const descriptor = Object.getOwnPropertyDescriptor(proto, name);
      if (typeof descriptor.value !== "function" || name === "constructor")
        continue;
      const original = descriptor.value,
        hook = special[name];
      const isCounted = counted.has(name),
        isUniform = name.startsWith("uniform"),
        isTimed = timed.has(name);
      perf.glByName[name] = 0;
      proto[name] = function (...args) {
        perf.glByName[name]++;
        bump("glCalls");
        if (hook) hook(args);
        if (isCounted) bump(name);
        if (isUniform) bump("uniformCalls");
        if (!isTimed) return original.apply(this, args);
        const started = performance.now();
        const result = original.apply(this, args);
        bump("shaderMs", performance.now() - started);
        return result;
      };
    }
  }

  function installDomCounters() {
    const keyOf = (node, kind) =>
      kind +
      ":" +
      (node?.id || node?.parentElement?.id || node?.nodeName || "?");
    const note = (key, redundant) => {
      const entry =
        perf.domByKey[key] ||
        (perf.domByKey[key] = { writes: 0, redundant: 0 });
      entry.writes++;
      if (redundant) entry.redundant++;
      bump("domWrites");
    };
    const wrapSetter = (
      proto,
      property,
      kind,
      same,
      owner = (node) => node,
    ) => {
      const descriptor = Object.getOwnPropertyDescriptor(proto, property);
      if (!descriptor?.set) {
        perf.notes.push("no setter for " + property);
        return;
      }
      Object.defineProperty(proto, property, {
        ...descriptor,
        set(value) {
          note(
            keyOf(owner(this), kind),
            same(descriptor.get.call(this), value),
          );
          descriptor.set.call(this, value);
        },
      });
    };
    wrapSetter(
      Node.prototype,
      "textContent",
      "text",
      (current, value) => current === String(value),
    );
    wrapSetter(
      HTMLElement.prototype,
      "hidden",
      "hidden",
      (current, value) => Boolean(current) === Boolean(value),
    );
    wrapSetter(
      CSSStyleDeclaration.prototype,
      "transform",
      "style.transform",
      (current, value) => current === value,
      (style) => style.__perfOwner,
    );
    const styleDescriptor = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      "style",
    );
    Object.defineProperty(HTMLElement.prototype, "style", {
      ...styleDescriptor,
      get() {
        const style = styleDescriptor.get.call(this);
        style.__perfOwner = this;
        return style;
      },
    });
    const setAttribute = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (name, value) {
      note(
        keyOf(this, "attr[" + name + "]"),
        this.getAttribute(name) === String(value),
      );
      return setAttribute.call(this, name, value);
    };
    for (const method of ["add", "remove", "toggle"]) {
      const original = DOMTokenList.prototype[method];
      DOMTokenList.prototype[method] = function (...args) {
        const before = this.value,
          result = original.apply(this, args);
        note("class." + method + ":" + args[0], before === this.value);
        return result;
      };
    }
    const getElementById = Document.prototype.getElementById;
    Document.prototype.getElementById = function (id) {
      perf.idLookups++;
      return getElementById.call(this, id);
    };
    const observe = () =>
      new MutationObserver((records) => {
        for (const record of records) {
          const key = keyOf(
            record.target,
            record.type +
              (record.attributeName ? "[" + record.attributeName + "]" : ""),
          );
          perf.mutationByKey[key] = (perf.mutationByKey[key] || 0) + 1;
          bump("mutations");
        }
      }).observe(document, {
        subtree: true,
        childList: true,
        attributes: true,
        characterData: true,
      });
    observe();
  }

  function installLongFrames() {
    if (
      !PerformanceObserver.supportedEntryTypes.includes("long-animation-frame")
    ) {
      perf.notes.push("no LoAF support");
      return;
    }
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        perf.longFrames.push({
          start: entry.startTime,
          duration: entry.duration,
          blocking: entry.blockingDuration,
          renderStart: entry.renderStart,
          styleAndLayoutStart: entry.styleAndLayoutStart,
          scripts: entry.scripts.map((script) => ({
            invoker: script.invoker,
            fn: script.sourceFunctionName,
            url: script.sourceURL.split("/").pop(),
            duration: script.duration,
            forcedStyleAndLayout: script.forcedStyleAndLayoutDuration,
          })),
        });
    }).observe({ type: "long-animation-frame", buffered: true });
  }
};
