# Visual relaunch research: three.js r180 side-scroller

Verdict: stay on `WebGLRenderer`, write one custom fullscreen pass instead of vendoring EffectComposer, and fix three texel-grid problems in the game's own code first. Nothing in the repository was modified. Facts marked "source" were read in the r180 tag or in the vendored files.

## Findings in the game's code that change the plan
- **Scroll is not quantised.** The camera does not travel; the world scrolls along Z. `updateCamera` in `game.js` already rounds the look target to `pixel = viewWidth / canvas.width`, so the swimming comes from the world scroll.
- **Zoom is continuous.** `viewWidth` is damped with speed (`side-camera.mjs`), so texel size changes every frame during zoom and no snapping survives it.
- **Upscale ratio is non-integer.** `resizeScene` uses `Math.ceil(innerWidth / factor)` stretched to 100% by CSS. MDN defines `pixelated` as nearest-neighbour to an integer multiple, then smooth interpolation, which is a likely cause of the blur.
- **Rider costs about 44 draw calls.** `assets/pixel-rider.glb` has 44 mesh primitives, 10 materials, 1,676 triangles, 13 joints and no animations; the shadow pass doubles the calls.
- **Particles are 260 separate `Mesh` objects** in `pixel-effects.mjs`, so up to 260 draw calls.

## 1. RenderPixelatedPass
- **Exists in r180:** `examples/jsm/postprocessing/RenderPixelatedPass.js` (source).
- **Signature:** `new RenderPixelatedPass(pixelSize, scene, camera, options = {})`, with `options.normalEdgeStrength` (default 0.3) and `options.depthEdgeStrength` (default 0.4). Defaults use `||`, so set 0 on the property afterwards.
- **Other API:** `pixelSize`, `pixelatedMaterial`, `setPixelSize()`, `setSize()`, `dispose()`.
- **How it works:** it renders the scene twice at `floor(size / pixelSize)`: a beauty pass into a HalfFloat target with `DepthTexture`, then a pass with `scene.overrideMaterial = MeshNormalMaterial`. A 4-neighbour kernel darkens depth edges and brightens normal edges.
- **What it lacks:** toon lighting, palette, sub-pixel compensation. It must be the first pass.
- **Files to vendor (8, about 35 KB):** `postprocessing/EffectComposer.js`, `Pass.js`, `ShaderPass.js`, `MaskPass.js`, `RenderPixelatedPass.js`, `OutputPass.js`, and `shaders/CopyShader.js`, `OutputShader.js`. Keep the sibling `postprocessing/` and `shaders/` folders; the existing import map resolves their bare `'three'` imports.
- **`OutputPass` is required:** the pass's own shader has no tone-mapping or colour-space code.
- **Licence:** MIT, covered by the existing `vendor/THREE-LICENSE.txt`.
- **Snapping in the example:** `webgl_postprocessing_pixel.html` has `pixelAlignFrustum()`, which only shifts the frustum by the fractional texel. r186 adds `pixelAlignObject`, `snapObjectRotation` and `cameraZoomSnap` (PR #33908).
- **Credit:** the example page credits Kody King (PR #22322, merged as #24873). The t3ssel8r link is UNVERIFIED on a primary page; a secondary article credits his 2020 Unity videos for pixel-perfect outlines with convex-edge highlights.
- **Recommendation:** prototype with it at `pixelSize = 1` to judge the look, but do not ship it. It doubles draw calls, the override pass ignores vertex-shader sway and alpha cut-outs, and particles get outlined.
- Sources: https://github.com/mrdoob/three.js/blob/r180/examples/jsm/postprocessing/RenderPixelatedPass.js , https://threejs.org/docs/pages/RenderPixelatedPass.html , https://github.com/mrdoob/three.js/pull/33908 , https://davidholland.netlify.app/articles/3d-pixel-art-rendering

## 2. Hand-written single pass
- **Target (source):** `new WebGLRenderTarget(w, h, { count: 2, type: HalfFloatType, depthTexture: new DepthTexture(w, h) })`, read through `renderTarget.textures[i]`. The example `webgl_multiple_rendertargets.html` uses `RawShaderMaterial` with `glslVersion: GLSL3`.
- **MRT caveat:** built-in materials declare only `layout(location = 0) out highp vec4 pc_fragColor`, so each needs an `onBeforeCompile` patch for a second output (UNVERIFIED, untested).
- **Cheaper option:** skip the normal buffer. Orthographic depth is linear, so reconstruct normals from depth differences in the pass (standard maths, UNVERIFIED on a page).
- **Tone mapping:** the renderer applies it and sRGB only when the target is null (vendored `three.module.js` near line 6942). Copy `ACESFilmicToneMapping()` and `sRGBTransferOETF()` usage from `OutputShader.js`.
- **Shader core:**
```glsl
float d = texture2D(tDepth, uv).r, dd = 0.;
// 4 neighbours: dd += clamp(dN - d, 0., 1.);  the shallower texel owns the line
float sil = step(.01, dd);
float crease = step(.1, creaseSum); // sum of (1 - dot(n, nN)) on the shallower side
col *= sil > 0. ? 1. - depthEdge : 1. + normalEdge * crease;
col = sRGBTransferOETF(vec4(ACESFilmicToneMapping(col), 1.)).rgb;
float b = bayer4(mod(gl_FragCoord.xy, 4.)) / 16. - .5; // rows 0 8 2 10 / 12 4 14 6 / 3 11 1 9 / 15 7 13 5
col = floor((col + b * spread) * levels + .5) / levels; // or a NearestFilter palette lookup
col *= 1. - vig * smoothstep(.4, .9, length(vUv - .5));
```
- **Cost:** the composer route is 2 scene renders, 2 fullscreen quads and 4 HalfFloat targets. The custom route is 1 scene render, 1 quad and 1 target, with no vendored files. At 390 to 720 px wide, fill cost is negligible either way; the gain is draw calls and control.
- **iOS:** declare `uniform highp sampler2D`.
- **Recommendation:** dither only gradients such as sky and fog, never flat platforms.
- Sources: https://github.com/mrdoob/three.js/blob/r180/examples/webgl_multiple_rendertargets.html , https://en.wikipedia.org/wiki/Ordered_dithering , https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices

## 3. Smooth scrolling at low resolution
- **Generic recipe:** render one texel larger than visible, round the position, draw offset by the fraction. The GameMaker article uses `draw_surface(view_surf, -frac(x), -frac(y))`; a Godot demo uses 322x182 for 320x180.
- **For this game:**
  - `texel = viewWidth / canvas.width`; `snapped = Math.round(scroll / texel) * texel`; place the world at `snapped`.
  - Give the canvas 2 spare texels and move it by the remainder with a CSS `transform`, or a UV offset in the pass. The CSS variant is my proposal, UNVERIFIED.
  - Size the canvas so device pixels per texel is an integer.
- **Vertical grid:** the camera pitches about 9 degrees (`y + 5.2` at `x = 32`), so world-Y rounding lands on 0.987 texel. Round along camera up, as `pixelAlignFrustum` does.
- **Zoom:** use 2 or 3 discrete levels with integer texels per world unit, or fixed zoom with more look-ahead. This also fixes the tiny rider.
- **Parallax:** each layer has its own remainder, so one global shift cannot serve all layers. Snap every layer's final transform consistently, or put sky and far layers in a second canvas or CSS layer with its own shift.
- Sources: https://yal.cc/gamemaker-smooth-pixel-perfect-camera/ , https://github.com/voithos/godot-smooth-pixel-camera-demo , https://github.com/Radivarig/UPixelator_Documentation , https://developer.mozilla.org/en-US/docs/Web/CSS/image-rendering

## 4. Stylised lighting
- **`MeshToonMaterial`:** `gradientMap` must use `NearestFilter` for min and mag (docs). The shader reads `.r` at `dotNL * 0.5 + 0.5`; with no map it gives two tones split at 0.7 (source). The official example builds it with `new DataTexture(colors, n, 1, RedFormat)`.
- **`flatShading` on toon:** not a declared property, though the generic define path would probably honour it (UNVERIFIED). Box normals are already per face.
- **Recommendation:** use toon with a 3 or 4 step map and flat colours instead of noise. Reserve `onBeforeCompile` stepping for later.
- **Sky:** `scene.background` accepts a `CanvasTexture` (source); a CSS gradient behind an alpha canvas also works.
- **Atmospheric perspective:** set fog colour to the horizon colour and `fog: false` on playable platforms and the rider. This directly fixes the contrast problem.
- **Rim:** orthographic view direction is the constant `vec3(0, 0, 1)` (source), so use the second directional light as a coloured top/back light.
- **God rays:** `GodRaysShader.js` exists but is multi-pass. Fake them with 3 to 5 additive gradient quads in a parallax layer.
- **Bloom:** `UnrealBloomPass(resolution, strength, radius, threshold)` uses 5 mips, 11 HalfFloat targets and 13 fullscreen draws (source). The official selective example renders the scene twice with two composers. It also smears texels, so use additive halo sprites as one `InstancedMesh`.
- Sources: https://threejs.org/docs/pages/MeshToonMaterial.html , https://github.com/mrdoob/three.js/blob/r180/examples/jsm/postprocessing/UnrealBloomPass.js , https://github.com/mrdoob/three.js/blob/r180/examples/webgl_postprocessing_unreal_bloom_selective.html , https://discourse.threejs.org/t/unrealbloompass-poor-performance-on-macos-safari-with-intel/42606

## 5. Animated environment
- **Wind sway:** `begin_vertex` defines `transformed` in local space and `project_vertex` applies `instanceMatrix` (vendored lines 316 and 464). Inject after `#include <begin_vertex>`, for example `transformed.z += sin(uTime + instanceMatrix[3].z) * amp * (position.y + .5);`. Add the uniform through `shader.uniforms` and set `customProgramCacheKey`.
- **Shadows with sway:** casters need `customDepthMaterial` with the same patch (JSDoc in vendored core).
- **Pixel-art look:** quantise time to about 10 Hz and offsets to whole texels.
- **Water and waterfalls:** step `texture.offset` in whole texels on a `RepeatWrapping` texture. `Water.js` renders a reflection and is the wrong cost and style.
- **Heat haze:** a whole-texel UV offset in the final pass.
- **Particles:** one `InstancedMesh` of 260, using `setMatrixAt`, `setColorAt`, `instanceMatrix.setUsage(DynamicDrawUsage)` and `count = active`. A fully GPU-simulated system is unnecessary at this size. `Points` also works; the guaranteed maximum point size is 100 px.
- Sources: https://discourse.threejs.org/t/how-do-i-make-interactive-grass-patches/65340 , https://al-ro.github.io/projects/grass , https://github.com/mrdoob/three.js/blob/r180/examples/webgl_instancing_dynamic.html

## 6. Character animation
- **API (vendored source):** `action.crossFadeTo(fadeInAction, duration, warp = false)`, `AnimationUtils.makeClipAdditive(targetClip, referenceFrame = 0, referenceClip = targetClip, fps = 30)`, `AdditiveAnimationBlendMode`. Example: `webgl_animation_skinning_additive_blending.html`.
- **Recommendation: hybrid.** Bake 4 to 6 short Blender clips (push, crouch, pop, air, land, bail), call `mixer.update(dt)`, then apply the procedural lean and trick offsets on top. Step playback at about 12 fps.
- **t3ssel8r's advice:** "Large actions tend to be conveyed through smears"; small actions rely on "limited animation and duplicate frames".
- **Squash and stretch:** scale the rider group about the board contact point for 2 to 4 frames. Bone-scale shear is UNVERIFIED.
- **Dead Cells:** 3D models from 3ds Max (FBX) are rendered by an in-house tool "in a very small size and without antialiasing", as PNG frames plus normal maps with a toon shader. The character is about 50 px high. Stated downsides: flickering pixels and low detail.
- **For this game:** offline sheets would lose the procedural poses. A runtime impostor is my inference: render rider and board into a fixed 64 to 96 texel target and draw it as a snapped `NearestFilter` quad. That gives constant pixel density and a sprite-space outline.
- **Draw calls:** merge the 44 primitives by material.
- Sources: https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i- , https://cascadeur.com/blog/general/making-an-animation-for-a-3d-pixel-art-game

## 7. Mobile performance
- **Budgets:** there are no official numbers. A three.js maintainer quotes Oculus Quest guidance of 50 to 100 draw calls and 50,000 to 100,000 triangles, and calls it "just a guess". Measure with `renderer.info.render.calls`.
- **Shadows:** each shadow light redraws all casters (manual). Replace the 1024 map with a pixel blob shadow (plane, `MeshBasicMaterial`, `depthWrite: false`), which also shows the landing spot.
- **Allocations:** hoist per-frame ones such as `skater.position.clone()` in `game.js`.
- **Dynamic resolution:** only integer device-pixels-per-texel steps.
- **`powerPreference`:** it is only a hint (MDN); `'high-performance'` is unnecessary here.
- **Context loss:** three already calls `preventDefault()` and re-initialises on restore (vendored lines 15852 to 15874). The game shows a fatal reload message instead of pausing until `webglcontextrestored`. Test with `renderer.forceContextLoss()`.
- **Frame pacing:**
  - `requestAnimationFrame` generally matches the display refresh rate (MDN).
  - iOS Safari stays at 60 fps on 120 Hz screens unless a feature flag is turned off (WebKit bug 173434, commenter reports).
  - iOS low-power mode throttles it.
  - Use a fixed timestep with an accumulator, clamp to 0.25 s, interpolate, then snap to texels.
- Sources: https://discourse.threejs.org/t/three-scene-optimization-texture-size-calculation-in-gpu-compression-merge-meshes-what-the-limits/23972 , https://github.com/mrdoob/three.js/blob/r180/manual/en/shadows.html , https://bugs.webkit.org/show_bug.cgi?id=173434 , https://motion.dev/magazine/when-browsers-throttle-requestanimationframe , https://gafferongames.com/post/fix_your_timestep/ , https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame

## 8. WebGPU and TSL
- **No-build is possible:** r180 ships `build/three.webgpu.js` (1.88 MB unminified) and `three.tsl.js`, loadable through an import map.
- **Official manual (current version; the page does not exist at the r180 tag):**
  - The renderer is "still in an experimental state".
  - `ShaderMaterial`, `RawShaderMaterial` and `onBeforeCompile()` "are not supported".
  - `EffectComposer` is not supported.
  - `WebGLRenderer` "is still maintained and the recommended choice for pure WebGL 2 applications".
- **API churn after r180:** async methods deprecated in r181, `PostProcessing` renamed `RenderPipeline` in r183.
- **Browser support:** Chrome Android 121+ on Android 12+; Safari 26 ships WebGPU. Older devices fall back to a WebGL 2 backend.
- **Verdict: stay on `WebGLRenderer`.** Every technique above relies on `onBeforeCompile` or `ShaderMaterial`, nothing needs compute, the download is larger, and a vendored project would absorb renames every release.
- Sources: https://threejs.org/manual/pages/webgpurenderer.html , https://github.com/mrdoob/three.js/wiki/Migration-Guide , https://developer.chrome.com/blog/new-in-webgpu-121 , https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-this-fall-in-safari-26-beta/

## Biggest visual wins per unit of effort
1. Integer device-pixels-per-texel canvas sizing (removes the blur).
2. Quantised world scroll plus sub-texel canvas shift, and discrete zoom levels.
3. Contrast separation: fog off on playable layer and rider, far layers tinted to the horizon colour, gradient sky.
4. Custom outline pass, with outlines on the playable layer and rider only.
5. `MeshToonMaterial` with a 3 or 4 step `gradientMap`, flat colours instead of noise.
6. Blob shadow replacing the shadow map (frees draw calls, shows landing spot).
7. Rider impostor target with stepped 12 fps animation and squash and stretch.
8. Particles and halo sprites as `InstancedMesh`; rider merged by material.
9. Stepped wind sway, scrolling waterfall texels, additive ray quads.
10. Palette quantisation and gradient-only dithering in the same pass.

## UNVERIFIED summary
- t3ssel8r's own pages or videos (secondary sources only).
- MRT patching of built-in materials, and `flatShading` on toon materials.
- The CSS-transform sub-texel shift and the rider impostor (my proposals, untested).
- Depth-reconstructed normals as a sourced technique.
- Android Chrome refresh rates per device; iOS context loss on backgrounding (the Khronos wiki returned 403).
- Bone-scale shear behaviour.

