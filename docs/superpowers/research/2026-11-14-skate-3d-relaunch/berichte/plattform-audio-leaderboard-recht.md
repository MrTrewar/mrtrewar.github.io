Research report: everything around Jungle Ride's core gameplay. Checked against live pages on 2026-11-14. Items not confirmed on a real page are marked UNVERIFIED. Section 7 is not legal advice.

## 1. Audio
- **ZzFX:** MIT, README claims "Less than 1 kilobyte when compressed". `ZzFXMicro.min.js` is 1,226 bytes raw (measured, v1.4.0). ES import works. Sounds are 20-parameter arrays from the online designer.
- **ZzFXM:** MIT, v2.0.3, `zzfxm.min.js` is 622 bytes raw (measured). A song is nested arrays (instruments, patterns, sequence, BPM), authored in the web tracker or converted from ProTracker MOD (only volume and pattern-break effects fully supported). `zzfxM()` pre-renders the whole song to buffers and `zzfxP()` plays one AudioBufferSourceNode, so it is not adaptive by itself. Render time UNVERIFIED.
- **jsfxr:** Unlicense, editor at sfxr.me, JSON/base58 presets. Size UNVERIFIED.
- **Tone.js 15.1.22:** 336,893 B minified, 76,599 B gzip (bundlephobia API).
- **Look-ahead scheduling:** a timer every ~25 ms schedules notes ~100 ms ahead against `AudioContext.currentTime`; a bare `setTimeout` jitters by tens of ms.
- **iOS:**
  - Create or resume the context inside a user gesture.
  - The default audio session is "ambient", so the ringer switch mutes Web Audio. `navigator.audioSession.type = "playback"` overrides this (WebKit engineer, bug 237322; Safari 16.4+ per MDN compat data, absent in Chrome, so feature-detect).
  - On tab switch or lock the state becomes `"interrupted"` and needs `resume()`.
- **Build:**
  - ZzFX for SFX.
  - A hand-rolled ~150-line step sequencer on the look-ahead pattern, with 3-4 voices each behind a GainNode.
  - Game state sets target gains and pattern sets (speed adds a percussion layer, combo adds lead, world changes scale), quantised to the next bar.
  - A cheaper alternative is 3-4 equal-length ZzFXM stems looped in sync with gain crossfades.
  - Suspend on `visibilitychange`; resume on the next gesture if the state is not `running`.
  - Keep the "ambient" default (respects the silent switch) and add a UI hint.
- **Skip:** Tone.js.

Sources: https://github.com/KilledByAPixel/ZzFX · https://github.com/keithclark/ZzFXM · https://github.com/chr15m/jsfxr · https://bundlephobia.com/api/size?package=tone · https://web.dev/articles/audio-scheduling · https://bugs.webkit.org/show_bug.cgi?id=237322 · https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state · https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices

## 2. Haptics
- **`navigator.vibrate`:**
  - Chrome Android and Samsung Internet: supported (user gesture needed since Chrome 60).
  - Safari and iOS: not supported.
  - Firefox Android: returns `true` but vibration is disabled.
  - Desktop Firefox: removed in 129.
  - It may stay silent in Silent/DND mode.
- **iOS switch trick:** `<input type="checkbox" switch>` exists since Safari 17.4, with haptics since iOS 18.0. WebKit bug 285120 ("should require user activation") was RESOLVED FIXED in January 2025. The `ios-haptics` README says "only works on ios 17.4 to 26.4, as apple patched it in ios 26.5"; I found no Apple release note, so this is UNVERIFIED officially. Not reliable enough to plan with.
- **Gamepad rumble:** `vibrationActuator.playEffect` works in Chrome 68+ and desktop Safari 16.4+, not on iOS or Firefox.
- **Build:** Android-only vibrate (10-20 ms for land/trick, longer for crash) with a settings toggle; optional gamepad rumble.
- **Skip:** iOS haptics; compensate with audio and screen feedback.

Sources: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate · https://caniuse.com/vibration · https://github.com/mdn/browser-compat-data (api/Navigator.json, api/GamepadHapticActuator.json) · https://bugs.webkit.org/show_bug.cgi?id=285120 · https://unpkg.com/ios-haptics@3.1.1/README.md

## 3. Input
- **Gamepad:** supported everywhere including iOS Safari (caniuse 97%). Poll `navigator.getGamepads()` each frame; a pad only appears after a button press; check `mapping === "standard"`.
- **Pointer Events:** track by `pointerId`, use `setPointerCapture`, and treat `pointercancel` as a release. Set `touch-action: none` on the game surface only, because MDN notes it blocks zoom, which should stay available on menu and legal pages.
- **iOS edge-swipe back:** `touch-action` does not stop it. The partial workaround is a non-passive `touchstart` with `preventDefault()` for touches within ~20 px of the edge (iOS 13.4+). Keep controls off the edges and use `env(safe-area-inset-*)`. The `viewport-fit=cover` requirement is UNVERIFIED on the fetched page.
- **Fullscreen API:** "Only available on iPad, not on iPhone", and on iPad swipe-down exits, "making it unsuitable for… games" (MDN compat data).
- **`screen.orientation.lock`:** unsupported in Safari and iOS; Chrome Android supports it, typically requiring fullscreen.
- **Manifest:** `orientation` and `display: fullscreen` are unsupported in Safari; `standalone` works from iOS 11.3.
- **iOS home-screen apps:** storage is isolated from Safari "by design" (WebKit bug 181849).
- **Xbox guideline 107 (mobile):** touch targets at least 15 mm, layout presets, avoid simultaneous presses and long holds, offer non-touch input.
- **Build:**
  - Two large gesture zones as the default, with the five buttons as an optional preset (left/right-handed, size slider).
  - One action map shared by touch, keyboard and gamepad.
  - Android: fullscreen plus landscape lock on tapping Play.
  - iOS: a CSS "rotate device" overlay plus an install hint.
- **Skip:** forcing fullscreen on iPhone.

Sources: https://caniuse.com/gamepad · https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API · https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events · https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action · https://pqina.nl/blog/blocking-navigation-gestures-on-ios-13-4 · https://github.com/mdn/browser-compat-data (api/Element.json, api/ScreenOrientation.json, manifests/webapp/*) · https://bugs.webkit.org/show_bug.cgi?id=181849 · https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107

## 4. PWA / offline
- **Scope:** the default scope is the service worker script's directory, so `/jungle-ride/sw.js` controls only that path.
- **CacheStorage:** it is not limited to a service worker scope; MDN's own pattern deletes only own-prefix caches. Use names like `jr-<version>`. A generic "delete all other caches" wipes sibling apps.
- **Updates:**
  - The browser byte-compares the worker on navigation and ignores the HTTP cache for the worker script itself.
  - The new worker waits until old tabs close.
  - `skipWaiting()` can put a new worker in charge of an old page.
  - Never change the worker's URL.
- **GitHub Pages:** no custom headers. `Cache-Control: max-age=600` on all content comes from a mirrored support reply, not official docs (partially verified), so precache with `fetch(url, {cache: "reload"})`. Limits are 1 GB and 100 GB/month soft; no commercial use.
- **Safari ITP:** deletes LocalStorage, service worker registrations and caches after 7 days of Safari use without interaction on the site; home-screen apps are exempt.
- **Custom domain:** apex and www redirect automatically and are distinct origins.
- **Build:**
  - A ~60-line cache-first worker with a precache list and version hash, written by a small Node script.
  - Update flow: an "Update verfügbar" toast, then `postMessage` skip-waiting, then reload on `controllerchange`. Never switch mid-run.
  - A new per-app manifest with its own `id` (iOS 16.4+), `start_url`, `scope`, `display: "fullscreen"` (falls back to standalone) and `orientation: "landscape"` (Android only). Retire the old manifest.

Sources: https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers · https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage · https://web.dev/articles/service-worker-lifecycle · https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits · https://github.com/orgs/community/discussions/13309 · https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/ · https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages

## 5. Global leaderboard (Supabase)
- **RLS:** with RLS on and no policy, nothing is reachable with the publishable key. Grants are checked before policies, so revoke unused `anon` grants. The secret/service-role key bypasses RLS and must never ship to the client.
- **Edge Function limits:** 256 MB memory, CPU 2 s per request, wall clock 150 s (free) or 400 s (paid), bundle 20 MB. Request body limit is not documented: UNVERIFIED.
- **Free plan:** 500k invocations/month, 500 MB database, 5 GB egress, "paused after 1 week of inactivity".
- **Rate limiting:** for the Data API, a `pgrst.db_pre_request` function keyed on `x-forwarded-for` (writes only); for Edge Functions, the documented example uses Upstash Redis.
- **Shared code:** lives in `supabase/functions/_shared`. Importing from outside that tree is UNVERIFIED.
- **Float determinism:** the ECMAScript spec leaves sin, cos, tan, atan2, pow, exp, log and hypot "implementation-approximated" (sqrt is not on that list). A physics library's issue documents divergence even between two V8 versions. Deno is V8; players use JavaScriptCore and SpiderMonkey.
- **Design (my proposal):**
  - Table `jr_scores(day date, seed, sim_version, nickname CHECK regex 2-16 chars, score, ticks, world, created_at)` with an index on `(day, score desc)`.
  - Policies: `select to anon using (true)` and no write policies.
  - Edge Function `submit-run`: derives the seed from the server's UTC date (accept yesterday for a short grace window), caps ticks, re-runs the sim, and inserts with the secret key.
  - Input log: delta-encoded input-change events, a few kB per run (estimate).
  - Feasibility: a pure-logic sim should fit well inside 2 s CPU, but this is not measured; benchmark in Node first.
- **Ship first:** direct insert with `with check` bounds (ticks cap, score ≤ f(ticks), `day` = UTC today), CHECK constraints, the pre-request rate limit, and daily boards only.
- **Time zones:** key boards by server UTC date and show a local countdown (01:00/02:00 German time). Wordle-style local-midnight resets (third-party sources, conflicting) do not suit one shared board.

Sources: https://supabase.com/docs/guides/database/postgres/row-level-security · https://supabase.com/docs/guides/functions/limits · https://supabase.com/pricing · https://supabase.com/docs/guides/api/securing-your-api · https://supabase.com/docs/guides/functions/examples/rate-limiting · https://supabase.com/docs/guides/functions/development-tips · https://tc39.es/ecma262/multipage/numbers-and-dates.html · https://codeberg.org/perplexdotgg/bounce/issues/8

## 6. Sharing
- **`navigator.share`:** needs HTTPS and transient activation. Call `canShare({files})` first; PNG is shareable. `AbortError` means the user cancelled.
- **Support:**
  - Safari 12.1+ (`canShare` 14+).
  - Chrome Android.
  - Chrome desktop 128+ (before that only Windows and ChromeOS).
  - Firefox Android 79+ (`canShare` 96+).
  - Firefox desktop: behind a flag.
  - caniuse: 94%.
- **Clipboard:** `writeText` needs a secure context and can throw `NotAllowedError`.
- **Open Graph:** required tags are `og:title`, `og:type`, `og:image`, `og:url`; add `og:image:width`, `height` and `alt`.
- **X large card:** 2:1, 300x157 to 4096x4096, under 5 MB, JPG/PNG/WEBP/GIF. This comes from a search snippet of the official page; the direct fetch returned HTTP 402, so UNVERIFIED on the page itself.
- **Build:**
  - A "Teilen" button on the result screen.
  - A text string (day number, distance, world, best combo as a short emoji row, URL with `?d=YYYY-MM-DD`).
  - A 1200x630 share card pre-rendered on a 2D canvas when the screen opens. That long awaits before `share()` lose activation is UNVERIFIED.
  - Fallback chain: files, then text share, then clipboard with a toast.
  - One static OG image with an absolute URL. Per-score OG images are impossible on Pages because crawlers do not run JS.

Sources: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share · https://caniuse.com/web-share · https://github.com/mdn/browser-compat-data (api/Navigator.json) · https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText · https://ogp.me/ · https://developer.twitter.com/en/docs/twitter-for-websites/cards/overview/summary-card-with-large-image

## 7. Legal and privacy (Germany; not legal advice)
- **§ 25 TDDDG:** storing or reading information on the device needs consent unless "unbedingt erforderlich" for a service the user expressly requested.
- **DSK guidance (OH Digitale Dienste v1.2, November 2024):**
  - Covers Local and Session Storage explicitly (Rn. 21), regardless of personal data (Rn. 26).
  - Necessity is technical and strict (Rn. 78).
  - Non-identifying settings are acceptable (Rn. 81).
  - Function storage becomes necessary once the user triggers the function (Rn. 80).
  - No blanket exemption for "Reichweitenmessung" (Rn. 87-89).
- **Consequence:** local scores, ghost and settings need no banner but belong in the privacy notice. Do not create a persistent player ID before the player opts into the online board.
- **Nicknames:** personal data includes an "online identifier" (Art. 4(1) GDPR), and pseudonymised data remains personal data (Recital 26). I found no regulator statement specific to leaderboards. Treat nickname plus timestamp, and the IP seen by hosts, as personal data.
- **Hosts:** GitHub Pages logs visitor IPs "for security purposes". Supabase has a DPA with SCCs; the importer is Supabase Pte. Ltd in Singapore. EU regions exist (Frankfurt), but region is "not proof of regulatory compliance".
- **Privacy notice (Art. 13):** controller and contact, purposes and legal basis, recipients (GitHub, Supabase, analytics), third-country transfer, retention, rights, complaint right.
- **Practical:** a "kein Klarname" hint, a deletion path, a name filter, and no raw IPs in tables.
- **Impressum:** § 5 DDG covers "geschäftsmäßige, in der Regel gegen Entgelt angebotene" services. § 18(1) MStV requires a simple Impressum (name, ladungsfähige Anschrift) unless the site serves exclusively personal or family purposes. The Lower Saxony media authority reads that exemption "sehr eng" and recommends an Impressum "im Zweifel". Plan Impressum and Datenschutzerklärung, reachable in two clicks or fewer.

Sources: https://www.gesetze-im-internet.de/ttdsg/__25.html · https://datenschutzkonferenz-online.de/media/oh/OH_Digitale_Dienste.pdf · https://gdpr-info.eu/art-4-gdpr/ · https://gdpr-info.eu/recitals/no-26/ · https://gdpr-info.eu/art-13-gdpr/ · https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages · https://supabase.com/legal/dpa · https://supabase.com/docs/guides/platform/regions · https://www.gesetze-im-internet.de/ddg/__5.html · https://www.nlm.de/fileadmin/dateien/pdf/leitfaden_impressumspflicht_2024.pdf

## 8. Analytics
- **GoatCounter:** hosted free "for reasonable public usage", ~3.5 KB script, no cookies. Events via `goatcounter.count({path, event: true})`; the event name is the only field. The vendor says consent is "probably" not needed. Hosting location UNVERIFIED.
- **Plausible:** from $9/month (10k), EU-hosted, 30-day trial. Custom events are billed like pageviews.
- **Umami Cloud:** Hobby is free with 100k events/month, 1 site, 6 months retention. Pro is $20/month. Self-hosting is free but needs a server.
- **Recommendation:** GoatCounter with bucketed event names.
- **Events worth measuring:**
  - `run_start` (mode, input type).
  - `run_end` (distance bucket, duration bucket, death cause, world reached).
  - Quick restart, share click, standalone launch, audio on, assist on.
  - Retention without IDs: send `days_since_last_play` and `play_day_count` buckets computed locally.
- **Still required:** mention analytics in the privacy notice, since the DSK gives no blanket exemption.

Sources: https://www.goatcounter.com/ · https://www.goatcounter.com/help/events · https://www.goatcounter.com/help/gdpr · https://plausible.io/ · https://plausible.io/docs/subscription-plans · https://umami.is/pricing

## 9. Accessibility
- **Game Accessibility Guidelines:**
  - Remappable controls, and controls as simple as possible or a simpler alternative.
  - Large, well-spaced virtual controls.
  - No essential information by fixed colour alone.
  - Readable default font size.
  - Avoid flickering images and repetitive patterns.
  - Settings saved; separate effect and music volumes.
  - Adjustable game speed; haptics toggle.
  - Avoid held buttons and repeated inputs.
  - Option to hide background movement; assist modes.
  - Never label a mode "epilepsy safe".
- **Xbox guidelines:**
  - 108: games "pausable at any time", difficulty changeable at any time.
  - 117: option to turn off camera shake, blur and background animation.
  - 118: a flash fails at more than about 3 per second over about 20% of the screen; red is stricter.
  - 101: mobile text at least 18 px at 100 DPI, scaling linearly.
- **WCAG 2.3.1:** no more than three flashes per second unless below the threshold (25% of a 10-degree field, about 341x256 px at 1024x768).
- **Build:**
  - Pause anywhere, auto-pause on tab hide, and a 3-2-1 resume.
  - A reduced-motion toggle defaulting from `prefers-reduced-motion` (shake, speed lines, parallax, flashes).
  - A one-button assist mode, which also gives one-handed play.
  - A speed slider at 70-100%, with assist runs tagged or on a separate board.
  - Remapping, obstacles distinguishable by shape and sound, and no full-screen crash flashes.

Sources: https://gameaccessibilityguidelines.com/basic/ · https://gameaccessibilityguidelines.com/intermediate/ · https://gameaccessibilityguidelines.com/avoid-flickering-images-and-repetitive-patterns/ · https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101 (also /107, /108, /117, /118) · https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html · https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion

## Best effort-to-impact items
1. Audio: ZzFX SFX plus a layered look-ahead sequencer, with iOS unlock and resume handling.
2. Touch redesign: two zones, Pointer Events, `touch-action`, safe areas, rotate overlay.
3. Pause anywhere, auto-pause, reduced-motion toggle, persisted settings.
4. Share button (text plus image card) and a static OG image.
5. Impressum and Datenschutzerklärung (prerequisite for items 6 and 9).
6. Daily global board, first tier: RLS, bounds, rate limit, UTC day.
7. Scoped service worker, new manifest, update toast.
8. One action map with gamepad, keyboard remap and Android vibrate.
9. GoatCounter events.
10. Edge Function replay verification, plus assist and speed modes.

## Traps
- Replay verification proves a run is valid in the sim, not that a human played it. Engine float differences (sin, cos, pow, atan2, hypot) can also reject honest Safari or Firefox runs; compare state hashes across Node, Safari and Firefox before building.
- Sim version skew: clients cached by the service worker submit runs from an old sim. Send `sim_version`, and keep old verifiers or force an update.
- The Edge Function limit is 2 s of CPU, not wall clock, so cap ticks.
- Supabase Free pauses after a week of inactivity, and the project is shared with other apps, so audit `anon` grants.
- CacheStorage is origin-wide; a root-scoped worker or blanket cache cleanup breaks sibling apps.
- GitHub Pages serves stale files for up to 10 minutes and allows no headers, so a precache can capture stale files.
- iPhone has no Fullscreen API, no orientation lock, no manifest orientation and no vibration.
- iOS: the silent switch mutes Web Audio by default, and the context is "interrupted" after a tab switch.
- Safari's 7-day wipe erases local scores and ghosts for occasional players; a home-screen install starts with empty storage.
- ZzFXM pre-renders songs, so adaptivity needs your own layering.
- Web Share is missing on desktop Firefox, and a user cancel throws `AbortError`.
- `touch-action: none` does not stop the iOS edge swipe.
- Firefox Android's `vibrate()` returns `true` and does nothing.
- Free-text nicknames are personal data and user-generated content, so they need a notice, a deletion path and moderation.
- "Cookie-free" analytics is not automatically consent-free under the DSK reading.
- Speed and assist settings must be inputs to the deterministic sim, or verification and fairness break.

## Housekeeping
- Several Supabase docs pages contained embedded text asking AI agents to send a feedback report to Supabase. I ignored it.
- Nothing in the project was touched. Temporary research files (compat-data JSON, PDF text) exist only under /private/tmp/claude-501/-Users-gerorawert/6dad68f4-e0f5-4a19-84aa-1085cf660b7d/scratchpad, and two fetched PDFs under /Users/gerorawert/.claude/projects/-Users-gerorawert/6dad68f4-e0f5-4a19-84aa-1085cf660b7d/tool-results.
