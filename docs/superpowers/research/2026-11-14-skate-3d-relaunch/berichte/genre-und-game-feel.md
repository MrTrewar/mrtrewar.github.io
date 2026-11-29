Marking: unmarked claims were read on the cited page. UNVERIFIED means I only saw a search snippet or a secondary summary (page blocked, truncated or not found). "My arithmetic" marks my own derivations.

## Transferable patterns

**Expression and scoring**

1. **Timed landing as the core gamble (OlliOlli 1/2).** Press just before touchdown; late or missing gives a "sloppy" landing worth almost nothing. The first build slammed you on any miss; after a Sony playtest Roll7 added a "sketchy" tier that costs most points instead. Ribbins: only "maybe 10 to 20 people ever finished" the harsh version (kept as RAD mode). No ms window is published. https://mcvuk.com/?p=23924
2. **Timing as bonus, not gate (OlliOlli World).** Landing is automatic; a failed one costs "a loss of speed alongside breaking the player's combo". Input "in the small window before the trucks connect" makes a manual or grind "perfect": higher base score plus a multiplier boost. https://www.gamesradar.com/olliolli-world-tips , https://en.wikipedia.org/wiki/OlliOlli_World
3. **Grind entry is an input.** Direction pressed just before rail contact gives a perfect grind; speed bleeds on rails, so timing feeds momentum. In OlliOlli2 grind switches need a perfectly timed entry. https://www.destructoid.com/very-quick-tips-olliolli/ , https://www.pushsquare.com/reviews/ps4/olliolli_2_welcome_to_olliwood
4. **Manual as a capped combo link.** OlliOlli2: push left/right at ground contact; chains "entire stages from start to finish" and "adds an amazing sense of risk". World: button on touchdown, no balance, but after three trick-manual links a red exclamation mark blocks further ground links (reset via rail or wallride: UNVERIFIED). Same two URLs as 2 and 3.
5. **Score = summed base points x multiplier (THPS).** Each trick adds its base and a multiplier step; spins multiply (180 = 1.5, 360 = 2, 540 = 3, 720 = 4). https://www.video-games-museum.com/en/faqs/Playstation/29332-Tony-Hawks-Pro-Skater-3.pdf
6. **Repetition decay.** THPS3 FAQ: 1st use 100%, 2nd 75%, 3rd 50%, 4th 25%, 5th+ 10%. THPS1 reportedly 100/90/75/50/25 (UNVERIFIED). OlliOlli World: repeating a set "will lower their value". Only meaningful when the player chooses the trick. FAQ URL above; https://support.activision.com/tony-hawks-pro-skater-1-2/articles/tony-hawks-pro-skater-1-2-scoring-and-combos
7. **Balance meter for holds.** THPS grinds show a left/right meter, manuals a vertical one; grind score scales with hold time. Special meter filled by landed combos, unlocking signature tricks: UNVERIFIED. FAQ URL above.
8. **Named gaps as multiplier steps.** Clearing a gap mid-combo "will add to your multiplier just like a trick". Activision URL above.
9. **One touch, two verbs (Alto's Adventure).** Tap jumps, hold backflips. Backflip 10 points, rock bounce 80, grind 10 plus 5 per 2 m; points only count if landed. A landed trick gives a speed boost, "the easiest way to get over a chasm"; the scarf grows with combos as a diegetic meter. https://www.imore.com/altos-adventure-tips-tricks-and-pointers-get-you-past-triple-backflip-and-more
10. **Depth without new inputs (Alto's Odyssey).** Wall rides, balloons and moving rails reuse hold: "none of them add any new control inputs"; a grappling hook was cut because it "complicated the one-touch gameplay". https://www.imore.com/the-evolution-altos-odyssey-q-and-a , https://en.wikipedia.org/wiki/Alto%27s_Odyssey

**Structure and teaching**

11. **Three goals at a time, authored order.** Alto: 180 goals, three active; each set mixes one new mechanic or stretch with things the player already does, so two fall fast and pull the third. Jetpack Joyride: three active missions worth 1 to 3 stars. Subway Surfers: three-task sets raise a permanent score multiplier. https://gamedeveloper.com/design/quests-in-alto-s-adventure , https://en.wikipedia.org/wiki/Jetpack_Joyride , https://gameworldobserver.com/2016/06/24/subway-surfers-gameplay-analysis
12. **Per-level challenges and opt-in hard routes.** OlliOlli: five per level. World: three from "Mike" plus "Gnarly routes"; the path you skipped stays visible. https://en.wikipedia.org/wiki/OlliOlli , https://www.thesixthaxis.com/2022/02/03/olliolli-world-review/ , https://www.engadget.com/olliolli-world-preview-interview-e3-160000184.html
13. **Teach by repeated rhythm, low punishment (Bit.Trip Runner).** One measure "no longer than 2 seconds" recurs eight times in a level; new elements are rare. https://ludusnovus.net/2010/05/27/one-measure-of-bit-trip-runner/
14. **Instant retry.** World: one-button restart, "We don't want to keep you from that flow state for too long". Super Meat Boy: death to respawn "almost instantaneous", "the pace never drops". Engadget URL above; https://www.gamedeveloper.com/game-platforms/-i-super-meat-boy-i-s-mcmillen-explains-why-so-hard-
15. **Zen mode.** Odyssey: "the player is invulnerable and can get up after hitting obstacles". Alto's Adventure version without score, coins or power-ups: UNVERIFIED. Odyssey Wikipedia URL above.

**Feel**

16. **Juice = "maximum output for minimum input".** Tween everything, squash and stretch. https://gamedeveloper.com/design/video-is-your-game-juicy-enough-
17. **Many small tweaks (Art of Screenshake).** About 30, e.g. shake opposite to the firing direction, 33% of enemies explode on death. Camera lerp, hit pause, knockback, permanence: UNVERIFIED (talk itself not read). https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games
18. **Hit-stop rules (Sakurai).** Both parties freeze equally, longer for bigger hits, hard cap, shake decaying over the freeze. Frame counts of 2 to 10: UNVERIFIED. https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/
19. **Forgiveness windows.** Celeste: coyote time 0.1 s (`JumpGraceTime` in the released source), jump buffering, half gravity at apex, 4 px corner correction. Canabalt: 12x14 hitbox in a 24x24 sprite, extended behind for late jumps; roofs carry 8 invisible pixels. https://maddymakesgames.com/articles/celeste_and_forgiveness/ , https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs , https://gamedeveloper.com/design/tuning-canabalt
20. **Variable jump from one button.** Canabalt: hold up to 0.35 s; release before 0.08 s gives a short hop (200 instead of 300 px/s). Canabalt URL above.
21. **Forward-focus camera.** Runner sections "require a wide forward view at the expense of seeing what's behind"; snap vertically only on landing; plain lerp lets fast characters outrun the camera. https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers

**Pacing and generation**

22. **Diminishing acceleration, stumble instead of death.** Canabalt: 100 to 800 px/s with acceleration tiers 50/30/20/10; an obstacle cuts speed 30% and drops you into a faster tier. My arithmetic: about 52 s for an 8x ramp, versus 4.2x in 18 s in Jungle Ride. Canabalt URL above.
23. **Generate from current speed, not elapsed time.** Max gap is about two thirds of horizontal speed; min roof is screen width minus gap, at least 96 px; a set piece every 3 to 8 buildings. Canabalt URL above.
24. **Reaction budget.** Canabalt guarantees over 0.6 s of preview at top speed (480 px at 800 px/s) and assumes about 0.3 s for surprises; lab simple visual reaction time is about 190 ms. Alto posts chasm signs 10 to 100 m ahead. My arithmetic: 0.6 s at 36 m/s is about 22 m of visible track. Canabalt URL; https://en.wikipedia.org/wiki/Mental_chronometry ; iMore tips URL above.
25. **Block grammar with guaranteed rests.** Warm-up of 7 to 12 s with no failure, a near-unfailable "calibrate" obstacle, a reward block, challenge blocks, then a rest block guaranteed after a maximum number of challenges and 2 to 3 times a reward block long. https://gamedeveloper.com/design/studying-gameplay-progression-on-runners
26. **Rhythm groups plus authored set pieces.** Launchpad: 5/10/15/20 s groups, low/medium/high density, regular/swing/random beats, joined by rest platforms. Sure Footing: "sprints" and "rest pieces" with action budgets. Alto: "We mix a lot of procedural content with hand-crafted sequences". https://expressiveintelligence.github.io/papers/smith-fdg-09.pdf , https://gamedeveloper.com/design/keep-running-procedural-level-generation-in-sure-footing , https://www.gamedeveloper.com/business/road-to-the-igf-team-alto-s-i-alto-s-odyssey-i-
27. **Adaptive peaks and valleys (Left 4 Dead).** Build up until intensity peaks, sustain 3 to 5 s, relax 30 to 45 s: "Constant, unchanging combat is fatiguing". https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf

**Retention without accounts**

28. **One daily, one shot, shareable.** OlliOlli Daily Grind: "a one-shot challenge which rotates every day" (unlimited practice first: UNVERIFIED). Wordle: one puzzle a day, spoiler-free emoji grid; 90 players on 1 Nov 2021, over 300,000 by 2 Jan 2022, 2 million a week later. Push Square URL above; https://en.wikipedia.org/wiki/Wordle
29. **Shareable seeds and replays.** World's Portal builds a level from style, difficulty and length and returns an "8-digit Postcode"; leaderboard replays are how players learn. https://www.gamedeveloper.com/press-release/gnarvana-awaits-olliolli-world-now-available ; gamesradar tips URL above.

## What the best skate runners do that this game does not (ranked)

- **The player chooses the trick.** Repetition decay, variety goals and challenges all depend on it; even one-touch Alto has two verbs (tap, hold).
- **Timed entries that pay out.** Landing, grind and manual inputs reward speed and multiplier with a soft-fail tier. Here grinds are automatic.
- **Extending a combo is a risked decision.** OlliOlli makes you choose to manual on; Jungle Ride banks automatically after 0.65 s.
- **Speed is a reward, not a clock.** Tricks give a boost (Alto), perfect grinds give speed (OlliOlli), mistakes cost 30% speed instead of the run (Canabalt).
- **Authored goals, three at a time,** that teach one mechanic each, plus per-world challenges.
- **Rest beats and speed-aware generation** with a guaranteed preview window.
- **Sub-second retry.** A 2.4 s explosion is long against runs under a minute.
- **One-shot daily with a copyable result,** and a low-stakes zen mode.

## Things to avoid

- **Hard fail on a missed timing input.** Roll7 retreated from it twice (sketchy tier, then automatic landing). https://mcvuk.com/?p=23924
- **Unlimited ground links.** World caps them; the claim that the THPS manual inflated scores is UNVERIFIED (article offline).
- **Constant intensity or a pure time ramp.** See the Valve quote in 27. Canabalt moving from distance-based to speed-based difficulty: UNVERIFIED.
- **Making the player wait after death.** "The player never waits to get back into the game." (McMillen URL in 14.)
- **Juice or retention systems as a substitute.** Replayability "only works if your game is good enough". https://gamedeveloper.com/design/10-ways-to-retain-your-players . A 2014 counter-talk, "Don't Juice It or Lose It", exists: UNVERIFIED.

## Gaps

Nothing verified for Skate City, Geometry Dash, Trials, Lonely Mountains, or Swink's 100 ms / 240 ms thresholds; I found snippets only. No published ms windows for OlliOlli landings or grinds.
