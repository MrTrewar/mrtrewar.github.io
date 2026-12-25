# wiegero.com

Personal project hub by Gero Wieger, hosted on GitHub Pages.

**Live:** [wiegero.com](https://wiegero.com)

---

## Projects

### Blickpunkt Erde (homepage)

A zoomable map of the real sky as seen from Earth. The first images of the Nancy Grace Roman Space Telescope lie at their true position, size and rotation, next to older images from Hubble, Webb, 2MASS and photographic plates. A small 3D astronaut flies along while you zoom.

- **Open:** [wiegero.com](https://wiegero.com/)
- **Stack:** Vanilla JS, raw WebGL 2, no libraries, no build step
- **Controls:** Drag, pinch or wheel to zoom, slider to compare old and new, "Reise starten" for a guided flight, "Abstände in 3D" for the distances between the targets
- **Other projects:** via the menu button at the top right
- **Details, sources and licences:** [blickpunkt-erde/README.md](blickpunkt-erde/README.md)

### Jungle Ride Rush

- **Play:** [wiegero.com/skate-rush](https://wiegero.com/skate-rush/), older games in the [archive](https://wiegero.com/archiv/)
- **Details:** [skate-rush/README.md](skate-rush/README.md)

### Jungle Ride / 3D Skate

- **Play:** [wiegero.com/skate-3d](https://wiegero.com/skate-3d/)
- **Stack:** Vanilla JS, local Three.js, Blender avatar and browser storage
- **Controls:** A/D or arrows move, Space or Up picks any trick including specials, E optionally times a perfect landing, P/Escape pauses
- **Mobile:** Touch arrows, TRICK, optional PRO and LAND buttons
- **Features:** Jungle, neon city and pyramids, precision platforms, rail grinding, combos, daily ghost and local leaderboard
- **Details and tests:** [skate-3d/README.md](skate-3d/README.md)

### Welcome to the Jungle / 2D Classic

The original side-scroller is preserved separately at `game.html`.

- **Play:** [wiegero.com/game.html](https://wiegero.com/game.html)
- **Stack:** Vanilla JS, CSS, anime.js, Supabase (online leaderboard)
- **Controls:** A/D move, Space jump, P pause, Enter restart
- **Mobile:** Slide-Joystick + Jump-Button
- **Features:** 3 Levels (Jungle, City, Nightpark), combo system, rail grinding, PWA support

### GymProgress Pro

Training tracker for periodized strength programs with double progression — plus a hybrid strength + running mode.

- **Open:** [wiegero.com/gym-tracker/](https://wiegero.com/gym-tracker/)
- **Stack:** Vanilla JS, Supabase (cloud sync), localStorage fallback
- **Features:** Classic 4-day upper/lower split **and** Hybrid mode (2 strength days + 3 runs), AMRAP tracking, auto weight progression, 12-week run plan with ACWR load monitoring, recovery check, supplements tracker

---

## Tech Stack

- Vanilla HTML / CSS / JavaScript (no bundler)
- WebGL 2 (Blickpunkt Erde), Three.js (Jungle Ride)
- [anime.js](https://animejs.com/) (Welcome to the Jungle)
- [Supabase](https://supabase.com/) (leaderboards + gym data)
- GitHub Pages (auto-deploy from `main`)

## Project Structure

```
MrTrewar.github.io/
├── index.html              # Homepage: Blickpunkt Erde (star map)
├── blickpunkt-erde/        # Its scripts, styles, pictures and tables
├── skate-rush/             # Jungle Ride Rush, the current 3D game
├── archiv/                 # Game archive (3D predecessor and 2D classic)
├── skate-3d/               # Jungle Ride 3D game, models and tests
├── game.html               # Preserved 2D classic (not a redirect)
├── js/                     # Game scripts (config, game, player, world, ui, effects, audio)
├── css/                    # Styles (2D game + shared board)
├── assets/                 # Sprites, backgrounds, sounds
├── gym-tracker/            # Training tracker SPA
└── CNAME                   # Custom domain (wiegero.com)
```

## Local Development

The homepage loads its tables with `fetch`, so serve the folder with any static file server:

```bash
npx serve .
```
