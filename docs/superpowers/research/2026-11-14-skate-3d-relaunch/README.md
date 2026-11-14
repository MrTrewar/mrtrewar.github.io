# Belege zum Relaunch von Jungle Ride (skate-3d)

Stand: 2026-11-14. Gehört zu `docs/superpowers/specs/2026-11-14-skate-3d-relaunch-design.md` und `docs/superpowers/plans/2026-11-14-skate-3d-relaunch.md`.

## Inhalt

| Ordner                                            | Inhalt                                                                                                           | Zustand                           |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `berichte/genre-und-game-feel.md`                 | 29 übertragbare Muster aus OlliOlli, Alto, Tony Hawk, Canabalt und anderen, mit Quellen                          | vollständig                       |
| `berichte/rendering-threejs.md`                   | three.js r180: Pixel-Pipeline, Kontur, Scroll-Raster, Toon-Licht, Animation, Mobil-Leistung, WebGPU-Urteil       | vollständig                       |
| `berichte/plattform-audio-leaderboard-recht.md`   | Ton, Haptik, Eingabe, PWA, Supabase-Rangliste, Teilen, Recht (keine Rechtsberatung), Statistik, Barrierefreiheit | vollständig                       |
| `lab-prototypen/balance/`                         | Messskripte für die Simulation und ihre Ergebnisse in `ergebnisse/`                                              | lauffähig                         |
| `lab-prototypen/perf/`                            | Zähler für Draw-Calls, Dreiecke und Shader im Browser                                                            | Vorlage, nur für Desktop gelaufen |
| `lab-prototypen/ui-audit/`                        | Messung von Schriftgrößen, Kontrast, Tastengrößen                                                                | Vorlage, Auswertung unvollständig |
| `lab-prototypen/capture.cjs`                      | Fährt das Spiel mit virtueller Uhr und speichert Screenshots                                                     | lauffähig                         |
| `lab-prototypen/render_side.py`                   | Rendert ein Blender-Modell von der Seite, ohne die Datei zu speichern                                            | lauffähig                         |
| `bilder/ist-*.jpg`                                | Zustand vor dem Relaunch                                                                                         |                                   |
| `bilder/figur-sprite-vs-3d-modell.png`            | Original-Sprite, Sprite in 64 Pixel Höhe, bisheriges 3D-Modell                                                   |                                   |
| `bilder/test-alter-hintergrund-als-fernebene.jpg` | Machbarkeitstest: alter Stadt-Hintergrund als gespiegelte Fernebene in 480×270                                   |                                   |

## Ausführen

```sh
# Balancing (aus dem Repo-Wurzelverzeichnis)
node docs/superpowers/research/2026-11-14-skate-3d-relaunch/lab-prototypen/balance/q1-score-economy.mjs
node docs/superpowers/research/2026-11-14-skate-3d-relaunch/lab-prototypen/balance/q2-q4-windows.mjs
node docs/superpowers/research/2026-11-14-skate-3d-relaunch/lab-prototypen/balance/q5-trick-luck.mjs
node docs/superpowers/research/2026-11-14-skate-3d-relaunch/lab-prototypen/balance/q6-rhythm.mjs
```

Die Browser-Skripte (`capture.cjs`, `perf/`, `ui-audit/`) erwarten das Spiel unter `http://127.0.0.1:4173/skate-3d/` (`node skate-3d/tools/serve.mjs`) und laden `playwright-core` über einen festen Pfad im npx-Cache dieses Rechners. Phase 0 des Plans ersetzt das durch eine eigene Dev-Abhängigkeit.

## Was nicht gemessen wurde

- Bildzeiten unter CPU-Drosselung und auf Handy-Bildgrößen (die Rohdaten für den Desktop liegen nicht im Repo).
- Shader-Hänger beim Weltwechsel: Die Zahl der nachkompilierten Programme ist gemessen (12 auf 29), die Dauer der einzelnen Hänger nicht verlässlich.
- Ein Look-Dev-Beweis der Art-Direction am laufenden Spiel. Er ist Phase 1 des Plans mit Freigabe durch den Nutzer.
- Echte Geräte. Alle Werte stammen aus Chrome ohne Fenster auf einem Mac mit M3.
