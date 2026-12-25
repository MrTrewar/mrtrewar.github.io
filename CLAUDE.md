# Welcome to the Jungle — Claude Instructions

## Project Stack

This project uses JavaScript, CSS, HTML, and Python. Frontend work involves vanilla JS with CSS styling. Use ES6+ syntax and modern CSS features.

## Project Overview

Personal project hub at https://wiegero.com. Since 2026-12-25 the landing page is **Blickpunkt Erde**, a zoomable star map (`index.html` + `blickpunkt-erde/`, see the sub-project below). Before that the root redirected to `skate-rush/`. The sections on key mechanics, `js/config.js` and shortcuts describe the 2D skateboarding side-scroller in `game.html`.

**Genre:** Endless runner / skateboarding platformer
**Tech Stack:** Vanilla HTML/CSS/JS, anime.js for animations, Supabase for online leaderboard
**Deploy:** GitHub Pages (auto-published from `main` branch)

---

## Key Game Mechanics

- **Controls:** A/D move left/right, Space jumps (Ollie), P pauses, Enter restarts
- **Mobile:** Slide-Joystick links (Finger halten + sliden), Jump-Button rechts
- **Scoring:**
  - Jump landing (Kickflip) = 10 pts
  - Rail grinding (Rail Lock) = 5 pts + 1 pt/frame
  - All multiplied by combo meter (max 8x)
- **Progression:** 3 levels unlocked at score thresholds (0 → JUNGLE, 1500 → CITY, 3000 → NIGHTPARK)
- **Difficulty Ramp:**
  - Level 1 starts at speed 1.5, ramps up +0.3 every 50 frames
  - Level 2 base 3.5, Level 3 base 4.5

---

## File Structure

```
MrTrewar.github.io/
├── index.html                         # Blickpunkt Erde (= wiegero.com landing page)
├── blickpunkt-erde/                   # Star map: js/, img/, fonts/, data.js, style.css, *.json
├── skate-rush/                        # Jungle Ride Rush (3D, was opened by the root until 2026-12-25)
├── archiv/                            # Game archive (3D predecessor, 2D classic)
├── board.html                         # Shared Board (collaborative canvas, moved from index)
├── game.html                          # 2D classic (no manifest since 2026-11-28)
├── training.html                      # Training page (stub)
├── CLAUDE.md                          # This file
├── js/
│   ├── config.js                      # Game config, level data, gameSettings
│   ├── game.js                        # Main game loop, collision, input handling
│   ├── player.js                      # Player physics, state, animation
│   ├── world.js                       # Procedural platform/rail generation
│   ├── ui.js                          # HUD, leaderboard, score popups
│   ├── effects.js                     # Sparks, explosions, visual FX
│   └── audio.js                       # Sound effects
├── css/
│   └── style.css                      # Full styling
├── assets/
│   ├── images/
│   │   ├── player_body_*.png          # Player animation frames (4 states × 2 frames)
│   │   ├── skateboard.png
│   │   ├── explosion_sprite.png       # Death sprite sheet
│   │   ├── platform_ground.png, rail_segment.png
│   │   └── backgrounds/level*.jpg
│   └── sounds/
│       ├── kickflip.wav
│       ├── land.wav
│       ├── grind_loop.mp3
│       └── explosion.wav
├── gym-tracker/                       # Separate fitness tracking app (not game)
└── (other files: index, leaderboard, etc.)
```

---

## Sub-Project: Blickpunkt Erde (`index.html` + `blickpunkt-erde/`)

The landing page: a WebGL 2 star map without libraries or build step. German UI. Read `blickpunkt-erde/README.md` for the data formats, how the positions were measured and the picture licences.

- `index.html`: markup, `<dialog id="menu">` (links to all projects), `<dialog id="inf">` (sources, licences, known deviations from NASA's numbers), start screen `#boot` with project links as a fallback. Scripts are classic `defer` scripts that share one global scope, so their order matters.
- `js/core.js` sphere maths, camera, van Wijk flights; `js/gl.js` shaders, textures, loading queue; `js/scene.js` sky, stars, picture layers, labels; `js/astronaut.js` figure, exhaust, dust; `js/space.js` 3D distances; `js/ui.js` card, slider, tour, gestures, menu; `js/sound.js` WebAudio; `js/main.js` frame loop and start.
- `data.js`: `D.T` targets with all visible texts, `D.L` picture layers (tangent plane geometry in arcsec), `D.X` surrounding photos. A new picture needs a layer in `D.L` and the file `img/<name>.webp`; `homepage.test.mjs` compares both lists.
- `#<id>` in the address opens a target directly (`#orion`, `#carina`, `#gc`, …).
- Every credit and licence in the info dialog is required (several photos are CC BY / CC BY-SA): when a picture is added or removed, change the dialog and `blickpunkt-erde/README.md` too.

---

## Sub-Project: GymProgress Pro Hybrid (`gym-tracker/`)

Training tracker (Vanilla JS, Supabase). **Two switchable plans** via `#planSelect` (active plan persisted in `localStorage` key `gym_active_plan`):

- **Classic** — original 4-day split (day-keys `mo/di/do/fr`), unchanged.
- **Hybrid** — pragmatic 3+3 (Mo–Sa, Sun off): 3 strength days (`hmo` Upper Strength, `hmi` Lower Athletic, `hfr` Full Body/Pump) + 3 easy runs (`hdi`, `hdo`, `hsa`). All runs Zone 2 + strides — no hard intervals in early weeks.

Day-keys (`hmo/hdi/hmi/hdo/hfr/hsa`) are deliberately disjoint from Classic (`mo/di/do/fr`), so both plans share the `sessions` / `set_logs` tables without colliding.

**Files:**

- `gym-tracker/app.js` — plan-aware core (`activeDays()`, `renderDayNav()`, `switchPlan()`); strength rendering, double progression, week tracker
- `gym-tracker/hybrid-plan.js` — data only: `HYBRID_PLAN` (days + exercises) and `RUN_PLAN_12W` (12-week run progression)
- `gym-tracker/cardio.js` — run logging (`renderCardioDay`, `saveCardioSession`), ACWR (`calculateACWR`/`getACWRColor`), 12-week plan table

**Supabase migration** (run once in SQL editor — also in the `cardio.js` header):

```sql
ALTER TABLE set_logs ADD COLUMN IF NOT EXISTS distance_km  FLOAT;
ALTER TABLE set_logs ADD COLUMN IF NOT EXISTS duration_min FLOAT;
ALTER TABLE set_logs ADD COLUMN IF NOT EXISTS rpe          FLOAT;
ALTER TABLE set_logs ADD COLUMN IF NOT EXISTS avg_hr       INT;
```

**ACWR:** acute (last 7 days km) ÷ chronic (28-day weekly average). Colour ampel: <0.8 blue (underloaded), 0.8–1.3 green (sweet spot), 1.3–1.5 yellow (caution), >1.5 red (danger). Only shown in Hybrid mode.

---

## Sub-Project: Jungle Ride 3D (`skate-3d/`)

The 3D skate game at `/skate-3d/` (linked from the archive). Vanilla ES modules, three.js r180 in `vendor/`, no build step. A relaunch is in progress:

- Spec: `docs/superpowers/specs/2026-11-14-skate-3d-relaunch-design.md`
- Plan with status table and approval gates: `docs/superpowers/plans/2026-11-14-skate-3d-relaunch.md` (read the status table first)
- Baseline numbers: `docs/superpowers/research/2026-11-14-skate-3d-relaunch/baseline.md`

**Layout (since phase 0, 2026-11-14):**

- `app/` entry (`main.mjs`), run lifecycle (`states.mjs`), frame loop (`loop.mjs`), shared state (`session.mjs`), QA diagnostics (`inspect.mjs`, exported as `inspectGame` from `main.mjs`)
- `render/` renderer and camera, surface meshes, rider model, ghost; since phase 1 also `pixel-grid.mjs` (integer scale, view width), `post-pass.mjs` (depth outline), `sky.mjs`/`sky-bands.mjs`, pools (`tiled-pool`, `particle-pool`, `halo-pool`), `blob-shadow.mjs` and `worlds/jungle*.mjs`
- `app/query-options.mjs`: `?seed=<n>` fixes the run seed, `?backdrop=off` hides the jungle far plane; `app/settings.mjs`: stored settings at runtime (model in `meta/settings.mjs`; reduced motion defaults to `prefers-reduced-motion`, switched live via `render/motion.mjs`); `app/pause-flow.mjs` (pause and 3-2-1), `app/tutorial-flow.mjs` ("Erste Line", course in `meta/tutorial.mjs`: seed 2026, `Run` option `script`), `app/haptics.mjs` (vibration)
- `rider/` (since phase 2) rider v2 rig, baked clips (`clips.mjs`), clip state machine (`clip-state.mjs`, Node-testable) and trick layer; the figure is drawn as a 96×96 sprite (`render/rider-sprite.mjs`) and composed in `render/composite-shader.mjs`
- `ui/` HUD, menus, help (incl. start-screen quick help), result card, floating points (`float-points.mjs`), live trick points (`live-points.mjs`), `i18n.mjs` (fills `data-i18n`, `data-i18n-segments`, `data-i18n-attr`). Since phase 4: `ui/views/` builds HUD, touch buttons, pause/help dialogs and the result card as templates (`buildViews()` before `applyStrings()`); `layout.mjs` (`body[data-layout]` desk/touch/handheld, `--field-h`, `cameraReserve`, landscape hint), `rider-tags.mjs` + `cue.mjs` (key cue and combo ring over the head), `best-combo.mjs`, `focus-trap.mjs`. Since phase 4 part 2: `dialogs.mjs` (stack of modal dialogs: focus, Tab trap, Escape, focus back), `settings.mjs` + `key-settings.mjs` (settings dialog, rebinding), `tutorial.mjs` (lesson block), `key-names.mjs` (key caps from the current bindings or touch buttons for help, quick help, tutorial and cues), views `settings-view.mjs`, `tutorial-view.mjs`
- `input/` keyboard and touch buttons → actions (`actions.mjs` `ACTION_TABLE`: keys, touch button, symbol; `bindings.mjs` rebinding + storage `jungle-ride:ride-v5:keys`; `held-actions.mjs` records every change through the session's `ReplayRecorder`; `touch.mjs` keeps touches near the screen edge from iOS gestures)
- `i18n/strings.de.mjs`, `i18n/help.de.mjs`: every visible text, with real umlauts. Only `<title>`, meta description and `<noscript>` stay in `index.html`.
- `style/` tokens (fonts, sizes ≥ 12 px, spacing, colours per world on `body[data-level]`), frame (top bar, footer), hud, rider, menus, dialogs, settings, card, touch, angel, tutorial (loaded in that order); fonts in `vendor/fonts/` (Sofia Sans Extra Condensed, JetBrains Mono, OFL, provenance in `HERKUNFT.txt`)
- `sim/` (since phase 3, rules `ride-v5`, replaces `simulation.mjs`): `run.mjs` (Run: world position `distance`, no `run.x`), `physics.mjs` (tempo, push, exact jump arc), `tricks.mjs` (hold/release state per flight), `trick-names.mjs`, `landing.mjs`, `scoring.mjs` (combo, ring), `flow.mjs`, `generator.mjs` (provisional, gap rule 4.2), `run-events.mjs`, `records.mjs`, `replay.mjs`, `constants.mjs` (all values). State code uses only + − × ÷, `Math.sqrt`, min/max/abs/floor/round (test in `sim-replay.test.mjs`). Actions: `run.setAction(action, down)` with `push`, `brake`, `jump`, `flip`, `grab`; they act on the next tick.
- Key values (since gate C, 2026-11-22): jump 16.8 up, gravity 32 → 1.05 s airtime on equal height; base tempo 10 → 13 m/s in the first 2 s, then 13 + 1.5 per 520 m stage (max 19); flow factors ×1 / ×1.05 / ×1.10; trick boost PERFECT 8 % / CLEAN 5 % / SKETCHY 2 % (max 8 %, −3 %/s, braking spends it, bail clears it); push/brake ×1.45 / ×0.5 at 5/s on the ground; air control after a jump ±0.15 around the take-off factor at 1/s (none after rolling off); push × bail ≥ 0.5; ground speed = travel tempo (camera) + own speed, the difference moves the rider in the frame (`sim/frame.mjs`, `run.offset`: camera spring 0.8 → 2.4/s over 13 → 20.9 m/s, soft walls at 10 %/65 % of 34 units, back to rest on release); flip turn 0.32 s, spin 180° 0.26 s, grab pose 0.1 s / points from 0.25 s; PERFECT = last release within 0.2 s; ring 1.0 s; flow −5/s over the whole bar, SPECIAL 8 s. Course (`sim/generator.mjs`, `sim/obstacles.mjs`): push gaps (`demand: "push"`, take-off `cue: "push"`, orange arrows) and brake stones (`motif: "stone"`/`"brake"`, blue), warm-up 170 m; both count the full air control (`airReach`), so A/D only in the air never clears them. Lab and bots read the markings via `tools/course-driver.mjs` (`drive`) and `tools/lab/plan.mjs` (`TakeoffPlanner`).
- Angel mode (since 2026-11-22, spec 16, gate E approved 2026-11-22): after every crash the rider rises as an angel (2.2 s transition, skippable with Space/Enter/tap from 0.4 s), then a vertical shooter with auto-fire runs until the first hit; the card shows skate + angel. `angel/` is the deterministic simulation (`angel-run.mjs` class `AngelRun`, `combat.mjs`, `enemies.mjs`, `spawner.mjs`, `shots.mjs`, `score.mjs`, `transition.mjs`, `field.mjs`, `constants.mjs`; fixed step 1/60, only + − × ÷ and `Math.sqrt`). Flow: `app/angel-flow.mjs` (`beginAngel`, `skipAngel`, `updateAngelFlow`, `renderAngel`), `app/states.mjs` (`bookSkate`, `finishAngel`, `afterCrashInput`), `app/inspect-angel.mjs` (`inspect().angel`). Render: `render/angel-scene.mjs` (own scenes and grid ≥ 24 units high, ≥ 18 wide), `angel-backdrop.mjs`, `angel-sky.mjs`, `angel-actors.mjs`, `angel-shapes.mjs`, `angel-figure.mjs` (since round 2 no wings: arm strokes, halo, bob on the rider-v2 bones); round 2 (2026-11-23): `angel-actors.mjs` + `angel-instances.mjs` (`InstanceSet`, one InstancedMesh per shape, hidden at count 0, fragments outside the field dropped by a shader patch, not clipping planes, so the precompile covers them) + `angel-marks.mjs` (warning bands, arrows, dashed lines, laser), shapes `angel-shapes-jungle/-neon/-dunes/-shots.mjs`, events `app/angel-events.mjs`; `post-pass.mjs` `freeze()`/`setFade()` dissolve the frozen skate frame in a 4×4 pattern. Input `input/angel-input.mjs` (WASD/arrows, relative finger drag), UI `ui/angel-hud.mjs`, `ui/angel-card.mjs`, texts `i18n/angel.de.mjs`, style `style/angel.css`. `?angel=off` keeps the old crash (used by side-browser). Round 2 (2026-11-23): 17 enemy kinds in `angel/kinds.mjs` (2 shared, 5 per world; the shooter runs in the world of the crash, `AngelRun` option `world`), behaviours `angel/foes-*.mjs` + `foe-kit.mjs` (`enemy.warn`/`danger` announce attacks, no hit while warning), waves `angel/waves.mjs`, power-ups `angel/power.mjs` (rate and spread in 3 levels, −1 after 12 s, shield; own drop stream). Values: points 8–90, big 250–400, chain every 8th kill up to ×3, invulnerable 1.5 s, waves every max(0.32, 1.05 − 0.011·t) s (denser above 32 units height), pairs from 45 s, big enemies at 16 s then every 22 s. Records `jungle-ride-3d-ride-v5-angel-v1` (old key taken over once). Phase 6 round 2 (2026-11-28, rules `angel-v3`, spec 16.9) replaces the power-up, wave and big-enemy values of this bullet: nine power-ups in `angel/power.mjs` (rate and spread 3 levels / 12 s, shield stacks to 3 with 1 s grace, wingmen up to 2 for 14 s, pierce 8 s, homing 8 s, shock wave at once, slow motion 5 s, points ×2 10 s; all values in `POWER`), `angel/drops.mjs` (a clock arms the next kill: 2.2 s, then 4.5 s, then 6 s after each drop; a gift from the top after 1.8 s without a kill; first drop rate or spread, second a shield; big enemies always drop; `DROPS`), `angel/pickups.mjs`, `angel/feathers.mjs` (piercing and homing feathers); waves every max(0.3, 0.75 − 0.005·t) s, enemy pace up to +80 % over 180 s, big enemies at 12 s then every 18 s. Render: `render/angel-shapes-power.mjs` (one own form per kind), `render/angel-actor-tables.mjs` (capacities and shape tables), shield rings (one per layer, behind the figure), wingmen and the shock wave in `render/angel-actors.mjs`; HUD chips with level or seconds left in `ui/angel-powers.mjs`.
- Storage: tutorial seen `jungle-ride:ride-v5:tutorial`, settings `jungle-ride:ride-v5:settings` (assist records under scope `assist:<scope>`), records `jungle-ride-3d-ride-v5`, missions `jungle-ride:ride-v5:missions` (since phase 7: `{ version: 1, progress: { level, done, totals }, choices: { deck, trail, world, legacy } }`; the board colours of the old challenges are taken over once from `jungle-ride:ride-v5:progress`, else `jungle-ride:side-jungle-v4:progress`, which stay untouched; `progress.mjs` is gone), daily ghost `jungle-ride:ride-v5:gap-rule-2:ghost` (`COURSE_REVISION`, gap-rule-1 before gate C; since phase 7 version 2 = an input log `{ day, seed, score, distance, ticks, log }`, checked on every read).
- Missions, daily line, sharing (since phase 7 part 1, 2026-11-28, spec 12): `meta/mission-sets.mjs` (15 sets of 3 as data, fixed order; first mission = the set's new mechanic), `meta/mission-counters.mjs` (counters from run events and a look at distance/score/flow, pure), `meta/missions.mjs` (`missionStatus`, `newlyDone`, `settleRun`, `checkProgress`), `meta/mission-store.mjs` (storage, one-time takeover of the challenge colours), `meta/unlocks.mjs` (decks, wheel trails, start world; Dunes not offered: `validate-course.mjs --shift 2` misses a gate in 7 of 200 seeds); `app/mission-flow.mjs` (counts real runs only, books once at crash, restart or menu), `ui/missions.mjs` (start screen and card), `ui/mission-toast.mjs` (two lines in the score block), `ui/boards.mjs` (boards dialog), texts `i18n/missions.de.mjs`, style `style/missions.css`. Daily line: `meta/daily.mjs` (seed from rules + course revision + UTC day, countdown), `meta/ghost-store.mjs`, `meta/ghost-replay.mjs` (`GhostReplay`: a second `Run` fed from the log, never touches the player's run), `ui/daily-clock.mjs` (countdown on the TAGESLINE button; a new UTC day refreshes the start screen). Sharing: `meta/share.mjs` (`shareSummary`, `shareText`, `cardTexts`, `shareRun`: file → text → clipboard, AbortError stops), `ui/share-card.mjs` (1200×630 2D canvas in the world's tokens), `ui/share.mjs` (card drawn ahead when the result card fills, `#share-status[data-route]`), texts `i18n/share.de.mjs`; Open Graph tags in `index.html`, image `assets/og-image.png`.
- Course (since phase 5 part 1, 2026-11-22): `sim/chunks/` replaces the motif cycles of `sim/generator.mjs` (which now only extends the course): `library.mjs` (shared chunks), `worlds.mjs` (world chunks; signatures mushroom-grove, crumble-bridge, elevated-train, dune-wave), `lessons.mjs` (Erste Line), `sequencer.mjs` (per 520 m stage: warm-up → build → peak → `gate` at the boundary; world = stage mod 3, remix from stage 4), `build.mjs` (lays pieces, beats on every chunk opening), `blocks.mjs` (kicker, slope, crumble, mushroom, mover, block), `pieces.mjs` (`COURSE` lengths), `extras.mjs` (beats, cassette, posts), `meta.mjs` (measured length/demand). Surfaces may carry `endY`/`lift`/`crumble`/`bounce`/`drift`; props in `run.props` (`sim/props.mjs`). Stages replace score thresholds: `worlds.mjs` (palettes), `gate-dissolve.mjs` + `app/gate-flow.mjs` (frozen frame dissolves in 0.5 s at the gate). Render: `render/worlds/jungle-blocks.mjs`/`jungle-parts.mjs` (jungle forms), `render/surface-pose.mjs` (mover place, crumble shake/fall), `render/course-props.mjs` (props in every world; `TONES` per world, Neon/Dunes forms of post, obstacle and gate in `render/prop-forms.mjs`), `render/ground-splash.mjs` (crash per ground: water, street, sand).
- Worlds (since phase 5 part 2): `world-scene.mjs` holds `JungleScene`, `NeonScene`, `DunesScene` (`render/worlds/`). Neon and Dunes are `LayeredWorld`s (`layered-world.mjs`): `LayeredBackdrop` (moon/sun + halo, optional far plane, three `ShapeBuilder` layers with closed base bands, ground strip, glows), `EdgeForeground` (overlay edges; placement shared with the jungle in `edge-parallax.mjs`: 1.25× camera travel, bottom edge sinks 1.25× below `view.restY`), `PlaySurfaces` (`play-surfaces.mjs`, shared with the jungle; a world passes a style: tiles, patterns, colours, ground, `blockParts` from `block-kit.mjs`). Content: `neon-skyline.mjs` (signs in the 5×7 `render/pixel-font.mjs`, texts in `i18n/worlds.de.mjs`, reflections via `sign-shapes.mjs`), `neon-train.mjs`, `neon-rain.mjs`, `neon-edges.mjs`, `neon-style.mjs`; `dunes-silhouettes.mjs`, `sand-plumes.mjs`, `dunes-edges.mjs`, `dunes-style.mjs`. Palettes `NEON`/`DUNES` in `render/palettes.mjs`, one sky texture per world (`view.skies`), angel sky per world (`AngelSky.setWorld`). Neon far plane `assets/backdrops/neon.png` from `tools/art/backdrop.mjs --world neon`; the Dunes have none (level3_bg.jpg is a night skatepark). `?world=neon|dunes` starts a free run in that world (`app/new-run.mjs`, sim option `worldShift`) — for measuring and capture runs only.
- Sound (since phase 6, 2026-11-28, spec 9): `audio/` — `engine.mjs` (AudioContext only inside a gesture, effects and music buses, headphone lowpass, limiter, every source tracked, `halt()`/`suspend()`), `sfx-skate.mjs`/`sfx-angel.mjs` (47 effects as named ZzFX layers; six pickup sounds since round 2), `sfx-bank.mjs`, `sfx.mjs`, `loops.mjs` (wind, roll, grind, scrape during a run), `sequencer.mjs` (look-ahead 0.12 s, note time = origin + k·step, changes at the next bar line), `instruments.mjs`, `music.mjs`, `mix.mjs` (voices per flow stage, filter values), `notation.mjs`, `songs/` (since round 2 eleven pieces as data, 16 bars in two parts each: three per world, two for the angel; `index.mjs` `SONG_GROUPS`, `groupOfWorld`; 12/8 pieces use `stepsPerBeat: 3`), `song-rotation.mjs` (`SongDirector`: the pieces of a world take turns, next piece on every new run, stage gate and angel flight, never the same twice; the run straight from the start screen keeps its piece), `fire-sound.mjs` (which volleys of the angel's fire tick and how loud: one tick per volley at most, quieter with a higher rate), `game-audio.mjs` (facade). ZzFX 1.4.0 (MIT) in `vendor/zzfx.mjs`, origin and two patches in `vendor/ZZFX-HERKUNFT.txt`. Game: `app/sound.mjs` (scenes, first gesture, hidden tab), `app/sound-events.mjs` (events → effects and vibration, watchers), `app/haptics.mjs` patterns; `inspect().audio`. `skate-audio.mjs` is gone. Settings: sound on by default, a stored sound value only counts with `soundChoice: 6`.
- App and legal pages (since phase 7 part 2, 2026-11-28, spec 12): `manifest.webmanifest` (own `id`/`start_url`/`scope` `/skate-3d/`; the root `manifest.json` of the 2D game was retired on 2026-11-28 by the user's decision, `game.html` no longer links a manifest), icons in `assets/icons/` (`tools/art/app-icons.mjs`). Service worker `sw.js` (classic script, scope `/skate-3d/`) with the generated list `sw-files.js`; `tools/pwa/precache.mjs` writes both (version = hash over every listed file). Cache `jr-<version>`, only same-origin 200 responses, activate deletes only old `jr-` caches; answers listed paths whatever the query, `tools/` and requests from tool pages go to the network. `app/service-worker.mjs` registers only on https and localhost/127.0.0.1, never under Playwright/Puppeteer (`navigator.webdriver`) unless `?sw=on`; `?sw=off` removes the worker and the `jr-` caches. `ui/update-notice.mjs` shows "NEUE FASSUNG BEREIT · NEU LADEN" only in the states `intro` and `over` without an open dialog (synced every frame in `app/loop.mjs`), style `style/extras.css`, texts `i18n/app.de.mjs`. `impressum.html` and `datenschutz.html` are built by `tools/legal/build.mjs` from `i18n/legal.de.mjs`, `legal-imprint.de.mjs`, `legal-privacy.de.mjs`, `legal-storage.de.mjs` (style `style/legal.css`); `[[…]]` marks a missing entry ("ANGABE FEHLT: …"), any mark adds the draft banner and `noindex`; `tools/legal/check.mjs` lists them and exits 1. The privacy text is pinned to the code by `tools/legal-pages.test.mjs` (storage keys, writers, no network calls/cookies in game modules).
- `trick-pose.mjs` keeps the special poses for `rider/trick-state-pose.mjs`. (`jungle-scene.mjs`, the old city/egypt scenes, `legacy-*.mjs` and the runway lamps are gone since phase 5 part 2.)

**Commands** (from the repo root; install once with `npm install --prefix skate-3d/tools`):

```sh
node skate-3d/tools/serve.mjs                       # http://127.0.0.1:4173/skate-3d/ (HOST=0.0.0.0 for phones)
node --test skate-3d/tools/*.test.mjs               # unit tests (556, incl. the course validator)
node skate-3d/tools/side-browser.test.cjs           # browser regression (server must run; skate with ?angel=off)
node skate-3d/tools/angel-browser.test.cjs          # angel section: transition, shooter, hit, card sum, skip ≤ 1.5 s, touch
node skate-3d/tools/audio-browser.test.cjs          # sound: nothing before a gesture, 0 sources after pause/hidden tab/crash/angel end, voices per stage, pieces rotate over four runs, volumes stored
node skate-3d/tools/audio/levels.mjs [--out <file.md>]  # offline levels of every piece per stage and every effect (after the limiter)
node skate-3d/tools/audio/music-cost.mjs [--out <file.md>]  # CPU time of the music per frame
# listening page: http://127.0.0.1:4173/skate-3d/tools/audio/lab.html
node skate-3d/tools/ui-browser.test.cjs             # Erste Line from the cues, fall/skip, pause 3-2-1 (key, touch), rebound key
node skate-3d/tools/pwa-browser.test.cjs [--shots <dir>]  # phase 7 part 2, own server: no worker under automation without ?sw=on, precache covers every loaded file, offline start/run/angel/legal pages, gym-tracker/board/root untouched, tool pages from the network, update note never in a run, ?sw=off
node skate-3d/tools/pwa/precache.mjs                # rewrite sw-files.js and the version in sw.js (after EVERY change to a shipped file)
node skate-3d/tools/legal/build.mjs                 # rebuild impressum.html / datenschutz.html from i18n/legal*.de.mjs
node skate-3d/tools/legal/check.mjs                 # release gate: lists missing entries, exit 1 while any is left
node skate-3d/tools/art/app-icons.mjs               # rebuild assets/icons/ from the favicon
node skate-3d/tools/meta-browser.test.cjs           # phase 7: mission toast clear of the rider, card, reload; TEILEN file route + clipboard; daily ghost on the 2nd attempt
node skate-3d/tools/capture/phase7.mjs --out <dir> [--size desk,land,phone]  # missions, toast, card, card after TEILEN, daily line, ghost ahead
node skate-3d/tools/capture/share-shots.mjs --out <dir> [--mode daily,endless] [--og <file.png>]  # PNG the TEILEN button shares; --og rebuilds assets/og-image.png
node skate-3d/tools/capture/run.mjs --out <dir> --world jungle,city,egypt --state start,air,grind,crash,end [--scale 2] [--query backdrop=off]
node skate-3d/tools/capture/rail-flicker.mjs [--size land --scale 3]  # rail thickness over 120 frames
node skate-3d/tools/art/backdrop.mjs                                 # rebuild assets/backdrops/jungle.png
node skate-3d/tools/art/likeness-sheet.mjs --out <file.png> [--title "Runde 5"]  # sprites vs rider v2 (gate B)
node skate-3d/tools/capture/scroll-steps.mjs [--size desk] [--out <file.json>]  # scroll remainder over 120 frames
node skate-3d/tools/capture/compare.mjs <before> <after>         # pixel diff
node skate-3d/tools/capture/fingerprint.mjs --out <file.json>    # computed-style fingerprint
node skate-3d/tools/capture/fingerprint.mjs --compare <a.json> <b.json>
node skate-3d/tools/lab/report.mjs [--quick] [--detail] [--only windows,survival,tricks]  # ride-v5 bots vs. spec section 11 (full run ≈ 5 s since gate C)
node skate-3d/tools/replay-bot.mjs --golden                     # rewrite tools/fixtures/ride-v5-golden.json (only after a deliberate rule change, then update sim-golden.test.mjs)
node skate-3d/tools/perf/run.mjs --size desk,land,phone --throttle 1,4   # render budget, spec section 7 (--mode daily: measured run beside the daily ghost)
node skate-3d/tools/lab/camera-variants.mjs                             # preview at Fire per view width, anchor and obstacle kind
node skate-3d/tools/capture/gate-c.mjs --out <dir> [--scale desk=1,land=3,phone=3]  # juice and result card (gate C)
node skate-3d/tools/capture/move-frames.mjs --out <dir> [--size desk,land]          # frame strips while D / A are held
node skate-3d/tools/capture/edge-frames.mjs --out <dir> [--world jungle,neon,dunes] [--size desk,land] [--prefix vorher]  # lower screen band over 2 s with nothing / D / A held (overlay edges)
node skate-3d/tools/lab/angel-report.mjs [--seeds 30] [--limit 300] [--worlds 0,1,2] [--md]  # angel bots per world and field size, with and without power-ups, points per minute, power-up spacing (--md: table for the evidence folder)
node skate-3d/tools/perf/run.mjs --scene angel --size desk,land,phone --throttle 1,4 [--world neon|dunes] # render budget in the shooter
node skate-3d/tools/capture/angel-frames.mjs --out <dir> [--size desk,land,phone] [--world neon|dunes]  # gate E: transition strip, shooter, card
node skate-3d/tools/art/angel-gallery.mjs --out <dir> [--size desk,land,phone] [--only power]  # every enemy, shot and power-up per world at game size and ×4, plus warnings; --only power: all nine power-ups, shield rings, wingmen, HUD chips, shock wave
node skate-3d/tools/perf/angel-heap.mjs [--world jungle,neon,dunes] [--size land] [--minutes 5] [--out <file.md>]  # heap over a long shooter flight (the heap row of run.mjs --scene angel extrapolates 10–60 s and says "nicht belastbar"; since phase 7 that tool tops up the shield so every flight lasts 60 s)
node skate-3d/tools/art/neck-sheet.mjs --out <file.png> [--title "Hals nachher"]   # neck close-up and game size of every clip (rider v2)
node skate-3d/tools/capture/phase4.mjs --out <dir> [--size desk,land,phone,small] [--prefix nachher]  # every display state + layout.json
node skate-3d/tools/lab/validate-course.mjs                             # course guarantees: 200 seeds × 6 stages, windows ≥ 300 ms, 40–60 % demand
node skate-3d/tools/capture/phase5.mjs --out <dir> [--size desk,land,phone] [--run-seed 12] [--only kicker,gate,water]  # every new block, gate dissolve, water crash
node skate-3d/tools/capture/worlds.mjs --out <dir> --world jungle|neon|dunes [--size desk,land,phone]  # start, flight, grind, push, brake, signature, blocks, gate, crash in one world
node skate-3d/tools/capture/block-gallery.mjs --out <dir> [--world neon,dunes]  # every block drawn in a world (crumble/spring only occur in jungle chunks)
node skate-3d/tools/perf/run.mjs --size desk,land,phone --throttle 1,4 --world neon  # budget in one world (course bot, 30 s in the world)
node skate-3d/tools/ui/audit.mjs [--size desk,land,phone,small] [--out <file.json>] [--shots <dir>] [--world neon|dunes]  # 25 states incl. tutorial, dialogs, countdown, angel with every power-up, daily line, mission toast, card after TEILEN (phase 7), update note on card and start screen, Impressum and Datenschutz scrolled through (phase 7 part 2): font ≥ 12 px, contrast ≥ 4.5, touch 64/96 px + 12 px gap, offscreen, no dialog scroll at 844×390/390×844, cover, keyboard (run after every UI change)
```

Captures are deterministic (seeded `Math.random`, virtual clock, CSS motion off, run seed pinned with `?seed=3892833116`): two runs are pixel-identical, so refactors are checked with `compare.mjs` and the fingerprint. Pin the run seed whenever the scene changes: three.js draws from `Math.random` for every object UUID, so a different object count otherwise changes the course.

**Gotcha:** a browser with the service worker serves the cached game until `sw.js` changes. After any change to a file under `skate-3d/` that ships, run `node skate-3d/tools/pwa/precache.mjs` (`pwa-precache.test.mjs` fails until you do). Automation never registers the worker; in a normal browser `?sw=off` removes it.

**Gotcha:** the Prettier hook reformats every file touched with Write/Edit. Dense legacy files (`trick-pose.mjs`, CSS in `style/`) would balloon past 300 lines; make small changes to them with a targeted script or accept the reformat deliberately.

---

## Critical Config Values (`js/config.js`)

```js
const gameSettings = {
  worldScrollSpeed: 1.5, // Initial speed (set 2024-03)
  jumpForce: 13, // Jump height
  gravity: 0.48, // Fall speed
  pushForce: 0.68, // Acceleration on A/D
  maxPlayerDX: 4.5, // Max horizontal speed
  coyoteTimeFrames: 7, // Frames after leaving platform to still jump
  jumpBufferFrames: 8, // Frames before landing to queue jump
  // ... (other values for platforms, rails, size, etc.)
};

const LEVELS = [
  { id: 1, name: "JUNGLE", scrollSpeedBase: 1.5, scoreThreshold: 0 }, // ← Set 2024-03
  { id: 2, name: "CITY", scrollSpeedBase: 3.5, scoreThreshold: 1500 },
  { id: 3, name: "NIGHTPARK", scrollSpeedBase: 4.5, scoreThreshold: 3000 },
];
```

---

## Change Log

### 2024-03 — Mobile Controls + Difficulty Tuning

**Fixes:**

- ✅ Mobile controls: runder Joystick (Finger halten + links/rechts sliden) statt separater Pfeil-Buttons
- ✅ Game starts slower — Level 1 `scrollSpeedBase` reduced 2.5 → 1.5
- ✅ Created this CLAUDE.md

**What Changed:**

1. **`js/config.js`**
   - `gameSettings.worldScrollSpeed`: 2.5 → 1.5
   - `LEVELS[0].scrollSpeedBase`: 2.5 → 1.5

2. **`game.html`**
   - Replaced `#dpad` (two arrow `<span>`s) with `#joystick` + `#joystick-knob`

3. **`css/style.css`**
   - Removed: `.dpad-arrow` styles
   - Added: `#joystick` (90px round, semi-transparent), `#joystick-knob` (40px inner knob, slides visually)
   - `pointer-events: auto` on joystick and jump-btn (container stays `pointer-events: none`)

4. **`js/game.js`** (touch controls section)
   - Removed: old swipe D-pad and button-tap logic
   - Added: Joystick touch handling — tracks `joystickTouchId`, computes dx from center
   - Knob moves visually (clamped ±25px), 10px deadzone before movement activates
   - `releaseJoystick()` snaps knob back to center, releases keys

**Testing:**

- On mobile: hold joystick + slide left/right → player moves; release → stops
- Knob visually follows finger position
- Jump button tappable independently (can slide + jump simultaneously)
- Desktop: A/D + Space still work perfectly

### 2024-03 — Mobile Auto-Sizing + Bigger Controls

**Fixes:**

- ✅ Joystick vergrößert: 90px → 130px, Knob 40px → 55px, max slide 25px → 38px
- ✅ Jump-Button vergrößert: 68px → 110px
- ✅ Player-Sprites skalieren dynamisch mit `gameSettings.playerWidth/Height` auf Mobile
- ✅ `scalePlayerVisuals()` in `player.js` — setzt Player-Element, Body und Board proportional

**What Changed:**

1. **`css/style.css`** — `#joystick` 130px, `#joystick-knob` 55px, `#jump-btn` 110px
2. **`js/player.js`** — neue `scalePlayerVisuals()` Funktion, aufgerufen in `resetPlayer()`
3. **`js/game.js`** — `maxOffset` 25 → 38 für größeren Joystick-Spielraum

### 2024-03 — Leaderboard auf Mobile nicht bedienbar

**Problem:** `touchstart` auf `#game-area` hat bei Game Over sofort `restartGame()` aufgerufen — auch wenn man auf Leaderboard-Elemente getippt hat.
**Fix:** `gameAreaEl` touchstart prüft jetzt ob der Touch auf `.leaderboard-entry`, `.leaderboard-submit`, `.leaderboard-open`, `.leaderboard` oder `#game-over-message` liegt → wenn ja, kein Restart.

### 2024-03 — Fade+Flash Level-Transition

**Vorher:** Level wechselte sofort bei Score-Threshold (nur Text-Overlay)
**Nachher:** Weißer Screen-Flash → Background wechselt → Flash blendet aus + Level-Name Overlay

**Hinweis:** Portal-basierter Ansatz wurde versucht (Portal-Objekt in Welt spawnen, Spieler fährt durch) — hat nicht zuverlässig funktioniert (Spawn-Timing, Kollisionsbugs). Wurde komplett entfernt zugunsten des direkten Flash-Ansatzes.

**Neue Elemente:**

- `#screen-flash` div in `game.html` (weißes Fullscreen-Overlay, z-index 90)
- `#screen-flash` + `#screen-flash.flash` CSS (opacity 0 → 0.85, transition 0.15s)

**Geänderte Dateien:**

1. **`js/game.js`** — `triggerLevelTransition(levelIndex)`: Flash ein (200ms) → `transitionToLevel()` → Flash aus (250ms); `isTransitioning` Flag verhindert Doppel-Trigger
2. **`css/style.css`** — `#screen-flash` Styling

### 2024-03 — Rail-Ende Bug Fix

**Problem:** Spieler blieb am Ende von Rails hängen, wurde mit dem Rail nach links gezogen und generierte endlos Punkte.
**Ursache:** Player-X wurde auf `Math.max(playerState.x, rail.x)` geclampt (player.js), sodass die Rail-Exit-Checks in game.js nie triggerten.
**Fix:** Neue Bedingung in `resolvePlayerCollisionsAndUpdatePosition()`: `isPlayerDraggedToEdge = playerState.x <= 0` → beendet Grind wenn Spieler an den linken Bildschirmrand geschoben wird.

### 2024-03 — PWA: Als eigene App auf dem Home-Screen

**Ziel:** Spiel ohne Safari-Browserleiste im Fullscreen öffnen (wie eine native App)
**Neue Dateien:**

- `manifest.json` — Web App Manifest (`display: fullscreen`, `orientation: landscape`)
- `assets/images/icon-192.png`, `icon-512.png` — App-Icons
  **Geändert:**
- `game.html` — PWA Meta-Tags hinzugefügt (`apple-mobile-web-app-capable`, manifest link, theme-color, apple-touch-icon)
  **Nutzung:** Auf iPhone Safari → Teilen-Button → "Zum Home-Bildschirm" → öffnet als Fullscreen-App

### 2026-06-18 — Spiel ist jetzt die Landing Page (wiegero.com)

**Ziel:** Beim Öffnen von `wiegero.com` (= Root `/`, via `CNAME`) soll direkt das Skate-Spiel erscheinen statt des Shared Board.

**Was geändert wurde:**

1. **`index.html`** — Inhalt ersetzt durch das Spiel (vorher: Shared Board). Identisch zum bisherigen `game.html`, plus dezente Links in `#game-instructions` zu `board.html` (Shared Board) und `gym-tracker/` (Training).
2. **`board.html`** (neu) — der bisherige Shared-Board-Inhalt zog hierher um. Nav-Link "Spiel" zeigt jetzt auf `/` statt `game.html`.
3. **`game.html`** — wurde zum Redirect (`meta http-equiv="refresh"` + `location.replace("/")`) auf `/`, damit alte Bookmarks/Links weiter funktionieren.
4. **`manifest.json`** — `start_url`: `/game.html` → `/` (sonst startet die PWA auf dem Redirect).
5. **`css/style.css`** — neue `.page-link`-Regel (dezenter, gepunkteter Unterstrich) für die Links in der Info-Zeile.

**Hinweis:** Alle Asset-Pfade blieben auf derselben Verzeichnisebene → keine Pfadanpassungen nötig. Smoke-Test (lokaler `http.server`): `/`, `/index.html`, `/board.html`, `/game.html`, `/manifest.json` liefern alle `200`; Startseiten-Titel = "Welcome to the Jungle"; alle Spiel-Assets erreichbar.

### 2026-11-14 — Jungle Ride 3D relaunch, phase 0 (foundation)

- `skate-3d/game.js` (480 lines) split into `app/`, `render/`, `ui/`, `input/`; `style.css` split into `style/` with 101 overridden declarations removed.
- All visible texts moved to `skate-3d/i18n/`; ae/oe/ue replaced by umlauts (coach line, mode info, combo label, death reason).
- New tools in `skate-3d/tools/`: capture, pixel compare, style fingerprint, balancing lab, perf budget; pinned `playwright-core` 1.64.1 and `puppeteer-core` 25.16.0.
- Testing: 89/89 node tests, side-browser and homepage-browser suites pass; 54 screenshots and the fingerprint over 8 viewports × 6 states differ only where umlauts changed.

### 2026-11-21 — Jungle Ride 3D relaunch, phase 1 (render pipeline, jungle look; waiting for gate A)

- **Broken:** the grind capture showed a different score ("+587 / 2/3 PRO" instead of "+467 / 1/3 PRO"). Cause: the run seed came from `Math.random`, which three.js also consumes for UUIDs; the rules were unchanged. Fix: `?seed=`, capture default 3892833116, `tools/sim-golden.test.mjs` pins the 76c9a0c simulation state.
- **Values:** view width at most 44 units and never wider than the old start zoom (`max(28, aspect·14)·1.2`); 1440×900: 45 → 30 units (rider 95 → 152 CSS px), 844×390 at ratio 1: 52.75 → 26.4 units. Sky 5 → 9 bands. Far plane 642×270 mirrored → 273×270 softened, three tones, cross-faded seam. Sun radius 1.7 → 1.3, now 42 % from the top. ACES off (palette fidelity). Shadow map removed, blob shadow instead.
- **Code:** WIP of 2026-11-14 committed; dead jungle code removed (`jungle-scene.mjs` now only pixel materials and `Batch` for city/egypt); `renderer.info` reset once per frame so `inspect().renderCalls` is the frame total; halos as one InstancedMesh; context loss pauses, restore recompiles.
- **Testing:** 116 node tests, side-browser (incl. context loss via `WEBGL_lose_context`) and homepage-browser pass. Perf jungle 64/66 draw calls, 7.6k triangles max, CPU p95 ≤ 1.3 ms at ×4: within budget; city (147 calls) and egypt (116) are legacy worlds for phase 5. Rails: one thickness in 120 frames. Gate A images in `docs/superpowers/research/2026-11-14-skate-3d-relaunch/gate-a/`.
- **Open:** sub-pixel remainder shift of the scroll moved to phase 2 (needs the rider in its own target); rider under the score panel when jumping at 844×390.

### 2026-11-21 — Jungle Ride 3D relaunch, phase 2 (rider v2; waiting for gate B)

- **Broken:** the old pixel rider did not look like the player on the 2D sprites and was barely readable on dark petrol at 844×390; the world could only scroll in whole game pixels (sub-pixel remainder deferred from phase 1). Additive trick layers corrupted the clips in place (giant rider during rodeo flips) because the glTF exporter shares constant track accessors; `rider/rig.mjs` keeps only moving tracks as own copies.
- **Model:** `blender/create_rider_v2.py` (+ `rider_v2_spec/mesh/texture/pose.py`) → `assets/rider-v2.glb`: 2096 triangles, 18 bones, 128×128 atlas in the sprite palette, head projected from `player_body_idle.png`, 12 clips + 4 additive layers. Rebuild: `/opt/homebrew/bin/blender --background --factory-startup --python skate-3d/blender/create_rider_v2.py`. The old `pixel-rider.glb` and its script stay.
- **Code:** `rider/clip-state.mjs` (pure state machine), `rider/clips.mjs` (mixer, 12 steps/s), `rider/trick-layer.mjs`, `rider/rig.mjs`; `render/rider-sprite.mjs` (96×96 target, 3 draw calls), `render/composite-shader.mjs` + `post-pass.mjs` (backdrop/play/overlay targets, play layer shifted by the scroll remainder, rider sprite with outline, blob shadow rect). The canvas now has device resolution. `inspectGame({ measure: true })` reads the sprite box back.
- **Values:** figure 48 px without outline (box with board 45×59 game px); deck default `#f88b22`; switch stance mirrors instead of rotating; trick offsets scale 1 instead of 1.65.
- **Testing:** 138 node tests (+avatar, clip-state, remainder, shadow rect), side-browser (bones 13 → 18, colour probe over half the canvas) and homepage-browser pass. Jungle perf 23/24 draw calls (was 64/66), CPU p95 ≤ 1.0 ms at ×4. Remainder: `tools/capture/scroll-steps.mjs` — play layer within 0.9 device px of the exact scroll in 120 frames, rider never jumps. Likeness: `tools/art/likeness-sheet.mjs --out <png>`; three rounds, gate B evidence in `docs/superpowers/research/2026-11-14-skate-3d-relaunch/gate-b/`.
- **Open:** head too large / legs too short vs the sprite (≈1:3.2 vs 1:4.4), crouch reads as a block, arms unshaded — candidates for a fourth round if the user does not recognise himself. Rider still flies under the score panel at 844×390 (phase 4). → Gate B not approved on 2026-11-22, see round 4 below.

### 2026-11-22 — Jungle Ride 3D relaunch, phase 2 round 4 (rider v2 side-on; waiting for gate B)

- **Broken:** gate B was not approved: in play the rider stood frontal like a block, the head was too large (crown to chin 1:3.0 against 1:3.56 on `player_body_idle.png`), the face looked black at 844×390 (it sat behind the translucent score panel and sampled single beard texels), the crouch hid the knees and rodeo flips showed a tangle with the back of the head.
- **Values:** figure 48 → 57 game px (box with board 67–68); hips 58° → 28° towards the camera (head stays at 50°); trick pivot `PIVOT` 1.6 → 1.85; heights via `lift()` in `rider_v2_spec.py` (legs ×1.2, torso ×1.3, head unchanged, arms ×1.05); short views (< 14 units high, 844×390) rest the camera up to 1.4 units higher.
- **Code:** Blender: `lift()`, deeper torso, new squat/flight/tuck poses, per-face tone ramps (four sprite tones by light) for skin, shirt, pants and shoes. `rider/rig.mjs`: atlas with nearest-mipmap sampling (face averages like the scaled sprite at game size, close-up unchanged), model cache key `rider-v2-4`. `rider/trick-layer.mjs`: the figure is mirrored through the screen plane when the face points away (spins, rodeo). `render/scene.mjs`: short-view ground drop.
- **Testing:** 138 node tests (incl. `sim-golden`), side-browser and homepage-browser pass. Rider 3 draw calls; jungle perf 23/24 calls, CPU p95 ≤ 1.3 ms at ×4. Evidence in `docs/superpowers/research/2026-11-14-skate-3d-relaunch/gate-b/runde-4/` (likeness sheet, head sheet, scenes, old | round 3 | round 4 comparisons).
- **Open:** squat flatter than the jumping sprite; rodeo shows the deck's underside; rider still flies under the score panel at 844×390 (phase 4).

### 2026-11-22 — Jungle Ride 3D relaunch, phase 3 part 1 (rules ride-v5; camera, restart, juice still open)

- **Broken:** ride-v4 (free left/right offset, random trick per jump, catch key, "roll calmly" to bank) made timing unreadable and aborted PRO tricks on upper rails (29 % in the lab); `simulation.mjs` mixed everything in one dense file.
- **Values:** see the key values under Jungle Ride 3D above; generator target lengths in seconds of the stage's top tempo: precision 0.55 ± 0.08, normal 0.8 + 0.3, rest 1.2 + 0.3; score = metres + banked points (was metres × 2); stage goal 500 × stage number.
- **Code:** `sim/` replaces `simulation.mjs`; `input/actions.mjs` + `held-actions.mjs` replace `input/movement.mjs`; `ui/run-callouts.mjs`, `ui/trick-label.mjs`, `i18n/tricks.de.mjs`; `rider/trick-state-pose.mjs` (pose from the air state), `rider/clip-state.mjs` (push/brake, grind type, bail/sketchy); lab rewritten (`tools/lab/`: windows, survival, trick bots hold/release/push); golden test = fixed seed + input log (`tools/fixtures/ride-v5-golden.json`).
- **Testing:** 166 node tests (+1 todo), side-browser and homepage-browser pass; lab: all section-11 targets met except preview at Fire (0.50 s vs 0.8 s, camera) and airtime share (phase 5). Jungle perf 23/29 draw calls, CPU p95 ≤ 1.8 ms at ×4.
- **Open:** camera (look-ahead/zoom for the preview target), crash/restart, juice, start-screen help (second agent); new HUD (phase 4).

### 2026-11-22 — Jungle Ride 3D relaunch, phase 3 part 2 (camera, crash/restart, juice, quick help; waiting for gate C)

- **Broken:** at Fire the next edge was only 0.50 s in view (target 0.8 s); the crash was a chain of seven blasts and the card only came after it; landings had no feedback except a text line; the rail end was only a hint line; the combo showed "+0" during a trick; the start screen still explained ride-v4 and showed no help at 844×390.
- **Values:** rider anchor 30 % → 30 %…22 % by tempo (9.5 → 18 m/s); landscape view width = narrowest integer step in 34–46 units (1440×900: 30 → 45 at DPR1, 36 at DPR2; 844×390@3: 31.6 → 39.5); portrait and 844×390@1 keep the phase-1 rule (24.4 / 26.4) until phase 4; vertical follow rate 18/s, snap 1/32. Crash 0.9 s (3 bursts), card from 0.15 s, restart from 0.4 s. Hit-stop 2–4 frames (1 with reduced motion), dust 12/18, speed lines 42/s from Fire, trail 50/s from Flow, rail end blinks 7.5 Hz in the last 0.6 s.
- **Code:** `side-camera.mjs` (`ANCHOR`, `riderAnchor`, `followHeight`), `render/pixel-grid.mjs` (`VIEW_RANGE`), `render/scene.mjs`; `crash-sequence.mjs`, `app/states.mjs` (`settleRun`, `updateCrash`, `canRestart`), `input/keyboard.mjs` (restart keys); new `app/hit-stop.mjs`, `app/juice.mjs`, `render/ride-particles.mjs`, `render/rail-end-marker.mjs`, `ui/float-points.mjs`, `ui/live-points.mjs`; `render/particle-pool.mjs` takes tint/length/gravity/drag; quick help in `ui/help.mjs` (`renderQuickHelp`, texts `intro.quickKeys` / `intro.quickTouch`). Tools: `tools/lab/camera-variants.mjs`, `tools/capture/gate-c.mjs` + `trick-bot.mjs`. Simulation unchanged.
- **Testing:** 176 node tests (todo resolved, `sim-golden` green), side-browser (camera range, crash → next run 0.43 s from the crash / 0.90 s from leaving the edge, tap restart, rail-end marker, live points, quick help) and homepage-browser pass. Lab (`docs/…/gate-c/labor-phase-3.md`): preview at Fire 0.50 → 0.87 s (desk) / 0.56 → 1.02 s (844×390), all other values unchanged; airtime share 54.8 % still open (phase 5). Perf jungle 24/27 draw calls, CPU p95 ≤ 1.0 ms at ×4. Gate C guide: `docs/superpowers/research/2026-11-14-skate-3d-relaunch/gate-c/anleitung.md`.
- **Open:** spin shows the head in profile (back of the head) at the 225° step for ~4 frames (180° is fine); rider under the score panel at 844×390, duplicated callouts, card button below the fold at 844×390 (phase 4).

### 2026-11-22 — Jungle Ride 3D relaunch, rework after gate C (waiting for gate C, second showing)

- **Broken:** gate C not approved: "boring, too slow, you only press Space, you don't have to move". Push/brake (±15 %) barely mattered, every gap was built to be cleared without input (spec 11 demanded 300 ms windows _without_ input), tempo 9.5 → 16 m/s, tricks gave nothing.
- **Values (before → after):** start 9.5 → 13 m/s, run-in 6 → 2 s (from 10), +1.1 → +1.5 per stage, max base 16 → 19; flow ×1.12/×1.25 → ×1.05/×1.10, flow decay 2.5/s above 34 → 5/s everywhere, grind flow 5 → 9/s; push/brake 0.85–1.15 at 0.9/s (air ±0.05) → 0.5–1.45 at 3.5/s (air: the key held at take-off for 0.25 s); new trick boost 8/5/2 % (max 8 %); push × bail floor 0.5, push shakes a bail off 3× faster; warm-up 100 → 170 m; normal targets 0.6 s minimum → shrink 10 %/stage down to 0.5 s; camera anchor 30→22 % over 9.5→18 m/s → 30→15 % over 13→20.9 m/s.
- **Code:** new `sim/tempo.mjs` (tempo per tick, boost), `sim/obstacles.mjs` (push gap, stone gap, brake span); `sim/generator.mjs` with a motif queue (cue on the take-off), stone runs, per-stage tightening and harder cycles from stage 3; `render/worlds/jungle-surfaces.mjs` arrows and blue stone marks (`world-scene.mjs` simple bars for city/egypt); `ui/hud.mjs` coach PUSH-LÜCKE / BREMSSTEINE; help, quick help, endless text; `rider/trick-layer.mjs` lean over the new range. Lab: `tools/lab/press-window.mjs` (exact per-tick press window), `course-windows.mjs`, `plan.mjs` (`TakeoffPlanner`), bots rider/notrick/jumper, 13 targets.
- **Testing:** 197 node tests (new `sim-tempo`, `sim-obstacles`: push gap only with push, brake run only with brake, analytic window = simulation, 60 seeds × 6 stages ≥ 300 ms with the right input, 40–60 % demand; golden re-recorded), side-browser (edge-only jumper now fails after the warm-up) and homepage-browser pass. Lab (`docs/…/gate-c/labor-gate-c-2.md`): jump-only 16.8 s, σ 80/120/160 = 212/35/16 s, first stage 45 %, demand 44.6 %, min window 317 ms, no-trick tempo 82 %, preview 0.89 s (push arrows 0.93 s), aborts 0. Perf ≤ 27 draw calls, CPU p95 ≤ 1.3 ms at ×4. Browser self-play seed 3892833116: only Space dies at 16.8 s, simple push/brake inputs survive 60 s.
- **Open:** σ 80 above the 60–150 s goal (user decision); push-gap target edge only 0.22 s in view at Fire (fixed zoom); airtime 61.8 % and grind 4.5 s documented for phase 5; old local records come from the slower rules.

### 2026-11-22 — Jungle Ride 3D relaunch, free movement after gate C, second showing (waiting for gate C, third showing)

- **Broken:** gate C (second showing) not approved: "Der Spieler ist nicht frei beweglich … wenn ich A drücke, dann habe ich eigentlich gar keine Bewegung. Und D." The camera travelled with the ground speed including push, so the rider stood fixed at his anchor; A/D only showed in the background.
- **Values (before → after):** push rate 3.5 → 5/s; air: key held at take-off acts 0.25 s → air control ±0.15 around the take-off factor at 1/s while A/D is held (only after a jump); `pushAndBail` floor 0.5 → min(push, 0.5); new `FRAME` (anchor 30 → 15 % as before, walls 10 %/65 % of 34 units, soft 30 %, edge rate 6/s, camera spring 0.8 → 2.4/s); push gap +airReach, stone gap and brake span −airReach.
- **Code:** new `sim/frame.mjs` (`riderAnchor`, `frameWalls`, `travelTempo`, `cruiseTempo`, `nextOffset`); `run.offset` and `run.launchPush` in the Run and the replay digest; `sim/physics.mjs` `airPush`; `sim/obstacles.mjs` `airReach`; `side-camera.mjs` re-exports the anchor and adds `displayOffset` (portrait clamp 8–70 %); `render/scene.mjs` damps only the anchor part, adds the offset (`view.drift`) to the look target and the remainder shift; camera-glued jungle layers scroll with distance − camera. Lab: `tools/lab/measure-movement.mjs`, air spec in `press-window`/`course-windows`/`plan`, bots hold the take-off key in the air. Browser: `track()` checks D → right, A → left within 0.2 s, touch ← left; course bot re-syncs held keys after a pause. `tools/capture/move-frames.mjs`.
- **Testing:** 217 node tests (new `sim-frame`; air-control tests replace the 0.25 s tests; golden re-recorded), side-browser and homepage-browser pass (touch quick help shortened so it fits at 320 px). Lab (`docs/…/gate-c/labor-gate-c-3.md`): jump-only 16.8 s, σ 80/120/160 = 267/33/16 s, first stage 42.5 %, demand 44.6 %, min window 300 ms, no-trick 81 %, preview 0.89/0.93 s, aborts 0, reaction 67 ms, 1 s D = 11 % of the frame. Perf ≤ 27 draw calls, CPU p95 ≤ 1.1 ms at ×4. Scroll remainder ≤ 0.92 device px. Self-play seed 3892833116: only Space and Space + D only in the air both die at the first push gap (16.8 / 15.5 s), course bot 60 s / 791 m.
- **Open:** σ 80 267 s (goal 60–150, user decision); push-gap target edge 0.13/0.22 s in view at Fire; at Fire A moves the rider only 4.7 % (10 % wall); airtime 61.3 % and grind 4.6 s for phase 5.

### 2026-11-22 — Jungle Ride 3D relaunch, angel mode (phase 3b; waiting for gate E)

- **Why:** user idea after gate C: after the crash the same figure becomes an angel, beats its arms like wings, the game turns vertical and becomes a shooter with permanent fire. Decisions: endless until a hit, skate + angel points summed, once per run, skippable so the fast restart stays.
- **Values:** transition 2.2 s (hint 0.15 s, skip from 0.4 s, rise from 0.7 s, dissolve 1.7–2.2 s); after a hit 0.8 s to the card. Points first 40/120/150/80 with chain ×5 every 4th kill → lowered to 10/30/40/20, ×4 every 5th, because a minute of flight gave ~56 000 points (now ~11 000).
- **Code:** see the angel-mode bullet above; `render/scene.mjs` `view.rise` lifts the skate camera during the rise and `precompileShaders` also links the composite against the freeze target; skate panels (`hud`, `run-strip`, `level-progress`, `coach`, `level-banner`) are hidden over the angel sky; `meta/records.mjs` `readTotalRecords`/`writeTotalRecord`.
- **Testing:** 239 node tests (`angel-sim`, `angel-spawner`, `angel-flow`; `sim-golden` unchanged), side-browser (`?angel=off`), homepage-browser and the new angel-browser pass (skip → next run 0.43 s after the crash). Lab (30 seeds): still 16.5–17.7 s, coarse bot 68/68/93 s, fine bot 81/80/259 s (desk/land/phone). Perf in the shooter ≤ 30 draw calls, CPU p95 ≤ 0.9 ms at ×4, 0 shader links. Gate E guide and images: `docs/superpowers/research/2026-11-14-skate-3d-relaunch/gate-e/anleitung.md`.
- **Open:** no own angel sounds yet; figure fine-tuning (`FACE_TURN`, wing size); angel HUD close to the logo in portrait; portrait field is easier (taller); phase 4 HUD must include the angel HUD.

### 2026-11-22 — Jungle Ride 3D relaunch, phase 4 part 1 (HUD, touch, result card)

- **Broken:** at 844×390 the rider flew under the score panel; callouts doubled (top right and at the rider); the card cut off its button at 844×390; texts at 7–11 px; the angel HUD sat under the logo in portrait; `index.html` had 423 lines.
- **Values:** text ≥ 12 px (tokens `--text-xs` 12 … `--text-xxl` 44); display band `--hud-band` = edge + 56 px, camera keeps band + 48 px (fields < 480 px wide: + 96 px) free above the head; handheld field 55 % of the height; touch: arrows 72 (handheld 76×96, < 360 px 64×96), GRAB/FLIP 64, SPRUNG 96, gap 12, ≥ 28 px from the edges, edge guard 24 px; key cue 1.3 s before the take-off edge.
- **Code:** see the `ui/`, `input/` and `style/` bullets above; `render/scene.mjs` (`playField()` size, `view.topReserve`); `app/states.mjs`/`loop.mjs` (rider tags, floats, `body[data-state]`); `i18n/hud.de.mjs`, `i18n/card.de.mjs`; `tools/ui/` audit (`checks.mjs` pure, `pixels.mjs` PNG/contrast, `probe.mjs`, `keyboard-checks.mjs`), `tools/capture/phase4.mjs` + `phase4-bot.mjs`.
- **Testing:** 255 node tests (new `cue`, `layout`, `key-bindings`, `ui-checks`; `sim-golden` unchanged), side-browser (stage line instead of countdown, rail-end key cue, touch size/gap check), angel-browser, homepage-browser pass. Audit over 10 states × 4 sizes: smallest text 12 px, lowest contrast 4.80, touch ≥ 64 px / 12 px, nothing offscreen or over/ahead of the rider, dialogs keyboard-operable. Perf ride ≤ 30 draw calls, CPU p95 1.1 ms at ×4; shooter ≤ 29, 0.8 ms. Evidence `docs/superpowers/research/2026-11-14-skate-3d-relaunch/phase-4/` (`vorher/`, `nachher/`, `paare/`).
- **Open (part 2):** tutorial "Erste Line", help on one page, pause 3-2-1, settings (sound, motion, vibration, assist, key binding UI on `input/bindings.mjs`); share button disabled until phase 7; missions are the board challenges until phase 7; the card scrolls at 320×568 (NOCHMAL stays visible).

### 2026-11-22 — Jungle Ride 3D relaunch, phase 4 part 2 (Erste Line, pause 3-2-1, settings, help; phase 4 done)

- **Broken:** no guided first run; the help scrolled and listed fixed keys; resume jumped straight back into the run; the only setting was a sound button in the top bar (tight at 320 px); reduced motion was baked in at scene build; English labels mixed with German (SCORE, GHOST, NICE RIDE., LOCAL LEGENDS, CRUISE/FIRE, world and board names).
- **Values:** tutorial seed 2026, six lessons (jump, push, brake, grind, flip with ≥ 1 clean trick landing, all together), ≈ 58 s with 0.2 s reaction; jump cue lead 0.08 s into / 0.05 s ahead (works for 0.15–0.25 s reaction); fall → lesson again after 0.7 s (key from 0.4 s). Countdown 3 × 0.6 s real time. Assist tempo × 0.8 (`ASSIST_TEMPO`). Settings defaults: sound off, effects 80 %, music 60 % (locked until phase 6), vibration on, motion = system, assist off.
- **Code:** `sim/run.mjs` options `{ script, tempoScale }`, `sim/generator.mjs` `addScriptedSection` (entities carry `step`), `sim/tempo.mjs`/`physics.mjs` scale by `tempoScale` (bit-identical at 1, `sim-golden` unchanged); `input/bindings.mjs` `assignKey` (swap, refuse reserved / last key); new `meta/tutorial.mjs`, `meta/settings.mjs`, `app/pause-flow.mjs`, `app/tutorial-flow.mjs`, `app/haptics.mjs`, `render/motion.mjs`, `ui/dialogs.mjs`, `ui/settings.mjs`, `ui/key-settings.mjs`, `ui/tutorial.mjs`, `ui/key-names.mjs`, `ui/views/settings-view.mjs`, `ui/views/tutorial-view.mjs`, `style/settings.css`, `style/tutorial.css`, `i18n/settings.de.mjs`, `i18n/tutorial.de.mjs`; `skate-audio.mjs` master gain; `pixel-effects.mjs` `setReducedMotion`. Help and boards are separate dialogs. Top bar: EINSTELLUNGEN on the start screen, PAUSE (+ ÜBERSPRINGEN) in a run. English labels → German; skate terms (PERFECT/CLEAN/SKETCHY/BAIL, SPECIAL, FLOW, COMBO, trick names, GRAB/FLIP, Line) and names (JUNGLE RIDE, SHARED BOARD) stay English. Browser tools: `newGamePage` marks the tutorial seen unless `{ tutorialDone: false }`; puppeteer suites use `tutorialSeen` from `tools/browser/side-helpers.cjs`.
- **Testing:** 275 node tests (`tutorial`, `sim-assist`, `settings`, key swap; `sim-golden` unchanged), side-browser, angel-browser (both wait for the 3-2-1), homepage-browser and the new ui-browser pass. Audit over 17 states × 4 sizes: smallest text 12 px, lowest contrast 4.80 (844×390, else ≥ 6.19), touch ≥ 64 px / 12 px, no dialog or card scroll at 844×390 and 390×844, nothing over or ahead of the rider, every dialog keyboard-operable. Perf ride ≤ 30 draw calls, CPU p95 1.5 ms at ×4; shooter ≤ 29, 0.9 ms. Evidence `docs/superpowers/research/2026-11-14-skate-3d-relaunch/phase-4/teil-2/`.
- **Open:** music (phase 6); share and real missions (phase 7); vibration not tried on an Android device; at 320×568 help, boards and settings scroll inside the dialog; on touch the flip cue reads "FLIP FLIP HALTEN".

### 2026-11-22 — Jungle Ride 3D relaunch, phase 5 part 1 (blocks, chunks, stages; Neon/Dunes open)

- **Broken:** the provisional generator laid endless uniform cycles (airtime 61.3 %, longest grind 4.57 s); worlds changed at score thresholds with a countdown; at 844×390 the start screen covered the rider; the push lesson only worked for 0.15–0.25 s reaction; on touch the flip cue read "FLIP FLIP HALTEN".
- **Values:** stage 520 m, world = stage mod 3, remix from stage 4 (length ×1.15); half of the picks from the world's chunks; rails 1.5 + 0.7 → 2.4 + 0.8 s (tutorial keeps 1.5 + 0.7); kicker jump +35 %, mushroom throw +45 %, crumble falls 0.5 s after the first touch, slope +8 flow once; gate dissolve 0.5 s; beats on every chunk opening after the 170 m warm-up.
- **Code:** see the course bullet above; `levels.mjs` → `worlds.mjs`, `level-transition.mjs` → `gate-dissolve.mjs`; `run.worldIndex` instead of `biome`; `inspect()` has `gate`, `stage`, `splashWaiting`, `propsShown`; `TiledPool.push` takes `tilt`; tools `lab/validate-course.mjs`, `capture/phase5.mjs`; perf waits up to 5400 frames for the card; UI audit ignores fading float labels (opacity < 1).
- **Testing:** 298 node tests (new chunk, block, validator, gate-dissolve, surface-pose tests; golden re-recorded three times: new course, same rules), side-browser (gate at every boundary, block motifs), angel-browser, ui-browser, homepage-browser pass; audit "Alle Regeln erfüllt." Validator: 12,789 jumps, demand 45.1 %, min window 317 ms. Lab (`docs/…/phase-5/labor-phase-5.md`): airtime 61.3 → 45.3 %, longest grind 4.57 → 2.25 s, σ80 267 → 181 s, σ120 34.7 s, σ160 20.6 s, first stage 49.5 %, demand 42.2 %, no-trick tempo 94.0 %, preview 0.85/0.93 s. Perf jungle ≤ 30 draw calls, CPU p95 ≤ 1.3 ms at ×4.
- **Open:** Neon District and Pharaoh Dunes (part 2: draw the blocks, street/sand crash, budget); σ80 above 60–150 s; SPECIAL is rare on the new course (decision open); flip lesson still needs ≤ 0.33 s reaction.

### 2026-11-22 — Jungle Ride 3D relaunch, phase 5 part 2 (trick balance, Neon District, Pharaoh Dunes; phase 5 done)

- **Broken:** tricks barely filled the flow bar and their boost decayed before the next take-off (no-trick tempo 94 %, SPECIAL 0 per stage); trick callouts overlapped the combo ring; Neon and Dunes were pre-relaunch box scenes with placeholder blocks, no crash on street or sand; the perf run never reached them.
- **Values:** boost decay 3 → 1.2 %/s, flow PERFECT/CLEAN +28/+16 (spec 3.2/3.4/3.6, golden re-recorded); new lab target SPECIAL per stage ≥ 1 (trick bots σ 120), no-trick tempo ≤ 85 %. Neon push `#ff8a3d`, brake `#4d7cff`; Dunes push `#ff5a1f` with dark outline, brake `#3557e8`, deck underline `#7a3d52`.
- **Code:** see the worlds bullet above; `render/ground-splash.mjs` (replaces water-splash), `render/prop-forms.mjs`, `ui/float-points.mjs` (`clearOfTags`, `clearOfRider`: texts give way), `ui/rider-tags.mjs` (no room on the left → under the feet), `app/new-run.mjs`, sim option `worldShift` (sequencer picks the shifted world's chunks; default course unchanged). Removed `jungle-scene.mjs`, `render/legacy-*.mjs`, `city-runway.mjs`, `runway-lights.mjs`; `inspect()` lost `runwaySurfaces`, `environment` reports the world's landmarks.
- **Testing:** 301 node tests, side/angel/ui/homepage-browser pass (side checks SPECIAL again and the new landmarks); validator green; audit "Alle Regeln erfüllt" in all three worlds. Lab (`docs/…/phase-5/teil-2/labor-teil-2.md`): σ120 50.6 s, σ160 23.6 s, first stage 64 %, jump-only 18.2 s, no-trick tempo 81.4 %, SPECIAL 1.6/stage, airtime 46.8 %, longest grind 2.10 s, window 317 ms; σ80 300 s (missed, phase 9). Perf per world (desk/land/phone × 1/4): jungle 23/25, Neon 24/27, Dunes 19/20 draw calls (max 44 at the gate), ≤ 18.6k triangles, CPU p95 ≤ 1.3 ms at ×4, 0 shader links, heap ≤ 0.6 MB/min. Jungle captures identical except particles.
- **Open:** σ80; large dithered halos; no heat shimmer; angel section keeps jungle clouds/canopy; crumble and spring only occur in jungle chunks (forms shown via block-gallery).

### 2026-11-23 — Jungle Ride 3D relaunch, angel mode round 2 (waiting for the user)

- **Broken (user feedback after phase 5):** the angel had too few enemies, white feather wings instead of flying with the arms, an odd-looking neck; wanted: pyramids with lasers, sphinx, a robot that becomes a jet, a banana monkey, a rocket, city vehicles, subway, scooters, food; later added: power-ups for the fire rate, and "not easy".
- **Neck:** `lift()` (gate B round 4) stretched up to the head pivot, so collar to chin grew ~2 px and the collar tapered thin. `LIFT` now ends at the collar, wider collar, stronger neck; head and 57 px unchanged; model key `rider-v2-5`.
- **Values (before → after):** enemy kinds 4 → 17; points knot/block/idol/ghost 10/30/40/20 → 8/20/40/15 (others 25–90, big 250–400); chain every 5th up to ×4 → every 8th up to ×3 (a good minute ~11 000 → 2 000–4 500); fire rises with time → only via power-ups (0.15 → 0.075 s, 2 → 8 feathers); waves max(0.38, 1.25 − 0.012·t) → max(0.32, 1.05 − 0.011·t), portrait denser.
- **Code:** see the angel bullet above; `render/scene.mjs` `precompileShaders` also shows hidden objects of the extra scenes while compiling; `app/inspect-angel.mjs` reports `warn`/`danger`, beams, pickups, power; the result names the fatal shot kind (`shotKind`); `tools/lab/angel-bots.mjs` reads warnings, beams and pickups; `side-browser` checks the next gate instead of only the first.
- **Testing:** 328 node tests (`angel-foes`, `angel-foes-neon`, `angel-power`, new `angel-spawner`; `sim-golden` unchanged), side/angel/ui/homepage-browser pass, audit "Alle Regeln erfüllt." Lab (30 seeds): still 7–11 s, coarse 23–50 s, fine 48–60 s with power-ups (5–15 s more than without). Perf per world ≤ 29 draw calls, CPU p95 ≤ 1.0 ms at ×4, 0 shader links. Evidence and questions: `docs/superpowers/research/2026-11-14-skate-3d-relaunch/gate-e/runde-2/anleitung.md`.
- **Open:** the angel sky keeps jungle clouds/crowns/vines in every world; no own angel sounds; Neon coarse at 844×390 23 s, still ≈ 10 s in jungle/neon.

### 2026-11-27 — Jungle Ride 3D relaunch, fix: dark "balls" at the bottom moved with the camera

- **Broken (user, verbatim):** „die schwarzen kugel unten stören weil sie sich mitbewegen“. The balls were the bottom overlay edge of Pharaoh Dunes (`render/worlds/dunes-edges.mjs`: near-black half discs 3–6 units wide). Frame strips (`tools/capture/edge-frames.mjs`, all three worlds, 1440×900 and 844×390, nothing/D/A held, plus the angel transition) showed: horizontally every edge already ran at 1.25× the camera travel and ignored A/D (measured in the browser within 0.05 units), but vertically the bottom edges were glued to the screen border. When the camera rose for a jump (844×390: 2.4 → 6.2) or with the angel (up to 0.85 × 9 units), decks and ground sank while the balls stood still and covered the decks. Jungle grass and the Neon railing had the same fault but are flat.
- **Values (before → after):** bottom edge screen drop 0 → 1.25 × (camera y − rest y), climb below rest at most 1.5 units; top edge unchanged (a frame, so hanging fronds never cover the rider at the top of a jump); Dunes bottom edge half discs (height up to 3) → low ridge ≤ 0.8 units with grass tufts, `bottomLift` 0.5 → 0.6; horizontal parallax unchanged at 1.25.
- **Code:** new `render/worlds/edge-parallax.mjs` (`edgePlacement`, no three.js) used by `edge-foreground.mjs` and `jungle-foreground.mjs`; `render/scene.mjs` keeps `view.restY` (camera height for a ride at y = 0, intro-aware) and passes it in `cameraState()`; new capture tool `tools/capture/edge-frames.mjs`.
- **Testing:** 335 node tests (new `edge-parallax.test.mjs`: rest at the border, 1.25× on travel, A/D does not drag, rising camera sinks the edge 1.25×, angel rise takes it out of the picture, climb limited, no rest height = old behaviour), side/angel/ui/homepage-browser pass. Perf per world desk/land/phone × 1/4: max 39–45 draw calls, ≤ 20.2k triangles, CPU p95 ≤ 1.2 ms at ×4, 0 shader links. Evidence `docs/superpowers/research/2026-11-14-skate-3d-relaunch/fix-vordergrund/` (`streifen-<world>.png` before | after at 844×390, `streifen-engel-dunes.png`).

### 2026-11-28 — Jungle Ride 3D relaunch, phase 6 (sound; waiting for the user to listen)

- **Broken:** the game only had a few old effects (`skate-audio.mjs`), sound was off by default, no music, the music slider was locked, the angel shooter was silent, and vibration fired only on a few events.
- **Values:** buses effects 0.9, music 0.55 → 0.45 (music ≈ 3 dB under the effects at the defaults 80 %/60 %); pieces jungle 160 bpm D Dorian (8 bars), Neon 100 bpm A aeolian, Dunes 110 bpm E Phrygian, angel 144 bpm G Lydian (4 bars each); cruise drums + bass, Flow + pad, Fire + lead, SPECIAL lead +1 octave; start screen 3 voices behind 650 Hz, run 16 kHz, bail closes to 600 Hz in 0.03 s and reopens in 0.45 s; angel 3 voices, lead from 12 s; own fire level 0.12, at most every 0.1 s; look-ahead 0.12 s, timer 25 ms. iOS audio session "ambient" (mute switch respected), `interrupted` resumes on the next gesture.
- **Code:** see the sound bullet above; removed `audio.hit`/silence/enable calls from `angel-events`, `gate-flow`, `loop`, `pause-flow`, `states`, `run-callouts`; `meta/settings.mjs` `SOUND_CHOICE`; `ui/settings.mjs` music slider live; listening page `tools/audio/lab.html` (+ `lab.mjs`, `lab-texts.mjs`); `tools/perf/page-probes.mjs` reports started sources.
- **Testing:** 353 node tests (new `audio-sequencer`: 5 min on the grid, changes on the bar, voices per stage; `audio-songs`, `audio-sfx`, two settings tests; `sim-golden` unchanged), new audio-browser under the real autoplay rule plus side/angel/ui/homepage-browser pass; audit "Alle Regeln erfüllt." Perf with sound (desk/land/phone × 1/4): jungle 23/29, Neon 24/27, Dunes 19/23 draw calls, CPU p95 ≤ 1.6 ms at ×4, shooter ≤ 1.2 ms, 0 shader links; music ≤ 2 ms CPU per second of music at ×4. Evidence and questions: `docs/superpowers/research/2026-11-14-skate-3d-relaunch/phase-6/anleitung.md` (`pegel.md`, `musik-cpu.md`, `perf-*.md`).
- **Open:** the user's verdict (balance, permanent fire, pieces, filter, mute switch); no test on a real iPhone/Android; no WAV files (`ffmpeg` missing); pieces repeat after 4/8 bars.

### 2026-11-28 — Jungle Ride 3D relaunch, phase 6 round 2 (more music, more power-ups, quieter fire; waiting for the user)

- **Broken (user after listening, verbatim):** „ja mehr auswhal und die powerups sollten früher kommen und sollte deutlich merh geben auch schilde etc und der fuer sound ist zu laut“. Measured causes: every piece repeated after 4 bars (jungle 8) and each world had one piece; power-ups dropped by chance per kill, so the first one came after 4.7–11.9 s in the median, in the slowest tenth of flights after 15–24 s and in 4–66 of 200 flights never (Neon worst), with three kinds and one shield; the angel's own fire ticked on almost every volley (at most every 0.1 s) at −34 dB, A-weighted as loud as a hit.
- **Values (before → after):** pieces 4 → 11 (three per world, two for the angel), form 4/8 → 16 bars in two parts with a fill every fourth bar; piece changes per world → on every new run, stage gate and angel flight. Power-up kinds 3 → 9, shield 1 → stacks to 3; first power-up median 4.7–11.9 → 2.4–3.0 s, latest never → 4.0 s, second by 10.5 s; in the first 10 s 0.3–1.2 → 2.0–2.1; mean spacing 4–18 s → 5.1–6.0 s (jungle and Dunes were at 4–7 s before, Neon at 11–18 s). To keep it hard: waves max(0.32, 1.05 − 0.011·t) → max(0.3, 0.75 − 0.005·t) s, enemy pace up to +80 %, big enemies 16/22 → 12/18 s, hit points of most enemies up by a third to a half (14 of 17 kinds); rules `angel-v2` → `angel-v3`. Fire stream per rate level 0–3: −34.0/−34.0/−37.0/−37.1 → −45.6/−46.4/−47.4/−48.4 dB; one tick A-weighted −34.4 → −44.1 dB (hit −34.1, landing −33.6, kill −31.6); `flow.up` RMS −23.6 → −25.5 dB; `power.up` level 0.5 → 0.42, `shield.up` 0.45 → 0.4; effects 41 → 47.
- **Code:** see the angel and sound bullets above. New: `angel/drops.mjs`, `pickups.mjs`, `feathers.mjs`; `audio/song-rotation.mjs`, `fire-sound.mjs`, seven files in `audio/songs/`; `render/angel-shapes-power.mjs`, `angel-actor-tables.mjs`; `ui/angel-powers.mjs`; tools `tools/audio/loudness.mjs` (A-weighting), `tools/perf/angel-heap.mjs`, `tools/browser/angel-power-check.cjs`, `audio-more-checks.cjs`. `app/sound.mjs` asks the `SongDirector` for the piece (group of the world, entry = run number + stage or flight number); the simulation is neither read nor written by the music.
- **Testing:** 385 node tests (new `angel-drops`, `angel-hud`, `audio-fire`, `audio-rotation`; `audio-songs` checks every piece: 16 bars, two parts, no unchanged 4-bar block in any voice, pieces of a world differ; `audio-sequencer` runs 5 min and a bar-line change for every piece; `sim-golden` unchanged), side/angel/ui/audio/homepage-browser pass, audit "Alle Regeln erfüllt." in three worlds and four sizes with the new state `angel-power`. Angel lab (200 seeds, median): still 7.2–8.6 s (goal < 10), coarse with power-ups 31–46 s (30–50), without 18–22 s; fine with 53–67 s (50–90), without 22–33 s; 1 700–4 100 points per minute. Perf (desk/land/phone × 1/4): shooter ≤ 30 draw calls, ≤ 14.5k triangles, CPU p95 ≤ 1.1 ms at ×4, 0 shader links in all three worlds; ride ≤ 41 draw calls, CPU p95 ≤ 1.8 ms at ×4; music ≤ 1.83 ms CPU per second at ×4. Evidence and eight questions: `docs/superpowers/research/2026-11-14-skate-3d-relaunch/phase-6/runde-2/anleitung.md` (`pegel.md`, `musik-cpu.md`, `labor-engel.md`, `perf-*.md`, `speicher-engel.md`, `bilder/`).
- **Open:** the user's verdict. The heap row of the shooter perf run says "überschritten" in 11 of 18 measurements (1.5–4.1 MB/min, limit 2; phase 6 already had 1.5–3.7): it extrapolates from a 20–50 s window that includes the tool's frame samples and the result card; `angel-heap.mjs` measures 0.2–0.3 MB/min over 5 minutes in every world, the row in `run.mjs` is not corrected yet. In Neon at 844×390 the perf bot was hit after 7 s, so that measurement covers only 7 s. Neon coarse in landscape ≈ 1 700 points per minute (band 2 000–5 000). Over a long flight the power-up spacing in jungle and Dunes is about what it was (knob: `DROPS.gaps`). Angel records keep their storage key although the rules are now `angel-v3`. No test on real devices.

### 2026-11-28 — Jungle Ride 3D relaunch, phase 7 part 1 (missions, daily line with ghost, sharing; part 2 open)

- **Broken:** the three board challenges were done after a few runs and gave no goal afterwards; the daily ghost was played from position samples every 0.1 s (no tricks, only roughly right between samples); there was no countdown to the next daily course; TEILEN was disabled since phase 4 and the page had no preview for links. Phase 6 leftovers: the heap row of `perf/run.mjs --scene angel` said "überschritten" in 11 of 18 runs from a 20–50 s window, and in Neon at 844×390 the shooter bot was hit after 7 s.
- **Values:** 45 missions in 15 sets of 3 (first = the set's new mechanic, two that happen anyway), sponsor level 0–15; rewards 9 decks (the old FLUSS/ABENDROT/BLÜTE in sets 6/5/12), 5 wheel trails, start world Neonviertel (set 7; Dunes not offered, `validate-course.mjs --shift 2` misses a gate in 7 of 200 seeds); old challenge counts now add up over the runs of a set (were within one run). Toast 2.4 s in the score block. Daily seed = FNV-1a of `ride-v5:<course revision>:<UTC day>` (unchanged, pinned in a test); ghost limits 30 min of ticks, 20 000 log entries. Share card 1200×630 PNG (~57 KB), og image 1200×630 (51 KB). Default deck colour #ff9b30 → #f88b22 (the rig's own colour, now set explicitly).
- **Code:** see the missions/daily/sharing bullet above. Removed `progress.mjs` (and its tests in `sim-storage.test.mjs`, replaced by `mission-store.test.mjs`). `app/states.mjs` books missions with the skate part, `resetRun(launch)` passes the chosen start world; `app/new-run.mjs` `?world=` still wins; `render/rider.mjs` `applyDeck` sets deck and trail (`render/ride-particles.mjs` `setTrailColor`); `ui/menus.mjs` lost the challenge cards (dialog content in `ui/boards.mjs`). Captures fix the wall clock too (`page-scripts.mjs` `setWallClock`). Start screen at 501–680 px height: smaller title, no mode text or load status; below 1100 px width compact mission rows. Tools: `tools/meta-browser.test.cjs`, `tools/capture/phase7.mjs`, `tools/capture/share-shots.mjs`, `perf/run.mjs --mode daily` (frames with the ghost counted), audit states `intro-daily`, `toast`, `card-shared`; `perf/angel-scene.mjs` tops up the shield every second and marks its heap row "nicht belastbar, siehe angel-heap.mjs".
- **Testing:** 489 node tests (`missions`, `mission-counters`, `mission-store` incl. the colour takeover, `daily` incl. the UTC day change, `ghost` incl. replay bit-equal to the recorded run and a run with/without ghost bit-equal, broken stored data dropped, `share` with stand-ins for `navigator.share`/`canShare`/clipboard, `preview-meta`; `sim-golden` unchanged, `sim/` and `angel/` untouched). side/angel/ui/audio/homepage-browser pass, new meta-browser passes (headless Chromium has `navigator.share` but no share sheet, so `share()` is replaced by a recorder there; `canShare` accepts the real PNG). Course validator green, `lab/report.mjs --quick` identical to bb25d85. Audit "Alle Regeln erfüllt." in four sizes. Perf (desk/land/phone × 1/4): ride ≤ 29 draw calls, ≤ 10.7k triangles, CPU p95 ≤ 1.9 ms at ×4; daily with ghost ≤ 29 draw calls, CPU p95 ≤ 2.4 ms at ×4 (one heap row 2.6 MB/min from a 17 s window, repeats 1.5/−3.3/−3.2); shooter in Neon 60 s in all sizes, ≤ 30 draw calls, CPU p95 ≤ 1.8 ms at ×4; 0 shader links everywhere. Evidence and six questions: `docs/superpowers/research/2026-11-14-skate-3d-relaunch/phase-7/anleitung.md`.
- **Open:** part 2 (manifest and service worker for `/skate-3d/` only, imprint and privacy pages, leaderboard, GoatCounter); sharing not checked in Safari, Firefox or on devices; the shared link opens the start page, not the daily line; the ghost is a simple translucent figure; the start screen still overflows at 561×501 and 900×520 (already before phase 7).

### 2026-11-28 — Jungle Ride 3D relaunch, phase 7 part 2, first section (app, offline start, imprint and privacy frame; leaderboard and statistics open)

- **Broken:** `/skate-3d/` had no manifest of its own (only the 2D game's root `manifest.json`), did not start offline, and had no imprint or privacy page.
- **Values:** precache 279 files (265 loaded by a full start → angel → card visit, all in the list); cache `jr-<12 hex>`; update check on the start screen at most hourly; update note only in `intro`/`over`; 14 placeholders (7 imprint, 7 privacy); privacy storage list 7 written + 3 read-only keys.
- **Code:** see the app/legal bullet above. `app/main.mjs` wires the note and the worker, `app/loop.mjs` syncs the note every frame, `index.html` links manifest, icons, `style/extras.css`, the note and the legal links (footer on wide/tall windows, else the end of the start screen's links); `tools/serve.mjs` knows `.webmanifest`. Tests `pwa-manifest`, `pwa-worker` (VM harness `tools/pwa/fake-worker.mjs`), `pwa-precache` (static import graph `tools/pwa/loaded-files.mjs`), `pwa-register`, `update-notice`, `legal-pages`; browser `pwa-browser.test.cjs` (`tools/pwa/test-server.mjs` overrides `sw.js` for the update), helpers `tools/browser/pwa-helpers.cjs`, `pwa-update.cjs`. UI audit: `tools/ui/extras-audit.mjs` (states `card-update`, `intro-update`, `impressum`, `datenschutz`, click path card → MENÜ → link), `checks.mjs` `noticeIssues` (the note may cover nothing), `probe.mjs` counts the note over an open card. The note sits above the footer on wide windows; on portrait phones the card ends above it and may scroll (only in `card-update`).
- **Testing:** 556 node tests (`sim-golden` unchanged, `sim/` and `angel/` untouched), side/angel/ui/audio/homepage/meta-browser and the new pwa-browser pass; audit "Alle Regeln erfüllt." in four sizes. Perf ride (desk/land/phone × 1/4): ≤ 29 draw calls, ≤ 10.7k triangles, CPU p95 ≤ 3.6 ms at ×4 (land ×4 repeated: 1.3 ms), 0 shader links. Evidence, the list of missing entries and five questions: `docs/superpowers/research/2026-11-14-skate-3d-relaunch/phase-7/teil-2/anleitung.md`.
- **Open:** the user's entries (the pages are drafts with `noindex`, `legal/check.mjs` exits 1); leaderboard and GoatCounter; not checked in Safari, Firefox or on devices (iOS needs https); the running 4173 server serves `.webmanifest` as octet-stream until restarted; `i18n/legal*.de.mjs` are precached though not loaded at runtime.

### 2026-11-29 — Jungle Ride 3D relaunch, release without Impressum and Datenschutz

- **Why:** the user wants the relaunch live now, without the legal pages ("ohne impressum und datenschutz etc pushe es"); the drafts still have 14 placeholders.
- **Change:** a page with a placeholder is not shipped: `tools/legal/build.mjs` writes only finished pages and deletes drafts (`isShipped`), `tools/legal/check.mjs` reads the rendered texts. `skate-3d/impressum.html`, `datenschutz.html` and their links (start-screen links, footer) are gone; texts stay in `i18n/legal*.de.mjs`. `legal-pages.test.mjs`: a page is on disk and linked from `index.html` exactly when it has no placeholder, so filling the entries and running `build.mjs` makes the test ask for the links again. `extras-audit.mjs` and `pwa-browser.test.cjs` only visit pages on disk. Precache 279 → 277 files.
- **Testing:** 556 node tests, homepage/pwa/ui/meta-browser pass, audit "Alle Regeln erfüllt." in four sizes. `side-browser` fails at `rails>=2` (1 rail) — also on c297ad4 without this change: the run there is the daily line, whose course follows the UTC date; the check needs a pinned date (phase 9).

### 2026-12-25 — Blickpunkt Erde is the landing page (wiegero.com)

- **Why:** the user wants the star map as the start page instead of the redirect to Jungle Ride Rush.
- **Change:** root `index.html` redirect (`location.replace("skate-rush/")`, query and fragment passed on) → the star map itself, address stays `/`. New folder `blickpunkt-erde/` (198 files, 65 MB, of it 179 pictures that load on demand; 4 MB until the sky shows, 6 MB after the background preload). All games, training and board are linked in the menu, on the start screen while loading takes longer than 6 s or WebGL 2 is missing, and in `<noscript>`.
- **Code:** `board.html` nav "Spiel" `/` → `skate-rush/`; `skate-3d/tools/serve.mjs` knows `.webp`. The wordmark of Jungle Ride 3D (`../`, "Zur Website") now opens the star map. Fonts (Red Hat Display/Text, OFL) are local, no request leaves wiegero.com.
- **Testing:** `homepage.test.mjs` rewritten (links to every project, shipped files = loaded files, every target within 0.1 arcsec of its picture's centre), `homepage-browser.test.cjs` now goes star map → menu → Rush → archive in four sizes (new env `CHROME_ARGS`, e.g. for SwiftShader), `pwa-browser.test.cjs` no longer expects a redirect at `/`. 571 node tests and homepage-browser pass. pwa-browser reaches its last check; there it reports the Supabase CDN, which the test machine could not load.
- **Open:** not tested on a real phone; GPU load only checked with software rendering.

### 2026-12-25 — Blickpunkt Erde: Small Magellanic Cloud added

- **Why:** the user wants the cloud on the map. It was left out at launch because the photo in the Stellarium collection (A. van Donkelaar) states no licence. The map now uses ESO's infrared picture eso1714a (ESO/VISTA VMC, CC BY 4.0) instead.
- **Values:** pictures 179 → 180 (`img/x_smc.webp`, 2040×1808, 10.4″/px, 383 kB, loads only when the cloud is in view). Black level at the 25th percentile; brightness fades out in an oval (from 50 % to 98.5 % of the half axes) plus a disc around 47 Tucanae and NGC 362, so no picture frame shows.
- **Code:** `data.js` (`D.L.x_smc`, `D.X`); `sky.json` `names` has the cloud with a sixth value (name 2.3° above the centre, centred), `js/scene.js` `labelPass` reads it; without it the name of the constellation Hydrus beside the cloud read like the cloud's name. Credit in the info dialog, position in `blickpunkt-erde/README.md`.
- **Testing:** position fitted to 321 of 343 catalogue stars (rms 4.1″, held-out half median 3.1″); on the rendered page 166 of 180 stars sit on the photo's stars without a measurable shift. 571 node tests and homepage-browser pass; screenshots at 1280×800 and 390×844 in four zoom steps.
- **Open:** not tested on a real phone.

---

## Conventions

### File Naming

When creating plan files or any structured documents, use consistent naming: kebab-case for files, and verify file paths exist before referencing them in other files.

## Workflow

### Agent Usage

When spawning sub-agents, use sequential execution rather than parallel when tasks have dependencies. Always verify parameter formats before invoking agents.

---

## Next Steps for Future Fixes

When making changes, **always update this file** with:

1. What was broken
2. What config values changed (include before/after)
3. What code was edited and how
4. Date & testing notes

Keep the change log growing so future Claude agents understand the project evolution.

---

## Useful Keyboard Shortcuts (During Play)

- **A** — Move left
- **D** — Move right
- **Space** — Jump
- **P** — Pause/unpause
- **Enter** — Restart after game over
- **R** — (disabled, reserved)

---

## Supabase Leaderboard Setup

The game sends scores to Supabase (`whelaaozlexvxkojrljp.supabase.co`).
Table: `leaderboard` (columns: `id`, `name`, `score`, `created_at`)

If leaderboard breaks, check:

1. `SUPABASE_URL` & `SUPABASE_ANON_KEY` in `config.js`
2. Table permissions in Supabase dashboard
3. Browser console for API errors
