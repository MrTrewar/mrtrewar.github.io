# Jungle Ride (skate-3d): Relaunch-Umsetzungsplan

> **Für den ausführenden Agenten (Opus 5.5):** Lies zuerst die Spezifikation `docs/superpowers/specs/2026-11-14-skate-3d-relaunch-design.md` vollständig. Sie legt fest, was gebaut wird. Dieser Plan legt Reihenfolge, Abnahme und Freigaben fest. Arbeite Phase für Phase, hake Schritte ab (`- [x]`) und pflege die Stand-Tabelle am Ende jeder Sitzung.

**Ziel:** Aus dem zufallsgesteuerten Auto-Runner wird ein Skate-Spiel mit eigener Trickwahl, Flow-Tempo, lesbarer Pixel-Art und einer Figur, die dem Original-Sprite entspricht.

**Technik:** three.js r180 (lokal in `vendor/`), ES-Module ohne Build, Node 22 für Tests und Labor, Blender 5.2 ohne Fenster für Modell und Clips, GitHub Pages.

**Belege und Vorarbeit:** `docs/superpowers/research/2026-11-14-skate-3d-relaunch/`

- `berichte/` enthält drei Recherche-Berichte mit Quellen (Genre-Vorbilder, three.js-Rendering, Audio/PWA/Rangliste/Recht). Dort stehen Dateilisten, API-Signaturen und Fallen. Lies den jeweils passenden Bericht vor der Phase.
- `lab-prototypen/` enthält lauffähige Messskripte (Balancing) und halbfertige Vorlagen (Performance, UI-Audit, Screenshot-Fahrt). Die Balancing-Skripte laufen direkt. Die Browser-Skripte verweisen noch auf einen festen Pfad zu `playwright-core` und auf Port 4173.
- `bilder/` enthält den Ist-Zustand und den Vergleich Sprite gegen 3D-Modell.

---

## Stand

| Phase | Inhalt                                                  | Status | Freigabe                     |
| ----- | ------------------------------------------------------- | ------ | ---------------------------- |
| 0     | Fundament                                               | fertig, eine Abweichung (siehe Notizen) | keine |
| 1     | Render-Pipeline und Dschungel-Look                      | fertig, Gate A freigegeben 2026-11-21 (Rest-Ausgleich nach Phase 2 verschoben) | **Gate A: Stil**             |
| 2     | Figur v2                                                | offen  | **Gate B: Ähnlichkeit**      |
| 3     | Spielregeln v5, Kamera, Neustart                        | offen  | **Gate C: Spielgefühl**      |
| 4     | Oberfläche, Touch, Einstieg                             | offen  | keine                        |
| 5     | Strecke, Bausteine, Welten                              | offen  | keine                        |
| 6     | Ton                                                     | offen  | keine                        |
| 7     | Missionen, Tagesline, Teilen, PWA, Rechtliches          | offen  | **Gate D: Veröffentlichung** |
| 8     | Optional: Nightpark, Gamepad, Assist, Rangliste Stufe 2 | offen  | keine                        |
| 9     | Feinschliff und Auslieferung                            | offen  | keine                        |

**Gate A freigegeben (2026-11-21, Nutzer):** Die Stilrichtung stimmt. Die beruhigte Fernebene bleibt; `?backdrop=off` darf als Testoption bleiben. Weiter mit Phase 2, dabei den Rest-Ausgleich beim gerasterten Scroll mit dem Figur-Ziel bauen.

**Notizen der Sitzung (2026-11-21, Phase 1, angehalten vor Gate A):**

- Fertig: Phase 1 bis auf den Rest-Ausgleich beim Scroll, neun lokale Commits auf `feat/skate-3d-relaunch` (WIP-Stand vom 14.11. gesichert, dann ein Schritt pro Commit), nicht gepusht.
- **Grind-Abweichung geklärt:** Die Regeln waren unverändert. Der Lauf-Seed wird beim Start aus `Math.random` gezogen, und three.js zieht für jede Objekt-UUID ebenfalls aus `Math.random`. Phase 1 baut vor dem ersten Lauf andere Objekte, also bekam die Aufnahme mit Seed 7 eine andere Strecke (Lauf-Seed 1926907587 statt 3892833116, daher „+587 / 2/3 PRO" statt „+467 / 1/3 PRO"). Lösung: `?seed=<zahl>` (`app/query-options.mjs`), das Capture-Werkzeug setzt standardmäßig 3892833116. `tools/sim-golden.test.mjs` sichert den Simulationszustand von 76c9a0c (45-s-Fahrt mit festem Bot). Alle Vorher-Nachher-Aufnahmen haben jetzt identische Spielzustände.
- **Sichtbreite:** höchstens 44 Einheiten und nie breiter als der alte Start-Zoom (`legacyStartWidth`), die breiteste ganzzahlige Stufe gewinnt. Ergebnis: 1440×900 30 Einheiten (Figur 152 statt 136 CSS-px, bei Verhältnis 1 und 2), 844×390 26,4/35,1/31,6 Einheiten bei Verhältnis 1/2/3 (Figur 101/76/85 statt 74 px), 390×844 24,4 (51 statt 37 px). Abweichung: Spezifikation 5 nennt 34 bis 46 Einheiten; mit ganzzahliger Skalierung und 16 Texeln pro Einheit gibt es bei 1440 px Breite nur 45 oder 30, und 45 würde die Figur verkleinern. Die endgültige Kamera kommt in Phase 3.
- **Rest-Ausgleich verschoben:** Eine CSS-Verschiebung der ganzen Leinwand ließe alles Bildfeste (Figur, Sonne, Nebel, Vordergrund) um bis zu ein halbes Spiel-Pixel zittern. Richtig wäre die Spielebene in einem eigenen Ziel, um den Rest verschoben und in Geräteauflösung zusammengesetzt; dafür muss die Figur aus der Spielebene heraus. Das passiert in Phase 2 ohnehin (`render/rider-sprite.mjs`), deshalb dort. Flimmern gibt es schon jetzt nicht: `tools/capture/rail-flicker.mjs` misst in 120 Bildern an Rails eine einzige Dicke (1440×900: 9 px in 56.030 Spalten; 844×390 bei Verhältnis 3: 15 px in 99.319 Spalten; vorher mit derselben Farbschwelle 2/4/6 px gemischt, 8 % abweichend; nur grob vergleichbar, weil die alten Rails anders gefärbt sind). Belege in `research/…/gate-a/rails-120-*.json`.
- **Abweichungen:** Kacheln entstehen zur Laufzeit (`render/tile-patterns.mjs`, `tiled-pool.mjs`) statt in `tools/art/tiles.mjs`, weil sie dann ohne Bilddateien und mit Test auskommen. `side-camera.mjs` hat schon das Folge-Band (eigentlich Phase 3), weil der Vorhalt bei festem Zoom sonst die Figur bei weitem Lenken aus dem Bild schiebt. ACES bleibt aus: Die Paletten sind fertige sRGB-Farben auf unbeleuchteten Materialien, ACES macht aus #f0dc9a ein #cfc593; die Kurve bleibt im Shader für später. Reduzierte Bewegung ist eine interne Einstellung (`app/settings.mjs`, Vorgabe `prefers-reduced-motion`), der Schalter kommt in Phase 4.
- Fernebene neu: weichgezeichnet, drei nahe Himmelstöne, überblendete statt gespiegelter Naht (die Spiegelnaht machte aus Farnen „Gesichter"). Himmel mit neun Bändern, Sonne unter dem Score-Panel (42 % von oben, 62 % von links). `?backdrop=off` zeigt nur den gezeichneten Himmel. Lichthöfe (Pilze, Glühwürmchen) als ein additives `InstancedMesh`.
- **Abnahme:** 116 Node-Tests grün (1 todo aus Phase 3), `side-browser.test.cjs` (jetzt mit Kontextverlust-Prüfung und Draw-Call-Grenze) und `homepage-browser.test.cjs` laufen durch. Perf Dschungel auf allen drei Größen und beiden Drosselungen: 64/66 Draw-Calls (Median/Max), 7.157/7.629 Dreiecke, CPU p95 höchstens 1,3 ms bei ×4, 0 Shader-Links im Spiel, Speicher +0,9 MB/min: im Budget. Neonstadt (bis 147 Calls, 60.302 Dreiecke) und Ägypten (bis 116 Calls) liegen darüber; das sind die Altwelten aus Phase 5, nicht umgebaut. Die Einzelspitze von 264 ms ließ sich nicht wiederholen (Maximum diesmal 9,7 ms bei Desktop ×1, 27 ms bei ×4); sie war ein einzelnes Bild, vermutlich GC oder Kompilieren des Treibers, und liegt außerhalb von p95. Bericht: `research/…/gate-a/perf-phase1.md`.
- **Offen für Gate A:** Bei 844×390 mit Verhältnis 1 (nur Sicht 12 Einheiten hoch) und auch bei Verhältnis 3 fliegt die Figur im Sprung unter das Score-Panel; das war vorher ebenso, das Panel wird in Phase 4 kleiner. Mit `backdrop=off` ist das helle Horizontband heller als die Spielebene und die Sonne verschwindet darin; wenn der Nutzer den reinen Himmel will, muss der Horizont dunkler werden.
- Gate-A-Belege: `research/2026-11-14-skate-3d-relaunch/gate-a/` (01–06 die sechs Paare, 07–08 Hochformat, 09–11 Fernebene gegen reinen Himmel, 12–14 Pixelverhältnis 2 und 3).
- Als Nächstes: Gate A vorlegen. Nach Freigabe Phase 2, dabei den Rest-Ausgleich mit dem Figur-Ziel bauen.

**Notizen der Sitzung 2026-11-14 (Phase 0):**

- Fertig: Zweig `feat/skate-3d-relaunch` mit zehn lokalen Commits, nicht gepusht. Werkzeuge `tools/capture/` (Screenshots, Pixelvergleich, Stil-Fingerabdruck), `tools/lab/`, `tools/perf/`, `HOST` in `serve.mjs`. Ausgangswerte in `research/…/baseline.md`. `game.js` zerlegt, Texte in `i18n/`, `style.css` in `style/` aufgeteilt (101 tote Deklarationen entfernt). `CLAUDE.md` ergänzt.
- Abnahme: 89 von 89 Node-Tests grün, `side-browser.test.cjs` und `homepage-browser.test.cjs` laufen durch. Die 54 Aufnahmen und der Fingerabdruck (8 Bildgrößen × 6 Zustände) sind identisch, mit Ausnahme der beabsichtigten Umlaut-Korrekturen. Der CSS-Schritt allein ist exakt bildgleich.
- **Abweichung:** `index.html` hat 432 Zeilen (vorher 145), weil der Prettier-Hook jedes Attribut auf eine eigene Zeile setzt. Vorschlag: In Phase 4 entstehen Ergebniskarte und Hilfe ohnehin neu, sie werden dann als Vorlagen aus `ui/` erzeugt. Alternativ jetzt schon den Hilfe-Dialog in `ui/help.mjs` bauen.
- Ausgangszahlen der Spezifikation sind teils veraltet (Überleben 83/22/9 s statt 87/25/9 s, Trick-Abbrüche 26,5 % statt 29 %), Details in `baseline.md`. Die Ziele bleiben gleich.
- Bewusst noch nicht nach `i18n/` verschoben: Trick-, Welt- und Board-Namen in `simulation.mjs`, `levels.mjs` und `progress.mjs`, weil Phase 3 und 5 diese Module neu schreiben.
- Hinweis: Der Prettier-Hook formatiert jede mit Write/Edit berührte Datei. Kleine Änderungen an dichten Altdateien deshalb per Skript (siehe `CLAUDE.md`).
- Als Nächstes: Phase 1 (Render-Pipeline und Dschungel-Look), danach Gate A.

---

## Arbeitsregeln

1. **Zweig:** `feat/skate-3d-relaunch`, von `main` abgezweigt. `main` ist die Live-Seite (GitHub Pages) und wird nur über einen Pull Request geändert. Kein Force-Push.
2. **Commits:** Conventional Commits, ein logischer Schritt pro Commit, die Nachricht nennt den Grund. Vor jedem Commit: Tests ausführen und den Diff ansehen. Commit und Push erst, wenn der Nutzer es für die Sitzung erlaubt hat.
3. **Code-Regeln des Nutzers:** Dateien unter 300 Zeilen, `const` vor `let`, sprechende Namen, kein `console.log` im Produktivcode, keine festen Texte außerhalb von `i18n/`, frühe Rückgaben, eine Klasse pro Datei, Importe gruppiert. Keine Geheimnisse im Code.
4. **Tests zuerst** für alles in `sim/` und `meta/`. Verhalten prüfen, nicht die Umsetzung. Bestehende Tests anpassen oder ersetzen und im Commit begründen, nie stumm löschen.
5. **Hinsehen:** Nach jeder sichtbaren Änderung Screenshots mit dem Capture-Werkzeug erzeugen und als Bild ansehen (1440×900, 844×390, 390×844). „Sieht richtig aus" gilt erst nach dem Ansehen.
6. **Nicht anfassen:** `gym-tracker/`, `board.html`, das 2D-Spiel (`js/`, `css/`, `game.html`), bestehende Supabase-Daten.
7. **Freigaben:** An einem Gate anhalten, dem Nutzer die genannten Belege zeigen und auf seine Antwort warten. Ohne Freigabe nicht in die nächste Phase.
8. **Sitzungsende:** Stand-Tabelle und Notizen aktualisieren, offene Arbeit committen (bei Bedarf als `chore: wip …`), damit die nächste Sitzung ohne Vorwissen weiterarbeiten kann.
9. **Subagenten** nur für klar abgegrenzte Recherche oder Messungen, nacheinander, nicht parallel auf denselben Dateien.
10. `CLAUDE.md` am Ende jeder Phase ergänzen (was sich geändert hat, welche Werte, wie getestet).

---

## Phase 0: Fundament

**Ziel:** Werkzeuge im Repo, Ausgangswerte festgehalten, `game.js` zerlegt. Das Spiel verhält sich danach exakt wie vorher.

- [x] Zweig anlegen. `skate-3d/tools/package.json` mit `playwright-core` als Dev-Abhängigkeit (`node_modules/` ist bereits ignoriert). Chrome liegt unter `/Applications/Google Chrome.app`.
- [x] `tools/capture/`: Aus `lab-prototypen/capture.cjs` ein Werkzeug machen. Aufruf `node skate-3d/tools/capture/run.mjs --out <ordner> [--world jungle|city|egypt] [--state start|air|grind|crash|end]`, liefert feste Zustände per virtueller Uhr für die drei Bildgrößen.
- [x] `tools/lab/`: Die Balancing-Prototypen übernehmen und aufräumen (relative Importe, ein Einstieg `node skate-3d/tools/lab/report.mjs`, Ausgabe als Markdown-Tabelle). Die Kennzahlen aus Abschnitt 11 der Spezifikation als Datei `tools/lab/targets.mjs` ablegen.
- [x] `tools/perf/`: Aus `lab-prototypen/perf/` einen Zähler für Draw-Calls, Dreiecke, Shader-Kompilierungen und Bildzeiten bauen (`node skate-3d/tools/perf/run.mjs`, ohne sichtbares Fenster).
- [x] `serve.mjs` um `HOST` erweitern (Vorgabe `127.0.0.1`), damit ein Handy im selben WLAN testen kann.
- [x] Ausgangswerte messen und als `docs/superpowers/research/2026-11-14-skate-3d-relaunch/baseline.md` ablegen (Labor, Performance, neun Screenshots).
- [x] `game.js` in Module nach Abschnitt 13 der Spezifikation zerlegen (`app/`, `render/`, `ui/`, `input/`), ohne Verhalten zu ändern. Alle sichtbaren Texte nach `i18n/strings.de.mjs`, dabei „ae/oe/ue" durch Umlaute ersetzen. `style.css` in vier Dateien teilen und tote Überschreibungen entfernen.
- [x] `CLAUDE.md`: Abschnitt „Sub-Project: Jungle Ride 3D (`skate-3d/`)" mit Aufbau, Befehlen und Verweis auf Spezifikation und Plan.

**Abnahme:** `node --test skate-3d/tools/*.test.mjs` grün (80 Tests oder mehr). Der Browser-Test `side-browser.test.cjs` läuft durch. Screenshots vor und nach dem Zerlegen sind bildgleich (Pixelvergleich, Abweichung 0 bei festen Zuständen). Keine Datei über 300 Zeilen.

**Auslieferung:** darf nach `main`, weil sich nichts sichtbar ändert.

---

## Phase 1: Render-Pipeline und Dschungel-Look

**Ziel:** Der Dschungel sieht aus wie in Abschnitt 6 beschrieben und läuft im Budget aus Abschnitt 7. Regeln und Figur bleiben vorerst wie sie sind. Vorher lesen: `berichte/rendering-threejs.md`.

- [x] `render/pixel-grid.mjs`: ganzzahlige Skalierung (Geräte-Pixel pro Spiel-Pixel), Canvas-Größe daraus ableiten. Test: für zehn Bildgrößen ist das Verhältnis ganzzahlig.
- [ ] Gerasterter Scroll: Welt-Scroll auf ganze Spiel-Pixel runden, Rest als Verschiebung der Ebene ausgleichen. Parallaxe-Ebenen runden für sich. Vorher-Nachher an dünnen Rails prüfen. **Teilweise:** Runden und 120-Bild-Prüfung erledigt, der Rest-Ausgleich ist auf Phase 2 verschoben (siehe Notizen).
- [x] Kamera vorläufig auf festen Zoom stellen (Sichtbreite höchstens 44), damit die Figur groß bleibt. Die endgültige Kamera kommt in Phase 3.
- [x] `render/post-pass.mjs`: ein Ziel mit Tiefentextur, ein Vollbild-Shader mit Kontur aus Tiefenkanten (nur Spielebene und Figur: Kulisse zeichnen, Tiefe löschen, Spielebene zeichnen), ACES und sRGB im Shader, Raster nur für Verläufe. Auf iOS `highp` für die Sampler.
- [x] Schattenkarte entfernen. Licht der Kulisse einbacken. Schattenfleck unter der Figur (schrumpft mit der Höhe, verschwindet über Lücken).
- [x] (abweichend: zur Laufzeit in `render/tile-patterns.mjs`) `tools/art/tiles.mjs`: gezeichnete 16×16-Kacheln je Material mit höchstens drei Tönen, 16 Texel pro Welteinheit, Wiederholung statt Streckung.
- [x] Himmel als Verlauf mit Bändern und Sonne. `tools/art/backdrop.mjs` verarbeitet `assets/images/backgrounds/level1_bg.jpg` zur Fernebene (herunterrechnen, Palette reduzieren, spiegeln, Wasserzeichen abschneiden) und legt das Ergebnis unter `skate-3d/assets/backdrops/` ab.
- [x] Dschungel nach Palette und Diorama-Regel umbauen: Silhouetten-Ebenen, dunkle kühle Deko-Ruinen, helle Spielebene mit Kantenlinie, leuchtende Rails, Fluss mit Nebel als Boden, Vordergrund nur an den Rändern, lila Pilze als Akzent.
- [x] Partikel und Lichthöfe als je ein `InstancedMesh`, Flächen-Meshes aus einem Pool, Shader beim Laden vorkompilieren.
- [x] Bewegung: Blätter in Schritten, Wasserfall in ganzen Texeln, Glühwürmchen. Schalter für reduzierte Bewegung.
- [x] Bei Kontextverlust pausieren und nach Wiederherstellung weiterspielen.

**Abnahme:** Budget aus Abschnitt 7 eingehalten (`tools/perf/run.mjs`). Auf den Screenshots sind Landeflächen und Figur das Erste, was das Auge findet; die Deko-Ruinen können nicht mehr mit Plattformen verwechselt werden. Kein Flimmern an Rails in einer aufgezeichneten Bildfolge von 120 Bildern. Tests grün.

**Gate A (Stil):** Dem Nutzer vorlegen: sechs Vorher-Nachher-Paare (Start, Flug, Grind, je Desktop und Handy quer) und die lokale Adresse zum Selbstspielen. Fragen: Stimmt die Richtung? Ist die alte Fernebene gewünscht oder lieber ein rein gezeichneter Himmel?

---

## Phase 2: Figur v2

**Ziel:** Die Figur sieht aus wie das Original-Sprite. Abschnitt 8 der Spezifikation ist verbindlich.

- [ ] `tools/art/likeness-sheet`: rendert Modellposen in 64 Pixel Höhe neben `player_body_idle.png`, `player_body_pushing.png` und `player_body_jumping.png` (Vorlage: `lab-prototypen/render_side.py`, öffnet die Blend-Datei nur lesend).
- [ ] `blender/create_rider_v2.py`: neues Modell aus organischen Formen, Textur 128×128 in der gemessenen Sprite-Palette, Skelett mit rund 17 Knochen. Aufruf `blender --background --python skate-3d/blender/create_rider_v2.py`. Ausgabe `assets/rider-v2.glb`. Das alte Modell und sein Skript bleiben liegen.
- [ ] In Schleife arbeiten: rendern, Vergleichsblatt ansehen, Proportionen und Textur nachstellen. Höchstens drei Runden vor dem Gate.
- [ ] Clips backen: Rollen, Pushen, Hocke, Absprung, Flug, Landung, Bail, Bremsen, vier Grind-Posen. `rider/clips.mjs` mit `AnimationMixer`, Überblendungen, Wiedergabe in 12 Schritten pro Sekunde.
- [ ] `rider/trick-layer.mjs`: Die Posen aus `trick-pose.mjs` als Schicht über den Clips, vorerst mit den bisherigen 19 Tricks.
- [ ] `render/rider-sprite.mjs`: Figur und Brett in ein Ziel von 96×96 Texeln zeichnen, als gerastertes Rechteck in die Welt setzen, Kontur im Sprite-Raum, Toon-Stufen mit Licht von oben links wie im Sprite.
- [ ] Stauchen und Strecken um den Brettkontakt bei Landung und Absprung (zwei bis vier Bilder).
- [ ] Brett nach `skateboard.png`: orange, dunkle Kontur, weiße Rollen mit blauer Nabe. Deckfarben bleiben wählbar.
- [ ] `tools/avatar.test.mjs` auf das neue Modell umstellen (Knochen, Clips, Teile).

**Abnahme:** Höchstens 6 Draw-Calls für die Figur. Figurhöhe 48 bis 64 Spiel-Pixel. Alle Clips laufen ohne Sprünge ineinander. Tests grün.

**Gate B (Ähnlichkeit):** Dem Nutzer das Vergleichsblatt und drei Spielszenen zeigen. Nur er kann beurteilen, ob er sich wiedererkennt. Bei „nein": konkrete Punkte erfragen (Kopf, Bart, Statur, Farben) und eine weitere Runde. Nach drei erfolglosen Runden den Ausweichweg aus Abschnitt 8 anbieten.

---

## Phase 3: Spielregeln v5, Kamera, Neustart

**Ziel:** Abschnitte 3 und 5 der Spezifikation. Der größte Hebel für den Spielspaß. Vorher lesen: `berichte/genre-und-game-feel.md`.

- [ ] `sim/` aufteilen (`run`, `physics`, `tricks`, `trick-names`, `scoring`, `flow`, `constants`). Regelversion `ride-v5`, neue Speicherschlüssel, Übernahme freigeschalteter Boardfarben mit Test.
- [ ] Bewegung: Weltposition statt `run.x`, Grundtempo je Etappe, Pushen und Bremsen mit Trägheit, neue Sprungwerte. Tests für Coyote-Zeit und Sprungpuffer bleiben.
- [ ] Tricks: Halten und Loslassen für Flip, Spin und Grab, Einrasten, Varianten über die Richtung, gleichzeitige Familien. Tests je Regel, darunter: kurzes versehentliches Halten bleibt folgenlos.
- [ ] `trick-names.mjs`: Tabelle Kombination zu Name. Test: alle 19 alten Namen sind erreichbar.
- [ ] Landung: PERFECT, CLEAN, SKETCHY, BAIL nach Abschnitt 3.4. Bail bremst, tötet nicht.
- [ ] Grinds: Typ über die Richtung, Punkte und Flow pro Sekunde, blinkendes Rail-Ende.
- [ ] Combo mit Gliedern, Wiederholungsabschlag, Ring von 1,0 s, Flow-Leiste mit Stufen und SPECIAL.
- [ ] Generator vorläufig anpassen: Lücken-Regel aus Abschnitt 4.2 mit den bisherigen Motiven, damit v5 spielbar ist. Die Chunk-Bibliothek kommt in Phase 5.
- [ ] `sim/replay.mjs`: Eingabeprotokoll (Tick, Aktion, an oder aus) aufzeichnen und abspielen. Test: gleicher Seed und gleiches Protokoll ergeben denselben Endzustand. Im zustandsrelevanten Code nur Grundrechenarten und `Math.sqrt`.
- [ ] Kamera: fester Zoom je Gerät, Vorhalt von 30 % auf 22 %, vertikales Einrasten bei der Landung. `side-camera.test.mjs` anpassen.
- [ ] Sturz in 0,9 s, Ergebniskarte fährt ein, Neustart ab 0,4 s per Leertaste, Enter oder Tippen. Namensfeld fängt nur bei Fokus Tasten. Browser-Test: Sturz bis nächster Lauf höchstens 1,5 s; „R" im Namensfeld startet nichts.
- [ ] Saft: Treffer-Stopp von zwei bis vier Bildern bei PERFECT, Landestaub, Geschwindigkeitslinien ab Fire, aufsteigende Punkte neben der Figur, Brettspur.
- [ ] Labor: Bots für Halten, Loslassen und Pushen. `tools/lab/report.mjs` prüft die Zielwerte aus Abschnitt 11.
- [ ] Vorläufige Bedienhilfe im Startbildschirm (drei Zeilen), damit Gate C ohne Erklärung spielbar ist.

**Abnahme:** Alle Zielwerte aus Abschnitt 11 erreicht, soweit sie nicht von Phase 5 abhängen (Grindlänge, Flugzeitanteil). Kein unverschuldeter Trick-Abbruch im Labor. Tests grün.

**Gate C (Spielgefühl):** Der Nutzer spielt zehn Minuten am Rechner und am Handy. Fragen: Fühlt sich Pushen und Bremsen besser an als der freie Versatz? Ist Halten und Loslassen verständlich? Ist das Tempo richtig? Werte danach im Labor nachstellen. Bei Ablehnung von Pushen und Bremsen: freien Versatz mit halbierter Wirkung als Alternative einbauen und erneut vorlegen.

**Auslieferung:** Phasen 3 bis 5 gehen gemeinsam nach `main`, weil Regeln, Oberfläche und Strecke zusammengehören.

---

## Phase 4: Oberfläche, Touch, Einstieg

**Ziel:** Abschnitt 10 der Spezifikation. Vorlage für Messungen: `lab-prototypen/ui-audit/`.

- [ ] `style/tokens.css`: Abstände, Schriftgrößen (Minimum 12 px), Farben je Welt. Zwei freie Schriften als `woff2` selbst hosten, Lizenzdateien nach `vendor/`.
- [ ] Anzeige im Spiel neu: Score und Etappe oben links, Flow-Leiste unten links, Combo und Trickname an der Figur, Etappenlinie oben. Alte Elemente entfernen.
- [ ] `input/actions.mjs` als gemeinsame Tabelle, `keyboard.mjs` mit Umbelegung, `touch.mjs` mit fünf Tasten (Größen nach Abschnitt 10), sichere Ränder, Schutz gegen die iOS-Randgeste für Berührungen nahe am Rand.
- [ ] Hochformat als Handheld-Layout, Querformat mit Tasten in den Ecken, einmaliger Hinweis auf Querformat.
- [ ] `ui/tutorial.mjs`: „Erste Line" mit fester Chunk-Folge und Tastensymbolen über der Figur. Wird nach dem ersten Abschluss nicht mehr gezeigt, bleibt im Menü abrufbar.
- [ ] Ergebniskarte nach Abschnitt 10, passt ohne Scrollen auf 844×390.
- [ ] Hilfe auf eine Bildschirmseite kürzen. Pause mit 3-2-1 beim Fortsetzen. Einstellungen: Ton, Vibration, reduzierte Bewegung, Tastenbelegung, Assist.
- [ ] `tools/ui/audit.mjs`: misst Schriftgrößen, Kontrast und Tastengrößen in allen Zuständen.

**Abnahme:** Kein Text unter 12 px, Kontrast mindestens 4,5 zu 1, alle Touch-Tasten mindestens 64×64 px mit 12 px Abstand, kein Bedienelement unter dem sichtbaren Bereich bei 844×390 und 390×844. Die Anzeige verdeckt nie den Bereich vor der Figur. Dialoge sind per Tastatur bedienbar.

---

## Phase 5: Strecke, Bausteine, Welten

**Ziel:** Abschnitt 4 und die beiden übrigen Welten aus Abschnitt 6.

- [ ] Simulation: Flächen mit Start- und Endhöhe (Kicker, Gefälle), Bröckelplatte, Pilz, fahrende Fläche, niedriges Hindernis, Beats, Kassette, Streckenposten. Je Baustein Tests.
- [ ] `sim/chunks/`: 30 bis 40 Chunks mit Metadaten, davon je Welt mindestens ein Signatur-Chunk. Sequenzer mit Dramaturgie, Tor-Chunk am Etappenende.
- [ ] Prüfer `tools/lab/validate-course.mjs`: Garantien aus Abschnitt 4.2 über 200 Seeds und sechs Etappen. Läuft als Test mit.
- [ ] Etappen statt Punkteschwellen: `levels.mjs` und `level-transition.mjs` ersetzen, Übergang durch das Tor mit Pixel-Auflöser, Remix-Varianten ab der vierten Etappe.
- [ ] Neon District nach Palette: Fernebene aus `level2_bg.jpg` (Mond und große Schilder als eigene Sprites), Regen, nasse Straße mit Spiegelungen, Hochbahn, lesbare Zeichen-Schilder statt verwaschener Schrift.
- [ ] Pharaoh Dunes nach Palette: Abendhimmel mit großer Sonne, Pyramiden als Silhouetten, sonnenhelle Spielebene mit Türkis, Dünen und Sandfahnen.
- [ ] Darstellung aller neuen Bausteine in der Formensprache der Welt. Sturz-Effekt je Boden (Wasser, Straße, Sand).

**Abnahme:** Prüfer grün. Labor: Flugzeitanteil 40 bis 50 %, Grinds 2 bis 4 s, alle Zielwerte aus Abschnitt 11. Budget aus Abschnitt 7 in allen drei Welten. Screenshots aller Welten angesehen.

---

## Phase 6: Ton

**Ziel:** Abschnitt 9. Vorher lesen: Abschnitte 1 und 2 in `berichte/plattform-audio-leaderboard-recht.md`.

- [ ] ZzFX nach `vendor/` mit Lizenz. `audio/sfx.mjs` mit allen Effekten, Lautstärken getrennt für Effekte und Musik.
- [ ] `audio/sequencer.mjs` mit Vorausplanung, vier Stimmen, Wechsel zum Takt. Je Welt ein Stück in `audio/songs/`.
- [ ] Kopplung an Flow-Stufe und SPECIAL, Filter für das Kopfhörer-Motiv.
- [ ] iOS: Start in der Geste, Wiederaufnahme nach Unterbrechung, Pause bei verstecktem Tab.
- [ ] Vibration auf Android, abschaltbar.

**Abnahme:** Kein Ton ohne vorherige Nutzergeste. Kein hängender Ton nach Pause, Tabwechsel oder Sturz. Der Sequenzer bleibt über fünf Minuten im Takt (Test gegen `currentTime`). Der Nutzer hört Probe.

---

## Phase 7: Missionen, Tagesline, Teilen, PWA, Rechtliches

**Ziel:** Abschnitt 12. Vorher lesen: Abschnitte 4 bis 8 im Plattform-Bericht.

- [ ] `meta/missions.mjs`: Missionssätze als Daten, drei aktiv, Sponsor-Level, Freischaltungen. Tests.
- [ ] Tagesline mit Ghost aus dem Eingabeprotokoll. Countdown bis zum nächsten Tag.
- [ ] `meta/share.mjs`: Textzeile, Bildkarte, Kette der Ausweichwege. `og:image` und Metadaten.
- [ ] Manifest und Service Worker nur für `/skate-3d/`, Cache-Präfix `jr-`, Update-Hinweis außerhalb eines Laufs. Die übrigen Unterseiten dürfen nicht betroffen sein (Test: Gym-Tracker und Board laden wie zuvor).
- [ ] Seiten für Impressum und Datenschutz anlegen. Inhalte liefert der Nutzer. Platzhalter klar als solche kennzeichnen und nicht veröffentlichen.
- [ ] Rangliste Stufe 1, erst wenn die beiden Seiten stehen: SQL für `jr_scores` mit Zeilenschutz und Grenzen als Datei bereitstellen (der Nutzer führt sie selbst im Supabase-Editor aus), `meta/leaderboard.mjs` mit dem veröffentlichbaren Schlüssel. Kein Geheimschlüssel im Client.

**Abnahme:** Tests grün. Offline-Start nach einmaligem Laden funktioniert. Teilen funktioniert in Safari, Chrome und Firefox (jeweils der passende Ausweichweg).

**Gate D (Veröffentlichung):** Der Nutzer bestätigt Impressum und Datenschutztext, führt das SQL aus und entscheidet über Rangliste und Statistik.

---

## Phase 8 (optional)

- [ ] Nightpark als vierte Welt nach `level3_bg.jpg`: Skatepark bei Dämmerung, Palmen-Silhouetten, Lichterketten, Graffiti, Quarterpipes als Kicker.
- [ ] Gamepad mit Vibration.
- [ ] Assist-Modus mit eigener Liste.
- [ ] Rangliste Stufe 2: Wiederholungsprüfung in einer Edge Function. Vorher Zustands-Hashes zwischen Node, Safari und Firefox vergleichen.
- [ ] GoatCounter, nur nach Zustimmung.

---

## Phase 9: Feinschliff und Auslieferung

- [ ] Test auf echten Geräten (iPhone in Safari, ein Android-Gerät): Bildrate, Ton, Touch, Drehen, Startbildschirm-App.
- [ ] Labor und Performance erneut messen, mit `baseline.md` vergleichen, Ergebnis als `ergebnis.md` daneben ablegen.
- [ ] `README.md` des Spiels neu schreiben (kurz, mit Umlauten), `CLAUDE.md` abschließen.
- [ ] Pull Request nach `main` mit Vorher-Nachher-Bildern. Nach dem Zusammenführen die Live-Seite prüfen.

---

## Was nur der Nutzer beisteuern kann

- Freigaben an den vier Gates.
- Urteil, ob die Figur ihm ähnlich sieht.
- Entscheidungen aus Abschnitt 15 der Spezifikation.
- Angaben für Impressum und Datenschutz, Ausführen des SQL in Supabase.
- Probespielen und Probehören auf dem eigenen Handy.
- Optional: weitere Hintergrundbilder im Stil der alten drei.

## Werkzeuge

| Werkzeug                           | Stand                                     | Wofür                                            |
| ---------------------------------- | ----------------------------------------- | ------------------------------------------------ |
| Blender 5.2.3                      | installiert (`/opt/homebrew/bin/blender`) | Modell, Skelett, Clips, Vergleichsblatt          |
| Node 22, Chrome, ImageMagick, `gh` | installiert                               | Tests, Labor, Bildverarbeitung, Pull Requests    |
| `playwright-core`                  | installiert Opus in Phase 0               | Screenshots, Messungen                           |
| `ffmpeg`                           | fehlt, optional (`brew install ffmpeg`)   | Tonumwandlung, kurze Spielclips für die Vorschau |
| Aseprite oder LibreSprite          | fehlt, optional                           | Texturen oder Sprites von Hand nachbessern       |

---

## Startauftrag für Opus 5.5

```
Lies docs/superpowers/specs/2026-11-14-skate-3d-relaunch-design.md und
docs/superpowers/plans/2026-11-14-skate-3d-relaunch.md vollständig.
Arbeite die nächste offene Phase laut Stand-Tabelle ab und halte dich an die
Arbeitsregeln im Plan. Halte an jedem Gate an und zeig mir die Belege.
Aktualisiere am Ende die Stand-Tabelle und die Notizen.
```
