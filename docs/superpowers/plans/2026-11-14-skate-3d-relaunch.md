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
| 2     | Figur v2                                                | fertig, Gate B freigegeben 2026-11-22 (Runde 4) | **Gate B: Ähnlichkeit**      |
| 3     | Spielregeln v5, Kamera, Neustart                        | fertig, Gate C freigegeben 2026-11-22 (3. Vorlage) | **Gate C: Spielgefühl**      |
| 3b    | Engel-Modus (nach dem Sturz, Spezifikation 16)          | fertig, Gate E freigegeben 2026-11-22 | **Gate E: Engel-Modus** |
| 4     | Oberfläche, Touch, Einstieg                             | fertig (Teil 1 und Teil 2, 2026-11-22) | keine |
| 5     | Strecke, Bausteine, Welten                              | fertig (Teil 1 und Teil 2, 2026-11-22) | keine                        |
| 6     | Ton                                                     | offen  | keine                        |
| 7     | Missionen, Tagesline, Teilen, PWA, Rechtliches          | offen  | **Gate D: Veröffentlichung** |
| 8     | Optional: Nightpark, Gamepad, Assist, Rangliste Stufe 2 | offen  | keine                        |
| 9     | Feinschliff und Auslieferung                            | offen  | keine                        |

**Phase 5 fertig (2026-11-22).** Teil 1: Bausteine, Chunk-Bibliothek, Prüfer, Etappen mit Tor, Dschungel-Darstellung. Teil 2: Trick-Balance (SPECIAL wieder erreichbar, Tempo ohne Tricks ≤ 85 %), Neon District und Pharaoh Dunes nach Palette, Sturz je Boden, Altwelten entfernt. Notizen im Abschnitt Phase 5.

**Gate E freigegeben (2026-11-22, Nutzer).** Urteil wörtlich: „passt“. Der Engel-Modus bleibt so; offene Punkte (eigene Töne, Feinschliff der Figur) wandern in Phase 6 bzw. 9, die Engel-Anzeige wird in Phase 4 an das neue HUD angeglichen. Weiter mit Phase 4.

**Gate C freigegeben (2026-11-22, Nutzer, 3. Vorlage).** Freie Bewegung, Tempo und Pflicht-Eingaben bleiben so. σ 80 (267 s statt 60–150 s) bleibt vorerst; offen für Phase 9 (Feinschliff, erneut im Labor messen).

**Entscheidungen des Nutzers zum Engel-Modus (2026-11-22).** Neue Idee, wörtlich: „wenn man stirbt dann wird das spiel zu einem Spiel werden, wo man ein Engel ist, die gleiche Figur, aber man mit seinen Armen wie mit Flügeln schlägt und man fliegt und dann geht das Spiel in die Vertikale und man fliegt nach oben und dann wird das zu so einem Jetfighter-Spiel, also wo man so dauerhaft schießt und Sachen zerstören muss.“ Festgelegt: (1) Ende „endlos bis Treffer“: Der Engel-Abschnitt läuft, bis die Figur getroffen wird; danach Ergebniskarte, Skate- und Engel-Punkte zählen zusammen. (2) Häufigkeit: einmal pro Lauf; weil der Engel-Abschnitt den Lauf beendet, kommt er nach jedem Sturz genau einmal. (3) Lesart des Advisors: Damit „Sturz bis nächster Lauf ≤ 1,5 s“ (Leitsatz 5) erhalten bleibt, lässt sich der Engel-Abschnitt im Übergang per Leertaste, Enter oder Tippen überspringen; dann kommt sofort die Ergebniskarte und der schnelle Neustart wie bisher. Der Übergang zeigt diese Möglichkeit als Text an (aus `i18n/`). Entwurf: Spezifikation Abschnitt 16, Umsetzung: Phase 3b, Freigabe: Gate E.

**Gate C, 2. Vorlage, nicht freigegeben (2026-11-22, Nutzer).** Urteil wörtlich: „Der Spieler ist nicht frei beweglich, sondern das stoppt so merkwürdig. Also wenn ich A drücke, dann habe ich eigentlich gar keine Bewegung. Und D. Und bei D ist dieses Anpuschen ist auch relativ unbeweglich.“ Diagnose (belegt im Code): (1) `side-camera.mjs` setzt die Figur fest auf den Vorhalt-Anker, der nur dem Reisetempo folgt; A/D ändern nur die Scroll-Geschwindigkeit der Welt, die Figur bewegt sich im Bild nicht. (2) `sim/physics.mjs` `nextPush`: nach 0,25 s in der Luft friert die Eingabe ein, es gibt keine Luftsteuerung. (3) Push wirkt über einen Faktor mit Trägheit (3,5/s).

**Gate-C-Ergebnis 2: Entscheidung (Advisor im Sinne des Nutzers, 2026-11-22):** (1) *Sichtbare freie Bewegung:* Die Kamera fährt mit dem Reisetempo (Grundtempo × Flow × Trick-Schub); die Figur hat eine eigene Geschwindigkeit relativ dazu, A/D beschleunigen sie sichtbar nach rechts/links im Bild, direkt (≈ 0,1–0,2 s bis zur vollen Wirkung), beim Loslassen weich zurück zur Ruheposition oder Stehenbleiben (Wahl mit Begründung); Bildbereich etwa 10–65 % der Breite, an den Rändern weich begrenzt; die Ruheposition bleibt tempoabhängig, damit die Vorschau bei hohem Tempo nicht leidet. (2) *Physik bleibt ehrlich:* Bodengeschwindigkeit = Kameratempo + eigene Relativgeschwindigkeit, die Sprungweite folgt daraus; Push-Lücken und Bremssteine bleiben und brauchen weiter die richtige Eingabe. (3) *Luftsteuerung:* In der Luft korrigieren A/D die Flugweite mit reduzierter Wirkung, die Richtungstasten bleiben Trick-Varianten; eine Lücke, die Pushen am Boden braucht, darf mit Luftsteuerung allein nicht schaffbar sein. (4) *Kein Zucken:* Kamera ruhig, gerasterte Bewegung und Rest-Ausgleich bleiben, Figur flimmert nicht. (5) Touch ←/→ identisch. Laborziele aus Abschnitt 11 mindestens so gut wie in `labor-gate-c-2.md`, neu gemessen: Reaktionszeit und Weg im Bild pro Sekunde Halten. σ 80 (212 s) bleibt Entscheidung des Nutzers. Danach Gate C zum dritten Mal vorlegen.

**Zweite Überarbeitung fertig (2026-11-22), wartet auf Gate C (3. Vorlage).** Commits efe9043 (Simulation: `sim/frame.mjs`, Luftsteuerung, `airReach` in den Hindernissen, Golden neu, Hilfe), 95aa922 (Kamera und Zeichnung), a4ffaab (Labor: Bewegung im Bild), 98355d3 (Browser-Test, Bildfolgen). Werte: Push-Rate 3,5 → 5/s (volle Wirkung 0,09/0,10 s); Kamerafeder 0,8 → 2,4/s über 13 → 20,9 m/s; Wände 10 %/65 % der Bezugsbreite 34, weich in den letzten 30 % (Randkraft 6/s); Luftsteuerung ±0,15 um den Absprungwert mit 1/s, nur nach einem Sprung. Loslassen: zurückrollen (Bodentempo nach 0,1 s wieder Fahrtempo, Sprungweiten und Vorschau bleiben, Kamera stetig). Gemessen: 1 Spiel-Pixel pro Bild nach 67 ms (Fire 50 ms), 1 s D bei 13 m/s = 11 % der Bildbreite, nach 3 s 18 %; A bei Fire höchstens 4,7 %. Labor (`…/gate-c/labor-gate-c-3.md`): nur springen 16,8 s, σ 80/120/160 = 267/33/16 s, erste Etappe 42,5 %, Pflicht 44,6 %, kleinstes Fenster 300 ms (freier Präzisionssprung bei Fire, Push-Lücken ≥ 317 ms), ohne Tricks 81 %, Vorschau 0,89/0,93 s, Abbrüche 0, Vorschau-Verlust durch den Versatz p90 0,00 s (höchstens 0,71 s). Anmerkungen: σ 80 steigt von 212 auf 267 s (Luftsteuerung wächst mit dem Fahrtempo; eine schnellere Luftrate änderte nichts), Entscheidung beim Nutzer; das Ziel einer Push-Lücke ist bei Fire nur 0,13/0,22 s im Bild (vorher 0,22/0,31 s), die Pfeile 0,93 s; bei Fire lässt die 10-%-Wand mit A nur 4,7 % Weg. Der Kurs-Bot im Browser stürzte nach einer Pause, weil `clearHeld` seine Tasten löste; behoben. Anleitung: `…/gate-c/anleitung.md` (Abschnitt „Dritte Vorlage“).

**Gate C nicht freigegeben (2026-11-22, Nutzer).** Urteil wörtlich: „Langweilig, zu langsam und man muss ja eigentlich nur Leertaste drücken. Man muss sich gar nicht mehr bewegen.“ Diagnose aus den Werten: Pushen/Bremsen ändert mit 0,85–1,15 (Luft ±0,05) fast nichts; Spezifikation 11 verlangte ein Sprungfenster ≥ 300 ms *ohne* Tempo-Eingabe, also baute der Generator jede Lücke ohne Bewegung schaffbar (Ursache von „nur Leertaste“); Anlauf 7,5 → 9,5 m/s in 6 s, +1,1 je Etappe, höchstens 16 m/s ist zu langsam; Tricks sind folgenlos (Flow fällt nur 2,5/s, Flow-Faktor höchstens 1,25), der Bot mit σ 80 ms überlebt 300 s.

**Entscheidung des Nutzers (2026-11-22), alle vier Hebel:** (1) schneller: Start etwa 13 m/s, Anlauf etwa 2 s, etwa +1,5 m/s je Etappe, Höchsttempo etwa 22 m/s, Sprungphysik nachziehen; (2) Bewegung nötig: Pushen/Bremsen 3–4× stärker (Faktor etwa 0,65–1,4) mit schnellerer Reaktion und Wirkung kurz nach dem Absprung, etwa die Hälfte der Hindernisse nur mit Tempo-Eingabe (lange Lücken nur mit Pushen, kurze Landeflächen und enge Abfolgen nur mit Bremsen), vorab lesbar; die 300-ms-Regel ohne Eingabe entfällt, stattdessen Fenster ≥ 300 ms *mit* der richtigen Eingabe; (3) Tricks bringen Tempo: jeder gelandete Trick gibt einen Schub (PERFECT mehr, SKETCHY weniger, BAIL bremst), Flow fällt schneller, mit Untergrenze fürs Tempo; (4) schwerer: engere Landeflächen, häufigere Hindernisse. Neue Laborziele: „nur springen“ < 20 s, guter Bot σ 80 / 120 / 160 = 60–150 / 30–80 / 10–40 s, erste Etappe bei σ 120 40–70 %, 40–60 % der Hindernisse brauchen Tempo-Eingabe, Bot ohne Tricks messbar langsamer, Nahkante bei Fire weiter ≥ 0,8 s, unverschuldete Trick-Abbrüche 0. Spezifikation 3, 4.2 und 11 werden entsprechend geändert, danach Gate C erneut vorlegen.

**Überarbeitung nach Gate C fertig (2026-11-22), wartet auf Gate C (2. Vorlage).** Commits 6c33bc2 (Regeln, Generator, Kamera 30 → 15 %, Golden neu), bd29414 (Push-Pfeile, Bremssteine, Coach, Kurzhilfe), 05b3d7b (Labor). Werte: Start 13 m/s nach 2 s, +1,5 je Etappe, Grundtempo ≤ 19; Push/Bremse ×1,45 / ×0,5 bei 3,5/s (statt der beschlossenen 0,65–1,4, weil erst damit jedes Fenster mit der richtigen Eingabe ≥ 300 ms bleibt), in der Luft wirkt nur die beim Absprung gehaltene Taste 0,25 s weiter (in der Luft gedrückte Pfeile sind Trick-Varianten, sonst bremst ein Heelflip den Flug); Trick-Schub 8/5/2 % (≤ 8 %, −3 %/s, Bremsen verbraucht ihn); Flow ×1,05/×1,10, −5/s über die ganze Leiste; Push × Bail ≥ 0,5, Pushen löst Bail dreimal so schnell. Strecke: Push-Lücken (orange Pfeile), Bremssteine (blau), 44,6 % Pflicht-Eingabe, Einrollen 170 m, normale Ziele je Etappe kürzer, ab Etappe 3 dichtere Zyklen. Labor (`gate-c/labor-gate-c-2.md`): alle Ziele erreicht außer **σ 80 ms 212 s statt 60–150 s** (schwerer ginge nur auf Kosten von σ 120 und erster Etappe, Frage an den Nutzer) und **Nahkante bei Push-Lücken** (0,22 s, im festen Zoom 34–46 Einheiten nicht erreichbar; Ersatz: Pfeile ≥ 0,93 s im Bild, Spezifikation 11). Flugzeit 61,8 % und Grind 4,5 s nur dokumentiert. Nur Leertaste stirbt nach 16,8 s; einfache Push/Brems-Eingaben fahren > 60 s. Spezifikation 3, 4.2, 5 und 11 mit Vermerk geändert. Offen: alte lokale Rekorde (`jungle-ride-3d-ride-v5`) stammen aus den langsameren Regeln; Tagesline-Ghosts sind über `gap-rule-2` zurückgesetzt.

**Gate A freigegeben (2026-11-21, Nutzer):** Die Stilrichtung stimmt. Die beruhigte Fernebene bleibt; `?backdrop=off` darf als Testoption bleiben. Weiter mit Phase 2, dabei den Rest-Ausgleich beim gerasterten Scroll mit dem Figur-Ziel bauen.

**Gate B freigegeben (2026-11-22, Nutzer, nach Runde 4).** Die Figur bleibt so. Feinschliff für später (Phase 9 oder bei Gelegenheit): Die Hocke ist flacher als auf dem Sprung-Sprite, der Rodeo zeigt die braune Unterseite des Decks, die Grind-Posen wirken etwas frontal. Weiter mit Phase 3.

**Gate B nicht freigegeben (2026-11-22, Nutzer): Runde 4.** Befund der Prüfung: Nahansicht von Gesicht, Bart, Kopfhörer und Farben trifft das Sprite gut und bleibt so. Im Spiel wirkt die Figur aber schlechter als die alte: Sie steht frontal zur Kamera wie ein Block, der Kopf ist zu groß, die Beine sind zu kurz; die alte Figur fuhr seitlich im Profil und las sich als Skater. Bei 844×390 ist der Kopf beim Start fast schwarz, das Gesicht kaum erkennbar. Beim Rodeo-Flip ist die Figur nur ein Knäuel, die Hocke liest sich als Block. Ziele für Runde 4 (gemessen, nicht nur angesehen): (1) Kopf zu Körperhöhe etwa 1:4,4 wie im Sprite (bisher 1:3,2), (2) Rumpf, Hüfte und Beine seitlich wie im Sprite, nur der Kopf zur Kamera, (3) Knie in Hocke, Landung und Pushen sichtbar, Arme mit Toon-Schattierung, Schuhe erkennbar, (4) Figur um 56 statt 48 Spiel-Pixel, (5) Gesicht in allen Größen erkennbar, auch bei 844×390 und 390×844, (6) Flips im Flug als Figur mit Brett lesbar. Höchstens zwei Unter-Iterationen, danach wieder vor Gate B anhalten.

**Notizen der Sitzung (2026-11-22, Phase 3 Teil 2: Kamera, Sturz, Saft, Kurzhilfe; angehalten vor Gate C):**

- Fertig: Commits 8cacf1e (Kamera), badb15c (Sturz/Neustart), d422d00 (Saft), 5935e58 (Kurzhilfe), 53d682f (Aufnahme-Werkzeug), dazu dieser Doku-Commit; nicht gepusht. Anleitung und Belege: `research/…/gate-c/` (`anleitung.md`, `bilder/`, `labor-phase-3.md`, `kamera-varianten.txt`, `perf-phase3.txt`).
- **Kamera:** Vorhalt nach Tempo: Figur bei 9,5 m/s auf 30 %, bei 18 m/s auf 22 % der Breite, dazwischen linear (`side-camera.mjs`, `ANCHOR`). Sichtbreite im Querformat: schmalste ganzzahlige Stufe in 34–46 Einheiten mit mindestens 12 Einheiten Höhe (`pixel-grid.mjs`, `VIEW_RANGE`): 1440×900 bei Verhältnis 1 → 45, bei 2 → 36; 844×390 bei 3 → 39,5, bei 2 → 35,1; 1920×1080 → 40. Senkrecht folgt die Kamera der Ruhehöhe gedämpft (Rate 18/s) und rastet unter 1/32 Einheit ein; bei der Landung sofort. Varianten (`tools/lab/camera-variants.mjs`, 200 Seeds, 2.807 Absprünge, Nahkante p10 bei Fire): 30 E./30 % 0,50 s; 30 E./22 % 0,62; 30 E./12 % 0,78; 36 E./30 % 0,72; **36 E./30→22 % 0,87 (gewählt, Retina)**; **39,5 E./30→22 % 1,02 (gewählt, 844×390@3)**; 45 E./30 % 1,05; 45 E./30→22 % 1,24. Begründung: Vorhalt allein reicht bei 30 Einheiten nicht (selbst 12 % nur 0,78 s und die Figur klebt am Rand); die schmalste Stufe im Bereich der Spezifikation hält die Figur so groß wie möglich (142 CSS-px auf dem Retina-Mac, 114 bei Verhältnis 1, vorher 152). Tempoabhängiger Zoom verworfen: ganzzahlige Stufen 30/36/45 würden springen, und die Spezifikation verlangt festen Zoom.
- **Abweichung (Gate-C-Punkt):** Hochformat (390×844: 24,4 Einheiten, Spezifikation „rund 30") und 844×390 bei Verhältnis 1 (26,4) behalten bis Phase 4 die alte Regel, weil dort die Figur sonst unter 60 px fällt und die neue Oberfläche den Platz bestimmt. Pushen (×1,15) kürzt die Vorschau um etwa 13 %; das Labor misst ohne Pushen. Die Figur ist bei Verhältnis 1 kleiner als in Phase 1 (114 statt 152 px).
- **Sturz und Neustart:** Ein großer und zwei kleine Pixel-Ausbrüche in 0,9 s (`crash-sequence.mjs`), Ergebniskarte fährt ab 0,15 s ein, Neustart ab 0,4 s per Leertaste, Enter oder Tippen auf die Karte (außer auf Knöpfe, Links, Formular, Rangliste). Ergebnis, Rekorde und Geist werden beim Sturz gebucht (`settleRun`), nicht erst am Ende. Gemessen im Browser-Test: Sturz-Ereignis bis nächster Lauf 0,43 s, Verlassen der Kante bis nächster Lauf 0,90 s (Ziel ≤ 1,5 s). Namensfeld: Fokus fängt alle Tasten, „R" startet nichts (Test bleibt). Der Browser-Test prüfte vorher sieben Explosionen und „Karte erst nach der Explosion"; jetzt drei Ausbrüche, Karte während des Sturzes, kein Neustart vor 0,4 s. Reduzierte Bewegung: nur der große Ausbruch, Karte ohne Einfahren.
- **Saft:** PERFECT hält das Bild 2–4 Bilder (400 Punkte je Bild, reduzierte Bewegung 1 Bild) mit kurzem Kamerastoß; Simulation und Animation stehen, die Kamera spielt weiter, der Lauf bleibt deterministisch. Landestaub (12, PERFECT 18, reduziert 6), Geschwindigkeitslinien ab Fire (42/s, nicht bei reduzierter Bewegung, nie durch die Figur), Brettspur in Deckfarbe ab Flow (50/s, nicht auf Rails), alles aus dem bestehenden Partikel-Pool (260). Punkte steigen neben der Figur auf („+N", „PERFECT +N", „GESICHERT +N"). Rail-Ende: das letzte 1,6-Einheiten-Stück blinkt mit 7,5 Hz in den letzten 0,6 s (reduziert: ruhig). Combo-Anzeige zeigt während eines Tricks den Wert einer sauberen Landung statt „+0" (`ui/live-points.mjs`, Test: gleich dem Wert nach der Landung).
- **Spin-Rücken:** Bei 180° zeigt die Figur das Gesicht (Spiegelung aus Runde 4 greift auch beim Spin). Offen: die 45°-Stufen um 225° (und 90°/270°) zeigen den Kopf im Profil mit Hinterkopf für etwa 4 Bilder (`gate-c/bilder/spin-360-stufen.png`). Eine verschobene Spiegel-Schwelle hilft nicht (Gesicht steht dort quer zur Kamera); Lösung wäre eine Kopfdrehung im Spin oder andere Stufen, für Phase 9 vorgemerkt.
- **Kurzhilfe:** drei Zeilen je Gerät (`intro.quickKeys` / `intro.quickTouch`, `[Taste]` als Tastenkappe), ersetzt die alte Spaltenhilfe und die Mobilzeile; bei 844×390 bisher gar keine Hilfe, jetzt links unter dem Titel. Im flachen Querformat und auf Telefonen unter 700 px Höhe weicht der Einleitungstext.
- **Abnahme:** 176 Node-Tests grün (kein todo mehr), darunter `sim-golden` (Simulation unverändert). `side-browser.test.cjs` (Kamera 34–46, Sturz/Neustart-Zeiten, Tipp-Neustart, Rail-Ende-Markierung, Live-Punkte, Kurzhilfe) und `homepage-browser.test.cjs` laufen durch. Labor (`gate-c/labor-phase-3.md`): alle Werte aus Teil 1 unverändert, Nahkante bei Fire 0,50 → 0,87 s (Desk), 0,56 → 1,02 s (844×390) – jetzt erreicht; offen nur der Flugzeitanteil 54,8 % (Phase 5). Perf Dschungel drei Größen × zwei Drosselungen: 24/27 Draw-Calls (vorher 23/29), höchstens 8.653 Dreiecke, CPU p95 ≤ 1,0 ms bei ×4, 0 Shader-Links, Speicher +0,3 MB/min. Bilder bei 1440×900, 844×390, 390×844 mit Seed angesehen.
- **Offen für Phase 4:** Figur fliegt bei 844×390 im Sprung unter das Score-Panel; Ansagen oben rechts doppeln sich mit den aufsteigenden Punkten; Ergebniskarte bei 844×390 – der Knopf liegt unter dem Rand (der Hinweis „LEERTASTE ODER ENTER / TIPPEN" steht deshalb oben in der Karte); Schalter für reduzierte Bewegung.

**Notizen der Sitzung (2026-11-22, Phase 3 Teil 1: Spielregeln v5):**

- Fertig: Regeln `ride-v5` in `sim/`, Spiel, Figur, Hilfe, Labor und Tests umgestellt; `simulation.mjs` entfernt. Commits 7e4e532 (sim/), fb2f050 (Spiel), af59b62 (Touch-Fix), 934ed90 (Labor), dazu dieser Doku-Commit. Offen in Phase 3 (zweiter Agent): Kamera, Sturz/Neustart, Saft, Bedienhilfe im Startbildschirm.
- **Labor** (`research/…/phase-3/labor-ride-v5.md`, 200 Seeds, 6 Etappen): Überleben σ80/120/160 = 300/130/38 s (Ziel 120/60/30), erste Etappe bei σ120 83 % (55 %), kleinstes Sprungfenster 317 ms (300; Median je Stufe 617/667/683 ms), unverschuldete Trick-Abbrüche 0 von 46.972 Trick-Flügen. **Verfehlt:** Nahkante bei Fire in Etappe 6 erst 0,50 s (Desk) bzw. 0,56 s (844×390) vor der Absprungkante im Bild, Ziel 0,8 s; das hängt an der Kamera (bei Figur auf 30 % und 30 Einheiten Sichtbreite sieht man 21 Einheiten voraus, nötig wären etwa 27, also Vorhalt 22 % allein reicht bei festem Zoom nicht). Phase 5: Flugzeitanteil 54,8 % (40–50 %), längster Grind 2,28 s (2–4 s, erreicht).
- **Lesarten der Spezifikation** (Leitsatz: lesbar, fair, Halten baut auf, Loslassen fängt):
  - Etappen-Index 0-basiert, Grundtempo `min(16, 9,5 + 1,1·Etappe)`; Anlauf 7,5 → 9,5 m/s in 6 s; Etappenlänge 520 m. Etappenziel: beim Überfahren des Endes von Etappe n gibt es 500·n Punkte sofort gesichert.
  - Pushen/Bremsen ±15 % mit 0,9/s, Loslassen rollt mit derselben Rate zurück. In der Luft friert das Tempo beim Absprung ein (nur ±5 % um den Absprungwert). Flow-Faktor gleitet mit 0,25/s, Grundtempo mit 0,5 m/s².
  - Flip: Antippen gibt immer genau eine Drehung; weitere Drehungen nach der Halbe-Regel; erneutes Drücken nach dem Einrasten hängt eine Drehung an. Spin nur aus dem gehaltenen Absprung oder einem erneuten Drücken im Steigen (Drücken im Fallen ist nur Sprungpuffer, damit gepufferte Sprünge nicht bailen). Ein Grab pro Flug; Grab-Punkte 150/s über die ganze Haltezeit, sobald ≥ 0,25 s.
  - Landung: wer beim Aufsetzen noch eine aktive Trick-Taste hält, bailt. Bail auf einer Rail grindet trotzdem. Switch-Bonus +50 bei ungerader Zahl halber Drehungen. Bail: Tempo ×0,7 für 0,8 s, dann 0,3 s linear zurück.
  - Specials (nur bei SPECIAL): Grab ohne/→/← = Superman/Christ Air/Rocket Air; Spin ab 540° ohne Richtung 900 (ab 720° 1080), → McTwist, ← Rodeo 900; Heelflip = Backflip/Double Backflip; drei Flips mit Spin = Triple Varial. Hardflip = Shuvit (→) + 180, Pop Shuvit = Flip mit →. Specials zählen in der Board-Challenge „3 Specials landen" (Id `risky` bleibt wegen der Übernahme).
  - Ring zählt auch in der Luft; Trick-Beginn oder Grind hält ihn an. Folge: ein Sprung ohne Trick sichert die Combo in der Luft; wer ohne Pause trickst, sichert nie (Labor-Bot und Browser-Test springen deshalb jeden fünften Flug ohne Trick).
  - Score = Meter + gesicherte Punkte (ride-v4 zählte Meter doppelt); Welten weiter bei 3.000 und 10.000.
  - Generator: Lücke für die mittlere Flow-Stufe nach 4.2, Zielflächen in Sekunden des Höchsttempos (Fire) der Etappe: Präzision 0,55 s ± 0,08, normal 0,8 s + 0,3, Erholung 1,2 s + 0,3; Rails und Gabeln 2–3,2 s bzw. 2–2,8 s im mittleren Tempo; 80 m Aufwärmen ohne Präzision, Rails und Gabeln. Präzision von 0,5 auf 0,55 und normal von 0,75 auf 0,8 angehoben, weil σ160 sonst bei 32 s (knapp) lag.
- **Abweichungen:** Das Rail-Ende „blinkt" vorerst nur als Hinweiszeile („RAIL-ENDE: JETZT ABSPRINGEN") und lauterer Rail-Ton; `run.grind.ending` ist der Zustand für das echte Blinken (Phase 4/Saft). Die Hilfe im Dialog ist auf ride-v5 umgeschrieben (falsche Steuerung wäre schlimmer), die Kurzhilfe im Startbildschirm bleibt beim zweiten Agenten. Die HUD zeigt Werte nur behelfsmäßig (Glieder, Ring als Balken, Flow/SPECIAL in der Statuszeile).
- **Für den zweiten Agenten:** `run.distance` ist die einzige Position (kein `run.x`); `render/scene.mjs` ruft `sideCameraCenter(viewWidth, 0)`. Ereignisse über `onEvent`: `jump`, `land` (`surface`, `landing` mit `quality`, `tricks`, `points`), `grind` (`grind`, `upper`), `rail-end`, `bank`, `stage`, `special` (`active`), `crash`; Anzeige in `ui/run-callouts.mjs`. PERFECT-Treffer-Stopp: `landing.quality === "perfect"`. Fire: `run.flowStage === 2`. Bail-Clip über `run.landingQuality === "bail"`. Der Sturz ist noch die alte Kette mit sieben Explosionen. `side-camera.test.mjs` hat ein Todo für die Vorschau bei Höchsttempo (≈ 23 m/s, 24 m Flugweite). Neustart: `app/states.mjs` legt bei jedem Lauf `session.recorder` neu an; `input/held-actions.mjs` → `clearHeld()` gibt alle Tasten frei.
- **Abnahme:** 166 Node-Tests grün (1 todo), `side-browser.test.cjs` (auf ride-v5 umgeschrieben: Pushen/Bremsen, Spin, Kickflip, Grind-Typ, Rail-Ende, Specials bei SPECIAL, Touch-Bremse und Touch-Flip) und `homepage-browser.test.cjs` laufen durch. Perf Dschungel auf allen drei Größen und beiden Drosselungen: 23/29 Draw-Calls (Median/Max), höchstens 8.453 Dreiecke, CPU p95 höchstens 1,8 ms bei ×4, 0 Shader-Links. Bilder geprüft (1440×900, 844×390, `?seed=3892833116`): Figur bei 844×390 im Sprung weiter unter dem Score-Panel (Phase 4); beim Spin zeigt die Figur bei 180° kurz den Rücken.

**Notizen der Sitzung (2026-11-22, Phase 2 Runde 4, angehalten vor Gate B):**

- Fertig: Runde 4 in zwei Unter-Iterationen (4a: seitliche Haltung, längere Beine, Rampen-Töne, Mipmaps, Spiegelung, Kamera; 4b: Figur 57 px, tieferer Rumpf, neue Hocke). Vier lokale Commits (Entscheidung, Modell, Lesbarkeit Gesicht/Tricks, Kamera bei kurzen Ansichten) plus dieser Doku-Commit, nicht gepusht.
- **Gemessene Proportionen** (Pixel gezählt; Figurhöhe ohne Kontur und ohne Brett, Rollpose bzw. Idle):

  | | Figurhöhe | Scheitel bis Kinn (Bartunterkante) | Verhältnis | Scheitel bis Unterkante Kopfhörer | Verhältnis |
  | --- | --- | --- | --- | --- | --- |
  | Sprite `player_body_idle.png` | 498 px | 140 px | 1:3,56 | 107 px | 1:4,65 |
  | Runde 3 (a238a44) | 48 px | 16 px | 1:3,0 | 14 px | 1:3,4 |
  | Runde 4 | 57 px | 16 px | 1:3,56 | 13 px | 1:4,4 |

  Das in Runde 3 notierte „1:4,4" ist kein Kinn-Maß: Bis zur Bartunterkante hat das Sprite 1:3,56, bis zur Unterkante der Kopfhörer 1:4,65. Runde 4 trifft das Kinn-Maß genau und liegt beim Kopfhörer-Maß bei 1:4,4. Weitere Anteile am Sprite: Kinn bis Hüfte 37,5 %, Hüfte bis Sohle 34 % (Runde 3: 33 % und 34 % bei zu großem Kopf).
- **Was sich geändert hat:** Höhen laufen durch eine stückweise lineare Streckung (`lift()` in `rider_v2_spec.py`: Beine ×1,2, Rumpf ×1,3, Kopf unverändert 16 px), Arme ×1,05 ab der Schulter. Hüfte 28° statt 58° zur Kamera, Fußstellung breiter, nur der Kopf bleibt bei 50°. Rumpf und Hüfte tiefer (Seitenansicht kräftig). Hocke: Oberschenkel waagerecht, Schienbeine senkrecht, Knie stehen vor dem Shirt. Flugpose länger, Tuck-Schicht weniger zusammengezogen. Haut, Shirt, Hose und Schuhe wählen je Fläche einen von vier Sprite-Tönen nach dem Licht (Arme und Hose schattiert, Schuhe zweitönig). Trick-Drehpunkt 1,6 → 1,85 Einheiten (neue Hüfthöhe). Atlas mit Mipmaps (nächster Texel, Boxfilter-Stufen): In Spielgröße mittelt ein Spiel-Pixel den Kopf wie das verkleinerte Sprite statt einzelne Bart- oder Augentexel zu treffen; die Nahansicht nutzt weiter Stufe 0 und ist unverändert. Bei Spins und Rodeo wird die Figur durch die Bildebene gespiegelt, sobald das Gesicht von der Kamera weg zeigt (Umriss gleich, man sieht Gesicht und Brust statt Hinterkopf). Ansichten unter 14 Einheiten Höhe (844×390: 12,2) setzen den Boden bis 1,4 Einheiten tiefer, damit der Kopf beim Stehen nicht hinter dem halbdurchsichtigen Score-Panel liegt (das war die Ursache des „schwarzen Kopfs").
- **Ehrlicher Stand:** Kopf, Gesicht, Bart, Kopfhörer, Farben wie in Runde 3 (Nahansicht gleich). Proportionen und Seitenhaltung wie auf den Sprites; Pushen gleicht dem Sprite deutlich. Im Spiel liest sich die Figur jetzt als seitlich fahrender Skater, bei 1440×900, 844×390 und 390×844 mindestens so gut wie die alte Figur, größer und mit erkennbarem Gesicht (Dreier-Vergleiche). Abweichungen: (1) Die Idle-Brust des Sprites ist fast frontal und breiter; Runde 4 steht bewusst seitlicher. (2) Die Hocke ist flacher als auf `player_body_jumping.png`; das Sprite hat dort längere Beine als im Idle, ein Rig kann beides nicht. Die Knie sind sichtbar, der Rumpf bleibt in der Hocke aber recht kompakt. (3) Beim Rodeo zeigt die Spiegelung die Unterseite des Decks (braun statt orange). (4) Grind-Posen mit gespreizten Armen wirken frontaler als Rollen und Pushen. (5) Im Sprung bei 844×390 fliegt die Figur weiter unter das Score-Panel (Phase 4).
- **Abnahme:** 138 Node-Tests grün (1 todo), inkl. `sim-golden`; `side-browser.test.cjs` und `homepage-browser.test.cjs` laufen durch. Figur 3 Draw-Calls, Box mit Brett beim Rollen 67–68 Spiel-Pixel hoch (Figur 57). Perf Dschungel auf allen drei Größen und beiden Drosselungen 23/24 Draw-Calls, 7.556/8.073 Dreiecke, CPU p95 höchstens 1,3 ms bei ×4, 0 Shader-Links (`gate-b/runde-4/perf-runde-4.txt`). 2.096 Dreiecke, 18 Knochen, 16 Clips.
- Gate-B-Belege in `research/2026-11-14-skate-3d-relaunch/gate-b/runde-4/`: `likeness-runde-4.png` (und `likeness-runde-4a.png` der ersten Unter-Iteration), `kopf-sprite-vs-modell.png` (Nahansicht und Spielgröße: Sprite | Runde 3 | Runde 4), Szenen `szene-{start-push,flug-trick,grind}-{desk,land}.png`, Dreier-Vergleiche `dreier-{start-push,flug-trick,grind}-{desk,land,phone}.png` (alte Figur 8653fd9 | Runde 3 a238a44 | Runde 4, gleicher Seed und Zustand).
- Als Nächstes: Gate B vorlegen. Bei „nein" nach drei erfolglosen Runden laut Plan den Ausweichweg aus Abschnitt 8 der Spezifikation anbieten (Nutzer liefert Vorder-, Seiten- und Rückansicht).

**Notizen der Sitzung (2026-11-21, Phase 2, angehalten vor Gate B):**

- Fertig: alle Punkte von Phase 2 und der Rest-Ausgleich aus Phase 1. Drei lokale Code-Commits auf `feat/skate-3d-relaunch` (Modell, Darstellung, Werkzeuge) plus dieser Doku-Commit, nicht gepusht.
- **Modell:** `blender/create_rider_v2.py` mit `rider_v2_spec.py` (Maße, Palette), `rider_v2_mesh.py` (Grundformen), `rider_v2_texture.py` (Atlas 128×128) und `rider_v2_pose.py` (Posen-Löser). 2.096 Dreiecke, 18 Knochen (17 + Hals), 12 Clips plus 4 additive Trick-Schichten (Hocke, Greifen, Arme, Beine). Der Kopf wird im Kamerarahmen der Rollpose gebaut, damit die Pixel von `player_body_idle.png` direkt auf allen zur Kamera zeigenden Flächen liegen; Rückseiten bekommen Haar- bzw. Kopfhörer-Ton. Brett: orangefarbenes Deck (Farbe wählbar, Vorgabe `#f88b22`), dunkle Kontur aus dem Sprite-Umriss, weiße Rollen mit blauer Nabe.
- **Darstellung:** Figur und Brett in ein 96×96-Ziel (`render/rider-sprite.mjs`, 3 Draw-Calls), Toon mit vier Stufen (Licht von oben links, beleuchtete Flächen zeigen den Paletten-Ton), 1-px-Kontur `#1a1024` aus dem Alpha des Ziels, gesetzt auf ganze Spiel-Pixel. Kulisse, Spielebene und Overlay haben je ein eigenes Ziel, ein Kompositions-Shader (`render/composite-shader.mjs`) setzt sie zusammen. Die Leinwand hat dafür jetzt Geräteauflösung. Der Schattenfleck ist ein Rechteck im Kompositions-Shader. Clips: `rider/clip-state.mjs` (Zustandsmaschine, ohne three.js, mit Node-Tests), `rider/clips.mjs` (Mixer, Überblendung 2 Schritte, 12 Schritte/s), `rider/trick-layer.mjs`.
- **Rest-Ausgleich:** Die Spielebene wird im Kompositions-Shader um den Rest des gerasterten Scrolls verschoben (in Geräte-Pixeln). Die Figur bleibt auf ganzen Spiel-Pixeln stehen. `tools/capture/scroll-steps.mjs` misst in 120 Bildern direkt aus der Leinwand, wie weit sich die Spielebene bewegt. Ergebnis bei 1440×900 (k=3): Schritte 7 bis 10 Geräte-Pixel, nie mehr als 0,88 px vom exakten Scroll entfernt. Nur gerundet wären es Sprünge von 6/9/12/15 px. Bei 844×390 (k=2): 5 bis 7 px, höchstens 0,89 px Abweichung. Bei 390×844 (k=1) ist ein Spiel-Pixel ein Geräte-Pixel, dort gibt es keinen Rest. In keinem Bild ist die Figur ohne Lenken waagerecht versprungen. Rails: `rail-flicker.mjs --size land --scale 3` misst eine einzige Dicke (15 px) in 120 Bildern. Belege: `gate-b/scroll-steps-*.json`.
- **Fehler unterwegs:** Der glTF-Exporter teilt konstante Spuren (Skalierung, Versatz) über alle Clips. `makeClipAdditive` änderte sie an Ort und Stelle, und beim Rodeo-Flip wurde die Figur riesig. Lösung in `rider/rig.mjs`: Die Clips behalten nur die bewegten Spuren, und zwar als eigene Kopien.
- **Abweichungen:** Das Ähnlichkeitsblatt rendert im Browser über die Sprite-Pipeline des Spiels, nicht über Blender: So sieht man genau das, was das Spiel zeigt. Switch-Stance spiegelt die Figur (`scale.z = -1`) statt sie zu drehen, damit das Gesicht zur Kamera bleibt. Die Trick-Versätze laufen jetzt mit Faktor 1 (früher 1,65 durch die Figurskalierung), damit sie ins 96er-Fenster passen. „ZU KURZ"-Landungen zeigen den Bail-Clip. Der Hocke-Clip ist der Start des Absprungs und Vorlage fürs Ähnlichkeitsblatt. `side-browser.test.cjs` erwartet 18 Knochen und prüft die Farbenvielfalt nach dem Kontextverlust auf der halben Leinwand (vorher 64×64 Pixel, die bei Geräteauflösung nur noch 21 Spiel-Pixel abdecken).
- **Ähnlichkeitsschleife (drei Runden, Blätter `gate-b/likeness-runde-0…3.png`):**
  - Runde 0, erster Bau: Die Figur war 47 px hoch (unter 48). Am Hinterkopf saß ein dunkler „Mopp" und verdeckte den Kopfhörer. Die Idle-Brust war zu sehr im Profil, die Beine dünn und gespreizt. Die Hocke war zu hoch, das Pushen hatte zu wenig Vorlage, das Shirt war zu unruhig.
  - Runde 1: Hüfte 58° zur Kamera gedreht, jede Pose mit eigener Drehung, Kopf fest bei 50°. Körper 4 % größer, Haar- und Kopfhörer-Töne aus dem Sprite, Muschel mit hellem Rand, breitere Hose, weniger Akzente, neue Posen; jetzt 51 px mit Kontur. Befund: Der Hinterkopf blieb ein dunkler Haarring, die Muscheln waren undeutlich und die Oberschenkel quollen unter dem Shirt hervor. Die Hose war gesprenkelt, die Ärmel zu kurz, die Schultern zu schmal. Der Kopf saß zu hoch, der Hals war sichtbar. Beim Pushen stimmte der nahe Arm nicht, und die Hocke lehnte zu stark vor.
  - Runde 2: Der Kopf ist jetzt im Kamerarahmen gebaut (Schädel, Kiefer, Nase, große nahe Muschel, Rand der fernen Muschel, Bügel als Pfad). Er sitzt 1,2 px tiefer. Vier Toon-Stufen, Licht stärker von vorn oben links. Shirt mit breiterem Saum und längeren Ärmeln, Hose ohne Sprenkel. Befund: Das Gesicht ist jetzt klar das des Sprites. Die Arme lagen falsch, weil ihre Richtungen im Körperrahmen standen (der nahe Arm kreuzte den Körper), die Knie zeigten in den Bildschirm, die Hocke las sich als Block.
  - Runde 3: Arm- und Kniestellung im Bildrahmen, so wie man sie vom Sprite abliest. Schultern breiter (8,2 statt 7,3), Rumpf schmaler, Hocke neu (Hüfte tiefer und weiter zurück), Pushen stärker ins Profil gedreht (−35°). 
  - **Ehrlicher Stand für Gate B:** Kopf, Gesicht, Bart, Kopfhörer und alle Farbtöne treffen das Sprite gut (`gate-b/kopf-sprite-vs-modell.png`). Deutliche Abweichungen bleiben: (1) Der Kopf ist im Verhältnis zu groß und die Beine sind zu kurz: Kopf zu Körperhöhe etwa 1:3,2 statt 1:4,4. Das hilft der Lesbarkeit bei 48 px, macht die Figur aber gedrungener als das Original. (2) Der Rumpf steht frontaler als auf den Sprites. (3) Die Hocke liest sich als Block, weil die Knie hinter dem Shirt verschwinden; das Sprite zeigt die Knie klar nach vorn. (4) Die Arme sind flache Hautröhren ohne die Schattierung des Sprites. (5) Die Schuhe sind klein und kaum zu sehen. (6) Die Figur ist ohne Kontur 48 px hoch, also genau an der unteren Grenze. Das sind die naheliegenden Punkte für eine vierte Runde, falls der Nutzer sich nicht wiedererkennt.
- **Abnahme:** 138 Node-Tests grün (1 todo aus Phase 3), darunter `sim-golden` (Simulation unverändert), neue Tests für Modell, Clip-Zustände, Rest und Schatten. `side-browser.test.cjs` und `homepage-browser.test.cjs` laufen durch. Figur: 3 Draw-Calls, Box mit Brett 45×59 Spiel-Pixel. Perf Dschungel auf allen drei Größen und beiden Drosselungen: 23/24 Draw-Calls (vorher 64/66), 7.556/8.073 Dreiecke, CPU p95 höchstens 1,0 ms bei ×4, 0 Shader-Links im Spiel. Neonstadt (bis 101 Calls) liegt weiter über 90; das ist die Altwelt aus Phase 5. Bericht `gate-b/perf-phase2.txt`. Bei 844×390 hebt sich die Figur dank Kontur jetzt klar vom dunklen Petrol ab.
- **Offen:** Bei 844×390 fliegt die Figur im Sprung weiter unter das Score-Panel (Phase 4). Beim Rodeo-Flip sieht man kurz den Hinterkopf (Haar-Ton), das ist gewollt.
- Gate-B-Belege in `research/2026-11-14-skate-3d-relaunch/gate-b/`: `likeness-final.png` (= Runde 3) und `likeness-runde-0…3.png`, `kopf-sprite-vs-modell.png`, Szenen `szene-start-push-*`, `szene-flug-trick-*`, `szene-grind-*` (je desk 1440×900 und land 844×390), Vorher-Nachher `vorher-nachher-{start,air,grind}-{desk,land,phone}.png` (links alt, rechts neu, gleicher Seed und Zustand).
- Als Nächstes: Gate B vorlegen. Bei „nein" die Punkte oben als Ausgangsliste nehmen.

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
- [x] Gerasterter Scroll: Welt-Scroll auf ganze Spiel-Pixel runden, Rest als Verschiebung der Ebene ausgleichen. Parallaxe-Ebenen runden für sich. Vorher-Nachher an dünnen Rails prüfen. **Rest-Ausgleich in Phase 2 nachgezogen** (Kompositionsdurchgang, Belege `gate-b/scroll-steps-*.json`).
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

- [x] (abweichend: `tools/art/likeness-sheet.mjs` zeichnet über die Sprite-Pipeline des Spiels im Browser statt über Blender) `tools/art/likeness-sheet`: rendert Modellposen in 64 Pixel Höhe neben `player_body_idle.png`, `player_body_pushing.png` und `player_body_jumping.png` (Vorlage: `lab-prototypen/render_side.py`, öffnet die Blend-Datei nur lesend).
- [x] (18 Knochen, 2.096 Dreiecke) `blender/create_rider_v2.py`: neues Modell aus organischen Formen, Textur 128×128 in der gemessenen Sprite-Palette, Skelett mit rund 17 Knochen. Aufruf `blender --background --python skate-3d/blender/create_rider_v2.py`. Ausgabe `assets/rider-v2.glb`. Das alte Modell und sein Skript bleiben liegen.
- [x] In Schleife arbeiten: rendern, Vergleichsblatt ansehen, Proportionen und Textur nachstellen. Höchstens drei Runden vor dem Gate.
- [x] Clips backen: Rollen, Pushen, Hocke, Absprung, Flug, Landung, Bail, Bremsen, vier Grind-Posen. `rider/clips.mjs` mit `AnimationMixer`, Überblendungen, Wiedergabe in 12 Schritten pro Sekunde.
- [x] `rider/trick-layer.mjs`: Die Posen aus `trick-pose.mjs` als Schicht über den Clips, vorerst mit den bisherigen 19 Tricks.
- [x] `render/rider-sprite.mjs`: Figur und Brett in ein Ziel von 96×96 Texeln zeichnen, als gerastertes Rechteck in die Welt setzen, Kontur im Sprite-Raum, Toon-Stufen mit Licht von oben links wie im Sprite.
- [x] Stauchen und Strecken um den Brettkontakt bei Landung und Absprung (zwei bis vier Bilder).
- [x] Brett nach `skateboard.png`: orange, dunkle Kontur, weiße Rollen mit blauer Nabe. Deckfarben bleiben wählbar.
- [x] `tools/avatar.test.mjs` auf das neue Modell umstellen (Knochen, Clips, Teile).

**Abnahme:** Höchstens 6 Draw-Calls für die Figur. Figurhöhe 48 bis 64 Spiel-Pixel. Alle Clips laufen ohne Sprünge ineinander. Tests grün.

**Gate B (Ähnlichkeit):** Dem Nutzer das Vergleichsblatt und drei Spielszenen zeigen. Nur er kann beurteilen, ob er sich wiedererkennt. Bei „nein": konkrete Punkte erfragen (Kopf, Bart, Statur, Farben) und eine weitere Runde. Nach drei erfolglosen Runden den Ausweichweg aus Abschnitt 8 anbieten.

---

## Phase 3: Spielregeln v5, Kamera, Neustart

**Ziel:** Abschnitte 3 und 5 der Spezifikation. Der größte Hebel für den Spielspaß. Vorher lesen: `berichte/genre-und-game-feel.md`.

- [x] `sim/` aufteilen (`run`, `physics`, `tricks`, `trick-names`, `scoring`, `flow`, `constants`). Regelversion `ride-v5`, neue Speicherschlüssel, Übernahme freigeschalteter Boardfarben mit Test.
- [x] Bewegung: Weltposition statt `run.x`, Grundtempo je Etappe, Pushen und Bremsen mit Trägheit, neue Sprungwerte. Tests für Coyote-Zeit und Sprungpuffer bleiben.
- [x] Tricks: Halten und Loslassen für Flip, Spin und Grab, Einrasten, Varianten über die Richtung, gleichzeitige Familien. Tests je Regel, darunter: kurzes versehentliches Halten bleibt folgenlos.
- [x] `trick-names.mjs`: Tabelle Kombination zu Name. Test: alle 19 alten Namen sind erreichbar.
- [x] Landung: PERFECT, CLEAN, SKETCHY, BAIL nach Abschnitt 3.4. Bail bremst, tötet nicht.
- [x] Grinds: Typ über die Richtung, Punkte und Flow pro Sekunde, blinkendes Rail-Ende.
- [x] Combo mit Gliedern, Wiederholungsabschlag, Ring von 1,0 s, Flow-Leiste mit Stufen und SPECIAL.
- [x] Generator vorläufig anpassen: Lücken-Regel aus Abschnitt 4.2 mit den bisherigen Motiven, damit v5 spielbar ist. Die Chunk-Bibliothek kommt in Phase 5.
- [x] `sim/replay.mjs`: Eingabeprotokoll (Tick, Aktion, an oder aus) aufzeichnen und abspielen. Test: gleicher Seed und gleiches Protokoll ergeben denselben Endzustand. Im zustandsrelevanten Code nur Grundrechenarten und `Math.sqrt`.
- [x] Kamera: fester Zoom je Gerät, Vorhalt von 30 % auf 22 % (seit Gate C 15 %), vertikales Einrasten bei der Landung. `side-camera.test.mjs` anpassen.
- [x] Sturz in 0,9 s, Ergebniskarte fährt ein, Neustart ab 0,4 s per Leertaste, Enter oder Tippen. Namensfeld fängt nur bei Fokus Tasten. Browser-Test: Sturz bis nächster Lauf höchstens 1,5 s; „R" im Namensfeld startet nichts.
- [x] Saft: Treffer-Stopp von zwei bis vier Bildern bei PERFECT, Landestaub, Geschwindigkeitslinien ab Fire, aufsteigende Punkte neben der Figur, Brettspur.
- [x] Labor: Bots für Halten, Loslassen und Pushen. `tools/lab/report.mjs` prüft die Zielwerte aus Abschnitt 11.
- [x] Vorläufige Bedienhilfe im Startbildschirm (drei Zeilen), damit Gate C ohne Erklärung spielbar ist.

**Abnahme:** Alle Zielwerte aus Abschnitt 11 erreicht, soweit sie nicht von Phase 5 abhängen (Grindlänge, Flugzeitanteil). Kein unverschuldeter Trick-Abbruch im Labor. Tests grün.

- [x] Überarbeitung nach Gate C (2026-11-22): Tempo, Push/Bremse, Trick-Schub, Push-Lücken und Bremssteine mit Markierung, Kamera 30 → 15 %, Labor mit Markierungs-Bots und neuen Zielen (Abschnitt 11), Hilfe und Kurzhilfe, Golden neu.

**Gate C (Spielgefühl):** Der Nutzer spielt zehn Minuten am Rechner und am Handy. Fragen: Fühlt sich Pushen und Bremsen besser an als der freie Versatz? Ist Halten und Loslassen verständlich? Ist das Tempo richtig? Werte danach im Labor nachstellen. Bei Ablehnung von Pushen und Bremsen: freien Versatz mit halbierter Wirkung als Alternative einbauen und erneut vorlegen.

**Auslieferung:** Phasen 3 bis 5 gehen gemeinsam nach `main`, weil Regeln, Oberfläche und Strecke zusammengehören.

---

## Phase 3b: Engel-Modus

**Ziel:** Abschnitt 16 der Spezifikation (beschlossen 2026-11-22). Nach dem Sturz wird die Figur zum Engel und spielt einen senkrechten Shooter, bis sie getroffen wird; Skate- und Engel-Punkte zählen zusammen. Der Skate-Teil ändert sich nicht.

- [x] Simulation `angel/` mit Tests zuerst: Bewegung und Grenzen (Tastatur, Touch-Ziel), Dauerfeuer-Takt und Feuerstufen, Treffer eigener Geschosse an Gegnern, Treffer an der Figur (Geschoss, Kontakt), Unverwundbarkeit am Anfang, Spawner-Steigerung, Ende bei Treffer, Kette und Punkte-Summe, Determinismus (gleicher Seed und gleiche Eingaben ergeben denselben Zustand), nur Grundrechenarten und `Math.sqrt`.
- [x] Übergang `angel/transition.mjs` mit Tests: Phasen nach Zeit, Überspringen erst ab 0,4 s und nur bis zum Shooter, nach dem Überspringen sofortiger Neustart.
- [x] Ablauf in `app/`: Sturz → Übergang → Engel → Treffer → Karte; Überspringen; Pause; `?angel=off` behält die alte Abfolge.
- [x] Darstellung: eigene Szenen in der Pixel-Pipeline, Himmel nach Höhe, Wolken, Baumkronen, vier Gegnerarten, Geschosse, Ausbrüche aus dem Partikel-Pool, Pixel-Auflösung im Übergang; Figur mit Flügelschlag, Federflügeln und Heiligenschein über `rider-sprite`.
- [x] Eingabe: WASD/Pfeile, Finger ziehen relativ; Hinweis zum Überspringen in `i18n/`.
- [x] Wertung: Ergebniskarte mit Summe und getrennten Engel-Punkten; Rekorde unter neuem Schlüssel mit einmaliger Übernahme (Test).
- [x] Engel-Labor (`tools/lab/angel-report.mjs`): Überleben für „steht still“ und Ausweich-Bots, Ziele aus 16.5.
- [x] Browser-Test `tools/angel-browser.test.cjs`: Sturz → Übergang → Engel → Treffer → Karte mit Summe; Sturz → Überspringen → nächster Lauf ≤ 1,5 s; Touch-Überspringen und Touch-Ziehen. `side-browser.test.cjs` läuft mit `?angel=off` unverändert weiter.
- [x] Perf-Budget (Abschnitt 7) auch im Engel-Abschnitt (`tools/perf/run.mjs --scene angel`).
- [x] Bildfolgen des Übergangs und Shooter-Bilder bei 1440×900, 844×390, 390×844 ansehen; Belege für Gate E.

**Abnahme:** Node-Tests grün, `sim-golden` unverändert grün; beide alten Browser-Tests und der neue laufen durch; Budget eingehalten; keine Datei ≥ 300 Zeilen (außer `index.html`), kein `console.log` im Produktivcode, alle Texte in `i18n/`.

**Gate E (Engel-Modus):** Der Nutzer spielt mehrere Läufe am Rechner und am Handy. Fragen: Liest sich der Übergang (Figur wird Engel, Bild geht in die Senkrechte)? Fühlen sich Fliegen und Dauerfeuer gut an? Sind die Gegner lesbar und passend zur Welt? Stimmt die Schwierigkeit, und wie lang soll ein Engel-Abschnitt dauern? Ist das Überspringen schnell genug?

**Engel-Modus: Gate E freigegeben (2026-11-22).** Commits 302130b (Simulation `angel/` mit Tests), 0a9c6cd (Ablauf, Darstellung, Eingabe, Wertung), a61158b (keine Shader-Links beim Wechsel, P pausiert den Shooter), 9220994 (Browser-Test, Labor, Perf, Aufnahmen). Werte nach dem Labor: Punkte 10/30/40/20 statt 40/120/150/80 und Kette `1 + ⌊Kette/5⌋` bis ×4 statt `⌊Kette/4⌋` bis ×5, weil eine Minute Flug sonst rund 56 000 Punkte brachte (jetzt etwa 11 000); Spezifikation 16.4, 16.5 und 16.7 mit Vermerk. Labor (30 Seeds): still 16,5–17,7 s, grob (0,25 s) 68 / 68 / 93 s, fein (0,1 s) 81 / 80 / 259 s für desk / land / phone. Das Hochformat-Feld ist 39,6 Einheiten hoch, deshalb ist es dort leichter; das ist eine Frage für Gate E. Tests: 239 Node-Tests, `sim-golden` unverändert grün; side-browser (mit `?angel=off`), homepage-browser und `angel-browser.test.cjs` laufen durch, nächster Lauf nach Überspringen 0,43 s nach dem Sturz. Perf (`gate-e/perf-engel.md`): höchstens 30 Draw-Calls, CPU p95 ≤ 0,9 ms bei ×4, 0 Shader-Links, Speicher +0,3 MB/min. Abweichungen vom Entwurf: Die Skate-Anzeigen werden mit dem Wechsel ausgeblendet; der Perf-Lauf der Fahrt (ohne `--scene`) läuft seitdem mit Engel und misst ≤ 31 Draw-Calls. Offen: eigene Engel-Töne, Feinschliff der Figur (`FACE_TURN`, Flügelgröße), die Engel-Anzeige liegt hochkant dicht am Logo, Phase 4 (neues HUD) muss die Engel-Anzeige mitnehmen. Anleitung: `research/2026-11-14-skate-3d-relaunch/gate-e/anleitung.md`.

---

## Phase 4: Oberfläche, Touch, Einstieg

**Ziel:** Abschnitt 10 der Spezifikation. Vorlage für Messungen: `lab-prototypen/ui-audit/`.

- [x] `style/tokens.css`: Abstände, Schriftgrößen (Minimum 12 px), Farben je Welt. Zwei freie Schriften als `woff2` selbst hosten, Lizenzdateien nach `vendor/`.
- [x] Anzeige im Spiel neu: Score und Etappe oben links, Flow-Leiste unten links, Combo und Trickname an der Figur, Etappenlinie oben. Alte Elemente entfernen.
- [x] `input/actions.mjs` als gemeinsame Tabelle, `keyboard.mjs` mit Umbelegung, `touch.mjs` mit fünf Tasten (Größen nach Abschnitt 10), sichere Ränder, Schutz gegen die iOS-Randgeste für Berührungen nahe am Rand.
- [x] Hochformat als Handheld-Layout, Querformat mit Tasten in den Ecken, einmaliger Hinweis auf Querformat.
- [x] `ui/tutorial.mjs`: „Erste Line" mit fester Chunk-Folge und Tastensymbolen über der Figur. Wird nach dem ersten Abschluss nicht mehr gezeigt, bleibt im Menü abrufbar.
- [x] Ergebniskarte nach Abschnitt 10, passt ohne Scrollen auf 844×390.
- [x] Hilfe auf eine Bildschirmseite kürzen. Pause mit 3-2-1 beim Fortsetzen. Einstellungen: Ton, Vibration, reduzierte Bewegung, Tastenbelegung, Assist.
- [x] `tools/ui/audit.mjs`: misst Schriftgrößen, Kontrast und Tastengrößen in allen Zuständen. (Grundfassung aus Teil 1; Teil 2 hat Erste Line, Boards, Einstellungen und 3-2-1 aufgenommen.)

**Abnahme:** Kein Text unter 12 px, Kontrast mindestens 4,5 zu 1, alle Touch-Tasten mindestens 64×64 px mit 12 px Abstand, kein Bedienelement unter dem sichtbaren Bereich bei 844×390 und 390×844. Die Anzeige verdeckt nie den Bereich vor der Figur. Dialoge sind per Tastatur bedienbar.

**Teil 1 fertig (2026-11-22).** Commits 126b4d0 (Aufnahme-Werkzeug `tools/capture/phase4.mjs`, Vorher-Bilder), 8db0bfd (Schriften), 10fa4bb (Aktionstabelle, Umbelegung, Randgeste, Fokusfalle), d6d47ad (Anzeige, Layouts, Karte, Engel-Anzeige, Vorlagen), 3df332e (`tools/ui/audit.mjs`), e5518f8 (Nachher-Bilder, Paare).

- **Schriften:** Sofia Sans Extra Condensed 4.101 (Anzeige, Ziffern mit `tnum`) und JetBrains Mono 2.211 (Text), beide SIL OFL 1.1 ohne reservierten Namen, aus `github.com/google/fonts` (HTTPS) als Latin-Teilmenge mit Umlauten, Pfeilen und €; Herkunft, Commits, Prüfsummen und Lizenzen in `skate-3d/vendor/fonts/`. Keine Creme-/Serifen-/Inter-Kombination, keine Verläufe, keine Pillen; Haarlinien, ein Akzent je Welt (`style/tokens.css`, Welten über `body[data-level]`).
- **Anzeige:** Score und Etappe oben links (`ui/hud.mjs`, `ui/views/hud-view.mjs`), Etappenlinie mit Tor oben, Flow-Leiste mit Marken bei 34/67 (Desktop unten links, quer im Band oben, Handheld im Dock), Weltname 2,4 s im Score-Block. Trickname, Güte und Punkte steigen hinter der Figur auf (`ui/float-points.mjs`; auf schmalen Feldern über Kopf und Anhängern, an der Vorderkante endend), Combo mit 1,0-s-Ring und Tastensymbol über dem Kopf (`ui/rider-tags.mjs`, Logik rein in `ui/cue.mjs`: Push/Bremsen 1,3 s vor der Kante, Rail-Ende = Absprung). Entfernt: Tempo, Strecke, Herausforderungszähler, „Punkte fehlen“, Hinweiszeile, Ansagen oben rechts, Welt-Kasten. Die Kamera hält Band + 48 px (schmal + 96 px) über dem Kopf frei (`render/scene.mjs` `topReserve`, `ui/layout.mjs` `cameraReserve`).
- **Touch/Layout:** `ui/layout.mjs` setzt `body[data-layout]` (`desk`/`touch`/`handheld`) und `--field-h`; Handheld = Feld oben 55 %, Dock darunter mit Flow, Ton/Pause, Pfeilen (76×96, unter 360 px 64×96), GRAB/FLIP 64 über SPRUNG 96. Quer: Pfeile 72, GRAB/FLIP 64, SPRUNG 96 halbtransparent in den Ecken. Alle Tasten ≥ 28 px vom Rand und in `env(safe-area-inset-*)`; `touchstart` nahe am Rand wird im Lauf nicht an den Browser gegeben. Querformat-Hinweis einmal je Browser (`jungle-ride:hint:landscape`). Im Engel-Teil keine Skate-Tasten.
- **Karte:** Score, Abstand zum Rekord, Skate/Engel mit Details, beste Combo mit Trickfolge (`ui/best-combo.mjs`), Sturz als Satz mit Tipp in den aktuellen Tasten, drei Missionen (Platzhalter: Board-Herausforderungen), NOCHMAL / TEILEN (vorbereitet, deaktiviert) / MENÜ, Eintrag in die Bestenliste. 844×390 zweispaltig ohne Scrollen, 390×844 einspaltig ohne Scrollen; bei 320×568 scrollt sie, NOCHMAL steht oben im Bild.
- **Messung (`node skate-3d/tools/ui/audit.mjs`, 10 Zustände × 4 Größen):** kleinste Schrift 12 px; kleinster Kontrast 4,80 (844×390), sonst ≥ 6,19; kleinste Taste 64 px, SPRUNG 96 px, kleinster Abstand 12 px; keine Bedienelemente außerhalb (außer im scrollenden Hilfe-Dialog), nichts über oder vor der Figur; Hilfe, Pause und Karte per Tastatur (Tab bleibt im Dialog, Escape schließt). „Alle Regeln erfüllt.“
- **Tests:** 255 Node-Tests grün (neu: `cue`, `layout`, `key-bindings`, `ui-checks`; `sim-golden` unverändert), `side-browser`, `angel-browser`, `homepage-browser` laufen. Angepasst mit Grund: Countdown-Panel und km/h-Anzeige gibt es nicht mehr (Etappenlinie wird stattdessen auf Pause-Stillstand geprüft), Rail-Ende prüft das Tastensymbol statt der Hinweiszeile, die Touch-Prüfung misst Tastengröße und -abstand statt „Lenkgruppe links von Trickgruppe“ (im Handheld liegen GRAB/FLIP über SPRUNG). `help-content.test.mjs` liest die Hilfe aus `ui/views/dialog-view.mjs`.
- **Perf:** Fahrt ≤ 30 Draw-Calls, ≤ 10.115 Dreiecke, CPU p95 1,1 ms bei ×4, 0 Shader-Links; Shooter ≤ 29 Draw-Calls, CPU p95 0,8 ms.
- **`index.html`:** 423 → 191 Zeilen; Anzeige, Touch, Pause, Hilfe und Karte entstehen in `ui/views/`.
- **Belege:** `research/2026-11-14-skate-3d-relaunch/phase-4/` (`vorher/`, `nachher/`, `paare/<größe>-<zustand>.png`).
- **Offen / Übergabe an Teil 2:** Tutorial „Erste Line“ (die Tastensymbole über der Figur liefern `ui/cue.mjs` + `ui/rider-tags.mjs`); Hilfe auf eine Seite kürzen (Inhalt noch lang, Dialog scrollt); Pause mit 3-2-1; Einstellungen (Ton liegt noch als Knopf in der Kopfleiste, reduzierte Bewegung, Vibration, Assist) und die Belegungs-Oberfläche auf `input/bindings.mjs` (`rebind`, `saveBindings`, `setBindings`, `activeBindings`, `keyLabel`; Speicher `jungle-ride:ride-v5:keys`); TEILEN freischalten (Phase 7); echte Missionen statt Board-Herausforderungen (Phase 7). `tools/ui/audit.mjs` um die neuen Zustände erweitern. Bei 320×568 sind Ton/Pause im Dock eng (Buchstabenabstand 0).

**Teil 2 fertig (2026-11-22), Phase 4 abgeschlossen.** Commits b342198 (feste Strecke und Assist-Tempo in `sim/`), 62e062d (Tastentausch, gespeicherte Einstellungen), 6adf63b (Einstellungen zur Laufzeit: Bewegung, Lautstärke, Vibration), 74d2453 (Erste Line, Pause 3-2-1, Einstellungen, kurze Hilfe, Sprache), 019de76 (Audit-Funde), 6c2eb87 (Audit-Erweiterung, Belege).

- **Erste Line (`meta/tutorial.mjs`, `app/tutorial-flow.mjs`, `ui/tutorial.mjs`):** Seed 2026, feste Motivfolge über `Run`-Option `script` (der Generator legt nur die Liste ab, `sim-golden` unverändert). Sechs Lektionen: SPRINGEN (3 Ruheplatten) → PUSHEN (2 Push-Lücken) → BREMSEN (Bremssteine) → GRINDEN (2 Rails) → FLIP (mindestens eine saubere Trick-Landung, sonst Wiederholung) → ALLES ZUSAMMEN. Hinweise über dem Fahrer: SPRINGEN, PUSHEN/BREMSEN, SPRINGEN · → HALTEN, ABSPRINGEN am Rail-Ende, FLIP HALTEN, LOSLASSEN – immer mit der aktuellen Taste bzw. dem Touch-Knopf. Der Sprung-Hinweis kommt erst, wenn Push/Bremse eingeschwungen sind und der Sprung bei 0,08/0,05 s Vorhalt reicht. Ein Sturz: kein Engel, keine Karte, nichts gebucht, Lektion nach 0,7 s (Taste ab 0,4 s) neu mit „NOCHMAL: …“. Erster Start eines Browsers = Erste Line („ERSTE LINE STARTEN“), danach „LOSFAHREN“; im Menü „ERSTE LINE“; ÜBERSPRINGEN neben PAUSE und in der Pause. Speicher `jungle-ride:ride-v5:tutorial`; ohne Speicher nicht erzwungen. Die Erste Line bleibt im Dschungel. Dauer mit Hinweis-Spieler (0,2 s Reaktion): 58 s.
- **Pause (`app/pause-flow.mjs`):** WEITERFAHREN startet 3-2-1 (3 × 0,6 s echte Zeit, Welt steht) für Skate und Engel, per Taste und Touch; P/Escape oder verstecktes Tab während des Zählens zurück in den Dialog; Tasten und Finger dürfen beim Zählen schon gehalten werden. Pause-Dialog: WEITERFAHREN, darunter EINSTELLUNGEN / NEU STARTEN (in der Erste Line ÜBERSPRINGEN) / MENÜ.
- **Einstellungen (`meta/settings.mjs`, `app/settings.mjs`, `ui/settings.mjs`, `ui/key-settings.mjs`, Speicher `jungle-ride:ride-v5:settings`):** Ton AN/AUS, Effekte 0–100 % (Master-Gain), Musik (Wert gespeichert, Regler gesperrt bis Phase 6), Vibration (nur mit `navigator.vibrate`, Sturz und Bail), weniger Bewegung (Vorgabe `prefers-reduced-motion`, live), Assist (Tempo × 0,8 ab dem nächsten Lauf, eigene Bestenliste `assist:<scope>`, kein Tages-Schatten, Anzeige ASSIST), Tastenbelegung: Feld wählen, Taste drücken; belegte Tasten tauschen, reservierte Tasten und „Aktion ohne Taste“ werden abgelehnt, STANDARDTASTEN; nur mit Tastatur sichtbar. Geöffnet über EINSTELLUNGEN in der Kopfleiste (ersetzt den Tonknopf, nur im Startbild) und aus der Pause. Alle Dialoge über `ui/dialogs.mjs`: Fokus hinein, Tab bleibt, Escape schließt, Fokus zurück.
- **Hilfe:** eine Seite (Tasten aus der aktuellen Belegung, Landeregel, Strecke lesen), Boards und Herausforderungen im eigenen Dialog `#boards-detail`; Kurzhilfe ebenfalls aus der Belegung (`ui/key-names.mjs`).
- **Sprache:** deutsch statt englisch: WILLKOMMEN IM DSCHUNGEL, FAHREN. ENTDECKEN. NOCHMAL., SEITENANSICHT, AB IN DEN DSCHUNGEL., LOSFAHREN, NEU STARTEN, MENÜ, PUNKTE (SCORE), SCHATTEN (GHOST), STARKE FAHRT. (NICE RIDE.), BESTENLISTE (LOCAL LEGENDS), ROLLEN/FLOW/FEUER (CRUISE/FLOW/FIRE), PUSHEN, UMSCHALT, Weltnamen DSCHUNGELRUINEN/NEONVIERTEL/PHARAONENDÜNEN, Boards FLUSS/ABENDROT/BLÜTE, „Lauf“ statt „Run“. Bewusst englisch (Skate-Fachsprache bzw. Eigennamen): Spielname JUNGLE RIDE, SHARED BOARD (Projektname), Line/TAGESLINE/ERSTE LINE, PERFECT/CLEAN/SKETCHY/BAIL, SPECIAL, FLOW (Stufe), COMBO, Trick- und Grindnamen, GRAB/FLIP (Touch-Knöpfe), Board, pushen/grinden.
- **Messung (`audit.mjs`, 17 Zustände × 4 Größen, `--shots`):** kleinste Schrift 12 px überall; kleinster Kontrast 6,19 (1440×900, 390×844, 320×568) bzw. 4,80 (844×390, wie Teil 1); Touch ≥ 64 px, Abstand ≥ 12 px; bei 844×390 und 390×844 scrollt kein Dialog und die Karte nicht; nichts über oder vor der Figur; alle Dialoge per Tastatur, Ende der Erste Line ohne Escape (Wahl nötig). „Alle Regeln erfüllt.“
- **Tests:** 275 Node-Tests grün (neu: `tutorial`, `sim-assist`, `settings`, Tastentausch in `key-bindings`, `help-content` neu gefasst; `sim-golden` unverändert). Neuer `tools/ui-browser.test.cjs`: Erste Line nur nach den Hinweisen gefahren (58 s, ohne Sturz), danach nicht mehr automatisch; Sturz → Lektion neu < 1 s, ohne Karte; Überspringen; Pause → 3-2-1 → Fahrt per Taste und Touch; P während des Zählens; umbelegte Taste L pusht, D nicht mehr. Angepasst mit Grund: `side-browser`/`angel-browser` warten nach dem Fortsetzen das 3-2-1 ab und markieren die Erste Line als gesehen (`tutorialSeen`), `guide()` prüft Hilfe (eine Seite ab 390 px) und Boards getrennt.
- **Perf:** Fahrt ≤ 30 Draw-Calls, ≤ 10.115 Dreiecke, CPU p95 1,5 ms bei ×4, 0 Shader-Links; Shooter ≤ 29, 0,9 ms.
- **Belege:** `research/2026-11-14-skate-3d-relaunch/phase-4/teil-2/` (`<größe>-<zustand>.png`, `uebersicht-<größe>.png`, `audit.json`).
- **Abweichungen:** Der Sprung-Hinweis in den Push-Lücken passt für 0,15–0,25 s Reaktion; wer schneller oder langsamer reagiert, kann die Lücke verfehlen (die Lektion startet dann neu). Bei 320×568 scrollen Hilfe, Boards und Einstellungen im Dialog. Auf Touch zeigt der Flip-Hinweis „FLIP FLIP HALTEN“ (Knopfname + Text). Auf schmalen Handys zeigt der Hinweis über dem Fahrer nur die Taste, wenn die Wörter hinter der Figur keinen Platz haben.
- **Offen:** Musik (Phase 6), TEILEN und echte Missionen (Phase 7), Vibration ist an keinem Android-Gerät geprüft (nur über die Browser-Schnittstelle).

---

## Phase 5: Strecke, Bausteine, Welten

**Ziel:** Abschnitt 4 und die beiden übrigen Welten aus Abschnitt 6.

- [x] Simulation: Flächen mit Start- und Endhöhe (Kicker, Gefälle), Bröckelplatte, Pilz, fahrende Fläche, niedriges Hindernis, Beats, Kassette, Streckenposten. Je Baustein Tests.
- [x] `sim/chunks/`: 30 bis 40 Chunks mit Metadaten, davon je Welt mindestens ein Signatur-Chunk. Sequenzer mit Dramaturgie, Tor-Chunk am Etappenende.
- [x] Prüfer `tools/lab/validate-course.mjs`: Garantien aus Abschnitt 4.2 über 200 Seeds und sechs Etappen. Läuft als Test mit.
- [x] Etappen statt Punkteschwellen: `levels.mjs` und `level-transition.mjs` ersetzen, Übergang durch das Tor mit Pixel-Auflöser, Remix-Varianten ab der vierten Etappe.
- [x] Neon District nach Palette: Fernebene aus `level2_bg.jpg` (Mond und große Schilder als eigene Sprites), Regen, nasse Straße mit Spiegelungen, Hochbahn, lesbare Zeichen-Schilder statt verwaschener Schrift.
- [x] Pharaoh Dunes nach Palette: Abendhimmel mit großer Sonne, Pyramiden als Silhouetten, sonnenhelle Spielebene mit Türkis, Dünen und Sandfahnen.
- [x] Darstellung aller neuen Bausteine in der Formensprache der Welt. Sturz-Effekt je Boden (Wasser, Straße, Sand). (Teil 1: Dschungel und Wasser; Teil 2: Neon, Dünen, Straße, Sand.)

**Abnahme:** Prüfer grün. Labor: Flugzeitanteil 40 bis 50 %, Grinds 2 bis 4 s, alle Zielwerte aus Abschnitt 11. Budget aus Abschnitt 7 in allen drei Welten. Screenshots aller Welten angesehen.

**Teil 1 fertig (2026-11-22).** Commits 3eb64ac, 92ac88a, 60625ba (Vorab: Startbild 844×390, Push-Lektion für 0,1–0,45 s Reaktion, „FLIP FLIP HALTEN“), f4b1823 (Bausteine), 70f1f03 (Chunks, Sequencer, Tor, Prüfer), 3a67b47 (Erste Line aus der Bibliothek), f1942c7 (Sequencer nutzt alle Chunks, Rails 2–3 s), 203c07f (Etappe wählt die Welt, Tor mit Pixel-Auflöser), e593ce8 (Beats an jedem Chunk-Anfang), e7616c3 (Dschungel-Darstellung, Wasser-Sturz, Platzhalter), 8549d76 (mehr Push-Ziele).

- **Bausteine (`sim/surfaces.mjs`, `sim/props.mjs`, `sim/chunks/blocks.mjs`):** Kicker (Endhöhe, Sprung 35 % weiter), Gefälle (einmal 8 Flow), Bröckelplatte (fällt 0,5 s nach der ersten Berührung), Pilz (wirft sofort, +45 %), fahrende Fläche (`drift`, simuliert als ruhender Fußabdruck, nur gezeichnet bewegt; Replay bleibt exakt), niedriges Hindernis (Berührung = Bail ohne Sturz, drüber = Gap), Beats, Kassette, Streckenposten, Tor.
- **Chunks (`sim/chunks/`):** 40 = 34 im Zufallskurs + 6 Lektionen. Verteilung: 6 Aufwärm-, 13 Aufbau-, 4 Höhepunkt-Chunks für alle Welten, 1 Tor; Dschungel 2 Höhepunkte (Signatur **mushroom-grove**, **crumble-bridge**) + 2 Aufbau (ruin-steps, root-crumble); Neon 1 Höhepunkt (Signatur **elevated-train**) + 2 Aufbau (cable-roof, roof-edge); Dünen 1 Höhepunkt (Signatur **dune-wave**) + 2 Aufbau (scarab-row, pyramid-kick). Länge, Höhe und Pflicht-Anteil misst `meta.mjs` aus einem eigenen Bau. Dramaturgie je Etappe (520 m, 23–34 s): Aufwärmen (nur Etappe 1, 170 m) → Aufbau ab Schwierigkeit 2 → Höhepunkt (Platz für den kürzesten reserviert) → Tor auf langer Plattform genau an der Grenze; nie derselbe Chunk zweimal, die Hälfte der Wahl aus den Chunks der Welt, Push-Lücken als Füller; ab Etappe 4 Remix (Steinpaare, Block der Welt statt freier Plattform, Länge ×1,15). Über 100 Seeds kommen alle 34 vor (Test).
- **Prüfer (`tools/lab/validate-course.mjs`, als Test):** 200 Seeds × 6 Etappen, 12.789 Sprünge, Pflicht-Eingaben 45,1 %, kleinstes Fenster 317 ms, „alle Garantien erfüllt“ (`research/…/phase-5/pruefer.txt`).
- **Etappen:** `levels.mjs` → `worlds.mjs` (nur Paletten), `level-transition.mjs` → `gate-dissolve.mjs`; `app/gate-flow.mjs` friert am Tor das Bild ein und löst es in 0,5 s im 4×4-Muster in die neue Welt auf (Pause hält, reduzierte Bewegung schaltet sofort). Welt = Etappe mod 3; Weltzeile „ETAPPE n · NAME“, im Remix „· REMIX“.
- **Dschungel-Darstellung (`render/worlds/jungle-blocks.mjs`, `jungle-parts.mjs`, `render/surface-pose.mjs`, `render/course-props.mjs`, `render/water-splash.mjs`):** Kicker Plankenrampe mit Keil und Goldkante, Gefälle geneigtes Steindeck, Bröckelplatte hell mit Zickzack-Rissen und Brocken (zittert ±1 Spielpixel, fällt), Pilz violette Kappe mit Lamellen und pulsierenden Leuchtpunkten, Floß an zwei Lianen; Beats als wippende Rauten, Kassette, Posten mit Zeichen, Steinblock mit Moos, Tor mit drei Leuchtzeichen. Sturz im Dschungel: Fontäne und Schaumlinie. Budget Dschungel höchstens 30 Draw-Calls, 9.661 Dreiecke, CPU p95 ≤ 1,3 ms bei ×4, 0 Shader-Links, Speicher −1,3 MB/min (`phase-5/perf-dschungel.md`).
- **Labor (`phase-5/labor-phase-5.md`, vorher `labor-vor-phase-5.md`), Ziel / vorher / nachher:** σ80 60–150 / 267 / 181 s (verfehlt, besser); σ120 30–80 / 32,8 / 34,7 s; σ160 10–40 / 15,7 / 20,6 s; erste Etappe 40–70 / 42,5 / 49,5 %; nur springen ≤ 20 / 16,8 / 18,2 s; Pflicht-Eingaben 40–60 / 44,6 / 42,2 %; Fenster ≥ 300 / 300 / 317 ms; Tempo ohne Tricks ≤ 95 / 80,9 / 94,0 %; Nahkante ≥ 0,8 / 0,89 / 0,85 s; Push-Pfeile ≥ 0,8 / 0,93 / 0,93 s; Abbrüche 0 / 0 / 0; Reaktion ≤ 200 / 67 / 67 ms; Flugzeit 40–50 / 61,3 / 45,3 %; längster Grind 2–4 / 4,57 / 2,25 s. Trick-Bots kommen im Mittel bis Etappe 11–12.
- **Lesarten:** Spezifikation 4.1 „Beats zeigen den Absprung“ → jeder Chunk-Anfang nach dem Aufwärmen bekommt einen Beat-Bogen (vorher nur Chunks mit `beats()`). Die Hochbahn ist in der Simulation ein ruhender Fußabdruck, nur das Bild fährt (Fenster und Tageslinie exakt). Der Remix wechselt die Teile, nicht die Regeln. Golden dreimal neu aufgenommen (neue Strecke, gleiche Regeln; Grund jeweils im Test).
- **Offen / Entscheidungen:** σ80 181 s liegt weiter über 60–150 s (Nutzerentscheid aus Gate C gilt). SPECIAL kommt mit der neuen Strecke selten (Labor-Specials Ø je Lauf hold/release/push 22/61/27 → 4/20/0; der Browser-Bot erreicht SPECIAL nicht mehr, der Test prüft es nur, wenn es kommt) – Flow-Regeln unverändert, Entscheidung offen. Gefälle und fahrende Flächen kommen nur in Neon/Dünen-Chunks vor, im Dschungel also nicht im Bild (Darstellung trotzdem gebaut). Die Flip-Lektion verlangt weiter eine Reaktion bis 0,33 s. UI-Audit wertet ausblendende Float-Texte (Deckkraft < 1) nicht mehr.
- **Übergabe an Teil 2 (Neon District, Pharaoh Dunes):** Zu zeichnen sind in beiden Welten Kicker, Bröckelplatte, Pilz-Ersatz (Federfläche der Welt), Steinblock (Hindernis), Beats, Kassette, Posten, Tor; in Neon zusätzlich die fahrende Fläche (Signatur **elevated-train**: Hochbahn-Wagen; **cable-roof**: Dach an Seilen; **roof-edge**: fahrende Dachkante + Block + Bremssteine), in den Dünen das Gefälle (Signatur **dune-wave**: Dünenwellen mit Kicker; **scarab-row**: Gefälle + Bremse; **pyramid-kick**: Kicker auf Deck). Die Platzhalter liegen in `render/legacy-blocks.mjs` (Kicker-Lippe, Pilz, Risse, Seile) und `render/legacy-surfaces.mjs` (Neigung, Pose, Sichtbarkeit), Requisiten-Farben je Welt in `TONES` von `render/course-props.mjs`. Bewegung/Bröckeln liefert `surfacePose()`; Sturz-Effekte Straße und Sand nach dem Muster von `render/water-splash.mjs` (aufgerufen in `app/states.mjs`, bisher nur für Welt 0). Belege mit `tools/capture/phase5.mjs` (Bedingungen auf `r.level === 1/2` umstellen). Budget aus Abschnitt 7 in Neon und Dünen messen (Perf-Lauf erreicht Ägypten mit dem Leerlauf-Bot nicht mehr; `--ride` länger oder Seed wählen).
- **Belege:** `research/2026-11-14-skate-3d-relaunch/phase-5/` (`<größe>-<baustein>.png` für kicker, crumble, crumble-shake, mushroom, mushroom-flight, block, beats, cassette, post, gate, gate-dissolve, water bei 1440×900, 844×390, 390×844; Labor, Prüfer, Perf).

**Teil 2 fertig (2026-11-22), Phase 5 abgeschlossen.** Commits e2a6a45, 074d578, e4eaa0a, 1d9452f (Schritt 0: Trick-Balance), 172de09 (`?world=`), ac27688 (PlaySurfaces), 24bbcc4 (Paletten, Kacheln), 153fef7 (Sturz je Boden), 40908f0 (Neon-Fernebene), d2989df (Pixelschrift), 8c64c95 (Neon und Dünen, Altwelten entfernt), 30054d1 (Requisiten je Welt), bc0b19f (Aufnahme je Welt), 7438004 (Texte weichen der Figur), fe5f91e (Audit je Welt), 4440955 (Dünen-Unterkante, Block-Galerie), 1da013c und 2ad0a34 (Perf je Welt), 12328c3 (Engel-Himmel je Welt).

- **Schritt 0, Ursache:** Tricks füllten die Flow-Leiste kaum (0,36 Tricks/s gegen 0,54 vor Phase 5, Abbau 5/s nach Gate C unverändert), der Trick-Schub baute mit 3 %/s bis zum nächsten Absprung fast ganz ab. Behebung: Schub-Abbau 3 → 1,2 %/s, Flow PERFECT/CLEAN +18/+10 → +28/+16 (Spezifikation 3.2, 3.4, 3.6, 11). Tempo ohne Tricks 94,0 → 81,4 % (Ziel jetzt ≤ 85 %), SPECIAL je Etappe (Trick-Bots σ 120, Median) 0 → 1,6 (neue Zielzeile ≥ 1), Browser-Bot erreicht SPECIAL wieder (side-browser verlangt es). Golden neu aufgenommen. Trick-Ansagen weichen der Combo-Anzeige aus (darüber, dahinter oder ausgeblendet).
- **Labor** (`phase-5/teil-2/labor-teil-2.md`, Ziel / Teil 1 / jetzt): σ80 60–150 / 181 / 300 s (verfehlt); σ120 30–80 / 34,7 / 50,6 s; σ160 10–40 / 20,6 / 23,6 s; erste Etappe 40–70 / 49,5 / 64,0 %; nur springen ≤ 20 / 18,2 / 18,2 s; Pflicht-Eingaben 42,2 %; Fenster 317 ms; Tempo ohne Tricks ≤ 85 / 94,0 / 81,4 %; SPECIAL ≥ 1 / 0 / 1,6; Nahkante 0,85 s; Push-Pfeile 0,93 s; Abbrüche 0; Reaktion 67 ms; Flugzeit 40–50 / 45,3 / 46,8 %; längster Grind 2–4 / 2,25 / 2,10 s. Prüfer grün (12.789 Sprünge, 45,1 %, 317 ms).
- **σ80, Lesart:** Mit Trick-Schub fährt der σ80-Bot meist in Fire, Push-Lücken sind auf Cruise bemessen; vorher starben 111 von 147 an Push-Lücken. Jede Einstellung mit Tempo ohne Tricks ≤ 88 % ergab σ80 ≈ 300 s, engere Etappen änderten nichts. Folge von „Tricks bringen Tempo“; σ80 bleibt nach Gate-C-Entscheid für Phase 9.
- **Neon District:** Palettenhimmel, Mond mit Kratern und Halo; Fernebene `assets/backdrops/neon.png` (287×135, 4 Töne) aus der unteren Stadt von `level2_bg.jpg`, Mond und unleserliche Schilder vor dem Verkleinern übermalt (`tools/art/backdrop.mjs --world neon`); drei Silhouettenebenen mit geschlossenem Sockel (Türme, Blocks mit Fenstern und Schildern, Läden mit senkrechten Schildern, Markisen, Feuerleitern, Laternen); Schilder in 5×7-Pixelschrift mit Texten aus `i18n/worlds.de.mjs` (NUDELN, KINO, HOTEL, SPÄTI …) und Halos; Hochbahn auf dem Viadukt; nasse Straße (Kachel `street`) mit Spiegelungen unter Schildern, Markisen und Laternen; Regen in ganzen Texeln (aus bei reduzierter Bewegung); Ränder: Kabel oben, Geländer unten. Spielebene: Stahlplatten (Kachel `plate`/`grate`), cyan Kante, pinke Rails, dunkle Träger. Blöcke: Stahlkicker mit pinker Lippe, Gefälle, Glas-Bröckelplatte, pinkes Federpolster auf Spirale (pulsiert), Gondel mit Fenstern an zwei Hängern (elevated-train, cable-roof, roof-edge), Klimagerät als Hindernis, Straßenschild als Posten, Stahltor mit Neonröhren.
- **Pharaoh Dunes:** Abendhimmel, große tiefe Sonne mit Halo, Pyramiden und Dünen, Obelisken, Palmen, Tempelruinen, Sphinx, Feuerschalen mit Glut; Sandboden (Kachel `sand`), Sandfahnen (aus bei reduzierter Bewegung); Ränder: Palmwedel oben, Dünenkamm mit Gras unten. Spielebene: Sandstein (`sandstone`/`brick`), türkise Kante, goldene Rails, dunkle Unterkante (der Himmel ist fast so hell wie der Stein). Blöcke: Kicker mit Goldlippe, Gefälle (dune-wave, scarab-row), Lehmziegel-Bröckelplatte, türkise Federplatte mit Sonnenscheibe auf Goldfedern, Steinplatte an Seilen, Skarabäus als Hindernis, Obelisk als Posten, Pylontor mit Sonnenscheibe; Beats türkis. Keine Bild-Fernebene: `level3_bg.jpg` zeigt einen nächtlichen Skatepark.
- **Lesbarkeit der Marken:** Push in Neon orange, in den Dünen orange mit dunklem Umriss; Bremse tiefblau (Neon `#4d7cff`, Dünen `#3557e8`), nie die Kantenfarbe; Form bleibt (vier „>“-Pfeile, Balken an beiden Enden).
- **Sturz je Boden:** `render/ground-splash.mjs` ersetzt `water-splash.mjs` (Wasser wie bisher; Straße: Spritzer, flache Wellen, Schleiffunken; Sand: Fontäne, Fahne mit dem Wind), in jeder Welt aus `app/states.mjs`.
- **Entfernt:** `jungle-scene.mjs`, `render/legacy-blocks.mjs`, `render/legacy-surfaces.mjs`, `city-runway.mjs`, `runway-lights.mjs` (+ Test), CityScene/EgyptScene/themedSurface. side-browser prüft statt der roten Landebahn-Lampen die Wahrzeichen (Schilder, Bahn, Regen; Pyramiden, Obelisken, Sphinx, Sandfahnen) und dass Regen/Sandfahnen bei reduzierter Bewegung aus sind. Dschungel unverändert (Aufnahmen gleich bis auf Partikel: mehr Szenen-Objekte verschieben das gesäte `Math.random`).
- **Engel-Himmel je Welt:** nur Uniforms (`AngelSky.setWorld`): Nachthimmel mit Mond bzw. Abendhimmel mit Sonne. Wolken, Baumkronen und Ranken bleiben die des Dschungels.
- **Werkzeuge:** `?world=neon|dunes` (nur freies Spiel, für Messung und Aufnahmen; Intro zeigt immer den Dschungel); `tools/capture/worlds.mjs`, `tools/capture/block-gallery.mjs` (Bröckelplatte und Feder kommen nur in Dschungel-Chunks vor), `tools/perf/run.mjs --world`, `tools/ui/audit.mjs --world`.
- **Budget** (`phase-5/teil-2/perf-{jungle,neon,dunes}.md`, drei Größen × ×1/×4, Kurs-Bot 30 s in der Welt): Dschungel 23/25 Draw-Calls (Median/Max in der Welt), ≤ 8.577 Dreiecke; Neon 24/27, ≤ 13.592; Dünen 19/20, ≤ 7.827; Maximum über alles 44 Calls / 18.553 Dreiecke (Bilder am Tor); CPU p95 ≤ 1,3 ms bei ×4; 0 Shader-Links; Speicher +0,1 bis +0,6 MB/min. Alles im Budget.
- **Abnahme:** 301 Node-Tests grün; side-, angel-, ui-, homepage-browser grün; UI-Audit „Alle Regeln erfüllt“ in allen drei Welten (`phase-5/teil-2/ui-audit.txt`, kleinster Kontrast Neon 8,03, Dünen 5,27); keine Datei ≥ 300 Zeilen, kein console.log, Schildertexte in `i18n/`.
- **Offen:** σ80 (Phase 9). Sonnen- und Schilder-Halos sind dithered Scheiben (Stil der Dschungel-Halos), wirken groß; Hitzeflimmern der Dünen nicht gebaut; Engel-Abschnitt außer dem Himmel noch im Dschungel-Look; Hochbahn und Regen nur in einer Ebene; Federfläche und Bröckelplatte stecken nur in Dschungel-Chunks und kommen in Neon und Dünen im Spiel nicht vor; ihre Form dort ist nur über die Galerie belegt.
- **Belege:** `research/…/phase-5/teil-2/` – `nachher/<größe>-<welt>-<bild>.png` (start, flight, grind, push, brake, signature, kicker, slope, mover, beats, cassette, post, gate, gate-dissolve, crash; Grind von Dschungel/Dünen mit Seed 7 als `…-grind-seed7.png`; `…-block-<baustein>.png` aus der Galerie), `vorher/` (Altwelten, Start und Sturz), `vergleich/` (vorher | nachher), `labor-teil-2.md`, `perf-*.md`, `ui-audit.txt`.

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
