# Jungle Ride (skate-3d): Relaunch-Design

**Datum:** 2026-11-14
**Betrifft:** `skate-3d/` (das 2D-Spiel unter `/game.html` bleibt unverändert)
**Umsetzungsplan:** `docs/superpowers/plans/2026-11-14-skate-3d-relaunch.md`
**Belege:** `docs/superpowers/research/2026-11-14-skate-3d-relaunch/` (Messskripte, Recherche-Berichte mit Quellen, Referenzbilder)

Dieses Dokument legt fest, **was** gebaut wird und **warum**. Zahlen mit dem Zusatz „Startwert" sind Ausgangspunkte, die im Balancing-Labor (Abschnitt 11) nachgestellt werden. Alles andere ist Entscheidung.

---

## 1. Ist-Analyse (gemessen am 2026-11-14)

Ausgangsstand: 80 von 80 Node-Tests grün, Regelversion `side-jungle-v4`.

### 1.1 Spielmechanik

| Befund                              | Messwert                                                                                                                                                                                                                    | Folge                                                                                                   |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Tricks sind Zufall                  | `pickTrick()` würfelt aus 19 Tricks                                                                                                                                                                                         | Der Spieler drückt eine Taste und schaut zu. Kein Ausdruck, keine Wiederholungsstrafe möglich           |
| Zufall bestraft                     | 29,3 % der gewürfelten PRO-Tricks scheitern beim Sprung auf die obere Rail an zu wenig Flugzeit; in 27 % dieser Sprünge kann ein PRO-Trick nie fertig werden                                                                | Combo-Verlust ohne eigenes Zutun                                                                        |
| Tempo ist ein Timer                 | 31 auf 130 km/h in 18,3 s, danach für immer konstant                                                                                                                                                                        | Die ganze Schwierigkeit steckt in den ersten 18 s, danach passiert nichts Neues mehr                    |
| Schwierigkeit ist eine Klippe       | Bot mit menschlicher Zeitstreuung: σ 40 ms überlebt immer 90 s, σ 80 ms zu 50 %, σ 120 ms stirbt im Median nach 25 s, σ 160 ms nach 8,9 s                                                                                   | Wer das Maximaltempo nicht beherrscht, stirbt genau dort. Wer es beherrscht, spielt endlos dasselbe     |
| Das Problem ist Sicht, nicht Timing | Sprungfenster ohne Lenken im Median 667 ms bei Höchsttempo, nie leer. Aber: die Nahkante des Ziels ist erst 0,75 s vor dem letzten möglichen Absprung im Bild (schlechteste 10 %: 0,45 s), die Fernkante gar nicht (0,00 s) | Man springt blind. 49 bis 53 % der Tode passieren vor kurzen Präzisionsplattformen, rund 30 % vor Rails |
| Absprungpunkt unintuitiv            | Idealer Absprung liegt bei Höchsttempo 7,8 m vor der Kante (bis 16 m), der späteste 3,9 m dahinter                                                                                                                          | „An der Kante springen" ist falsch, das Spiel sagt es aber nirgends                                     |
| Welten rauschen vorbei              | Perfekter Bot: Neonstadt nach 16,8 s (obere Route 12,6 s), Ägypten nach 39,6 s (24,5 s). Bot mit σ 120 ms: Median-Score 6.366, Ägypten wird nie erreicht                                                                    | Gute Spieler sehen den Dschungel 13 s, normale Spieler sehen Welt 3 nie                                 |
| Monotoner Rhythmus                  | 62 % der Zeit in der Luft, 30 Sprünge pro Minute, längster Grind 1,4 s, drei Motivfolgen mit je sechs Bausteinen                                                                                                            | Nach 30 s ist alles gesehen                                                                             |
| Punkte kommen vom Multiplikator     | 50 bis 74 % der Trick- und Grindpunkte entstehen durch den Multiplikator, Distanz macht nur 10 bis 26 % aus                                                                                                                 | Grundsätzlich gut, aber ohne Trickwahl nicht steuerbar                                                  |

Reproduzieren: `node docs/superpowers/research/2026-11-14-skate-3d-relaunch/lab-prototypen/balance/q2-q4-windows.mjs` (ebenso `q1`, `q5`, `q6`). Ergebnisse liegen in `…/balance/ergebnisse/`.

### 1.2 Bild

Referenzbilder: `…/research/2026-11-14-skate-3d-relaunch/bilder/ist-*.jpg`.

1. **Spielfläche und Kulisse sind nicht zu unterscheiden.** In Ägypten liegen Sandsteinplattformen vor Sandsteinpyramiden (`ist-desk-10-egypt.jpg`). Im Dschungel sehen die Deko-Ruinen aus wie Landeflächen und liegen durch die Kameraneigung genau auf Höhe der oberen Rail (`ist-desk-04-grind.jpg`).
2. **Die Figur schrumpft.** Höhe am Bildschirm: 136 auf 61 px (1440×900), 74 auf 36 px (Handy quer), 37 auf 17 px (Handy hoch, `ist-phone-05-fast.jpg`). Das Herauszoomen frisst zudem das Tempogefühl.
3. **Kein Himmel, kein Boden, keine Lichtrichtung.** Einfarbiger Hintergrund, das untere Bilddrittel ist eine leere Farbfläche.
4. **Rauschen statt Pixel-Art.** Jeder Quader trägt dieselbe 32×32-Zufallstextur, gestreckt auf jede Größe. In Bewegung flimmert das, weil der Welt-Scroll nicht auf das Pixelraster gerundet wird und der Zoom stufenlos ist.
5. **Unscharfe Skalierung.** `Math.ceil(innerWidth / factor)` ergibt kein ganzzahliges Verhältnis von Geräte-Pixel zu Spiel-Pixel.
6. **Die Figur ist nicht mehr der Spieler.** Siehe `bilder/figur-sprite-vs-3d-modell.png`: links das Original-Sprite aus dem 2D-Spiel, rechts das 3D-Modell aus Quadern. Gesicht, Bart, Kopfhörer, Statur und Schattierung des Originals fehlen.

### 1.3 Technik und Bedienung

| Befund                                   | Messwert                                                                                                                                                                                                                                      |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Draw-Calls pro Bild (Dschungel, 720×450) | Median 264, davon 130 nur für den Schattenwurf. Beim Crash bis 422                                                                                                                                                                            |
| Dreiecke pro Bild                        | Median 235.000, davon 142.000 im Schatten-Durchgang                                                                                                                                                                                           |
| Figur                                    | 44 Mesh-Teile, 10 Materialien, 1.676 Dreiecke, 13 Knochen, keine Animationsclips. Kostet mit Schatten rund 88 Draw-Calls                                                                                                                      |
| Partikel                                 | 260 einzelne Meshes                                                                                                                                                                                                                           |
| Shader                                   | 12 Programme beim Start, 29 nach einem Lauf durch alle Welten. 17 werden also mitten im Spiel kompiliert. Ein gemessener Hänger von 264 ms fiel mit vier Programm-Links zusammen (kann durch den Mess-Eingriff „Schatten aus" ausgelöst sein) |
| Speicher                                 | Stabil: Puffer und Texturen wachsen nach dem ersten Lauf nicht weiter                                                                                                                                                                         |
| Textgrößen                               | Im Spiel 20 bis 29 Textelemente unter 11 px, kleinste 6 px. Kontrast überall ausreichend                                                                                                                                                      |
| Touch-Tasten                             | 50×56, 48×56 und 78×56 px mit 8 px Abstand                                                                                                                                                                                                    |
| Endscreen Handy quer                     | „NOCH EINE LINE" liegt 154 px unter dem sichtbaren Bereich, man muss scrollen                                                                                                                                                                 |
| Weg zurück ins Spiel                     | 2,4 s Explosion, dann Dialog, dann Klick. Kein Tastenkürzel                                                                                                                                                                                   |
| Code                                     | `game.js` 480 Zeilen dichter Code, Texte fest im Code und im HTML, teils „ae/oe/ue" statt Umlauten, `CLAUDE.md` beschreibt nur das 2D-Spiel                                                                                                   |

---

## 2. Leitsätze

1. **Du entscheidest den Trick.** Jede Taste hat eine Bedeutung. Kein Zufall bei Tricks.
2. **Halten baut auf, Loslassen fängt.** Eine Regel für Flips, Spins und Grabs: je länger gehalten, desto mehr Punkte; wer beim Aufsetzen noch hält, stürzt. Spätes Fangen ist die Kür.
3. **Tempo ist Belohnung, kein Timer.** Sauberes Fahren macht schneller, Fehler bremsen. Die Schwierigkeit regelt sich selbst.
4. **Erst sehen, dann springen.** Das Ziel ist immer rechtzeitig im Bild und trägt eine eindeutige Formensprache.
5. **Sofort wieder drin.** Vom Sturz bis zum nächsten Lauf höchstens 1,5 s.
6. **Das bin ich.** Die Figur entspricht dem Original-Sprite. Die Welten greifen die Stimmung der alten Pixel-Hintergründe auf.

---

## 3. Spielregeln v5 (Regelversion `ride-v5`)

> **Geändert nach Gate C am 2026-11-22.** Grund: Der Nutzer gab Gate C nicht frei („Langweilig, zu langsam und man muss ja eigentlich nur Leertaste drücken. Man muss sich gar nicht mehr bewegen.“). Beschlossen: schneller, Push und Bremse werden nötig, Tricks geben Tempo, schwerer. Alte Werte stehen jeweils in Klammern.

> **Geändert nach Gate C, 2. Vorlage, 2026-11-22.** Grund: Der Nutzer gab Gate C wieder nicht frei („Der Spieler ist nicht frei beweglich, sondern das stoppt so merkwürdig. Also wenn ich A drücke, dann habe ich eigentlich gar keine Bewegung. Und D. Und bei D ist dieses Anpuschen ist auch relativ unbeweglich.“). Ursache: Die Kamera fuhr mit dem Bodentempo samt Push mit, die Figur stand fest bei ihrem Ankerpunkt; Push und Bremse sah man nur am Hintergrund. Beschlossen: Die Figur bewegt sich mit A/D sichtbar im Bild, in der Luft gibt es eine schwächere Luftsteuerung.

### 3.1 Steuerung

| Aktion                                                       | Tastatur             | Touch                    | Gamepad                |
| ------------------------------------------------------------ | -------------------- | ------------------------ | ---------------------- |
| Im Bild nach vorn / zurück: am Boden Pushen / Bremsen, in der Luft Luftsteuerung | D oder → / A oder ←  | zwei Tasten links        | Stick oder Steuerkreuz |
| Springen (Ollie). In der Luft halten: Spin                   | Leertaste            | große Taste rechts unten | A                      |
| Flip (in der Luft halten)                                    | W oder ↑             | Taste rechts, darüber    | X                      |
| Grab (in der Luft halten)                                    | S oder ↓             | Taste rechts, daneben    | B                      |
| Pause                                                        | P oder Esc           | Pause-Taste              | Start                  |
| Neustart nach Sturz                                          | Leertaste oder Enter | Tippen                   | A                      |

Es gibt keine PRO-Taste und keine LAND-Taste mehr. Alle Eingaben laufen über eine gemeinsame Aktionstabelle (`input/actions.mjs`), Tasten sind umbelegbar.

### 3.2 Bewegung

- Schwerkraft 32, Absprunggeschwindigkeit 16,8 (Startwerte). Flugzeit auf gleicher Höhe 1,05 s, Sprunghöhe 4,4. Grund: kürzere Flüge bringen das Ziel früher ins Bild (Abschnitt 5).
- **Grundtempo je Etappe**, nicht je Sekunde: `min(19, 13 + 1,5 × Etappe)` m/s (vorher `min(16, 9,5 + 1,1 × Etappe)`). Die ersten 2 s eines Laufs rollen von 10 auf 13 an (vorher 6 s von 7,5 auf 9,5).
- **Flow-Stufe** multipliziert: Cruise ×1,00, Flow ×1,05, Fire ×1,10 (vorher ×1,12 / ×1,25), weil gelandete Tricks jetzt eigenes Tempo geben.
- **Trick-Schub:** Jede gelandete Trick-Landung legt einen Schub auf das Tempo: PERFECT +8 %, CLEAN +5 %, SKETCHY +2 %, zusammen höchstens +8 %. Er klingt mit 1,2 % pro Sekunde ab (Phase 5 Teil 2, vorher 3 %: auf der Chunk-Strecke liegt etwa alle 2,7 s ein Absprung, ein CLEAN-Schub war vorher schon vor dem nächsten verbraucht), Bremsen verbraucht ihn (60 % pro Sekunde), ein BAIL löscht ihn. **Untergrenze:** Ohne Tricks fällt das Tempo auf das Etappen-Grundtempo zurück, nie darunter (außer durch Bremsen oder Bail). Höchsttempo damit 19 × 1,10 × 1,08 ≈ 22,6 m/s (vorher 20 m/s); mit Push bis ≈ 32 m/s.
- **Pushen und Bremsen** ersetzt den freien Seitenversatz: Faktor 0,5 bis 1,45 (vorher 0,85 bis 1,15), am Boden mit 5 pro Sekunde änderbar (volle Wirkung nach 0,09 s bei D und 0,10 s bei A; nach Gate C, 2. Vorlage, vorher 3,5 pro Sekunde und 0,13 s, Grund: „relativ unbeweglich“). Push × Bail fällt nie unter 0,5 (eine Luftsteuerung mit A darf allein darunter). Pushen löst einen Bail dreimal so schnell. Die Figur hat eine echte Weltposition, die Kamera folgt ihr. `run.x` entfällt.
- **Bodentempo = Fahrtempo + Eigentempo** (seit Gate C, 2. Vorlage): Das Fahrtempo ist Etappe × Flow × Trick-Schub × Grind (in der Luft das Absprungtempo), damit fährt die Kamera. Push, Bremse, Luftsteuerung und Bail sind das Eigentempo der Figur; die Differenz bewegt sie im Bild (Abschnitt 5). Push-Lücken und Bremssteine brauchen weiter ihre Eingabe, die Markierungen bleiben.
- **Luftsteuerung** (seit Gate C, 2. Vorlage; vorher wirkte nur die beim Absprung gehaltene Taste noch 0,25 s, in der Luft gedrückte Pfeile waren nur Trick-Varianten): Nach einem Sprung verschiebt A/D den Faktor um höchstens ±0,15 um den Absprungwert, mit 1 pro Sekunde (volle Wirkung nach 0,15 s); ohne Taste kehrt er dorthin zurück. Ein Sprung wird so um bis zu rund 15 % länger oder kürzer. Beim Abrollen von einer Kante bleibt der Faktor (keine Luftsteuerung ohne Sprung), damit die Coyote-Weite der Push-Lücken stimmt. Die Pfeile bleiben zugleich Trick-Varianten (mit Flip: Pop Shuvit / Heelflip, mit Grab: Nosegrab / Melon). Luftsteuerung allein schafft keine Push-Lücke und keinen Bremsstein (Abschnitt 4.2).
- Warum 0,5/1,45 statt der beschlossenen „etwa 0,65 bis 1,4“: Das Fenster einer Push-Lücke ist etwa (Flugzeit + Coyote) × (1 − 1/Push); erst mit 1,45 bleibt es bei Fire über 300 ms. Bremssteine brauchen 0,5, damit der gebremste Sprung vom Stein mindestens 300 ms Fenster hat. Die Sprungphysik bleibt aus demselben Grund (kürzere Flüge verkleinern das Push-Fenster).
- Coyote-Zeit 0,12 s und Sprungpuffer 0,15 s bleiben.

### 3.3 Tricks

Drei Familien, jede durch Halten in der Luft:

| Familie | Eingabe                                           | Ablauf                                                                                   | Grundpunkte                 |
| ------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------- |
| Flip    | Flip halten                                       | Eine Brettdrehung dauert 0,32 s. Antippen gibt genau eine. Weiterhalten gibt die nächste | 100, 150, 200 je Drehung    |
| Spin    | Springen halten (ab 0,12 s Haltezeit in der Luft) | 180° in 0,26 s                                                                           | 100 je 180°, ab 540° je 150 |
| Grab    | Grab halten                                       | Pose nach 0,1 s, Punkte ab 0,25 s                                                        | 150 pro Sekunde             |

- **Loslassen fängt:** Ein Flip dreht nach dem Loslassen die laufende Drehung fertig, wenn sie über die Hälfte ist, sonst zurück. Ein Spin rastet auf das nächste Vielfache von 180° ein (höchstens 0,1 s). Ein kurzes versehentliches Halten bleibt damit folgenlos.
- Flip und Spin gehen gleichzeitig, Grab und Spin auch. Flip und Grab nur nacheinander.
- Die Richtungstaste beim Auslösen wählt die Variante: Flip mit ← ist ein Heelflip, Grab ohne Richtung ein Indy, mit → ein Nosegrab, mit ← ein Melon. Varianten zählen als eigene Tricks.
- **Namen** entstehen aus der Kombination (`sim/trick-names.mjs`): 1 Flip = Kickflip, 2 = Double Kickflip, Flip + 180° = Varial Kickflip, Flip + 360° = 360 Flip, nur Spin = Frontside/Backside 180/360/540/720, Grab + Spin = „Indy 360". Alle 19 bisherigen Namen und Posen aus `trick-pose.mjs` bleiben erhalten und werden als Bausteine wiederverwendet.
- **Specials** ersetzen die PRO-Tricks: Solange SPECIAL aktiv ist (Abschnitt 3.6), wird aus Grab Superman, Christ Air oder Rocket Air (je nach Richtung), aus Spin ab 540° ein 900, McTwist oder Rodeo 900, aus drei Flips mit Spin ein Triple Varial. Doppelte Punkte.

### 3.4 Landung

Beim Aufsetzen wird geprüft, ob jede Trickkomponente sicher ist: Brett höchstens ±20° aus der Waage, Körper höchstens ±30° neben einem Vielfachen von 180°, Grab seit mindestens 0,12 s gelöst.

| Ergebnis | Bedingung                                                                                    | Folge                                                             |
| -------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| PERFECT  | Alles sicher und die letzte Trick-Taste wurde in den letzten 0,20 s vor dem Aufsetzen gelöst | +50 % auf die Punkte dieses Flugs, Flow +28 (vorher +18), kurzer Treffer-Stopp |
| CLEAN    | Alles sicher                                                                                 | Punkte zählen, Flow +16 (vorher +10)                                           |
| SKETCHY  | Genau eine Komponente knapp daneben (Flip oder Spin bis ±60°, Grab zu spät gelöst)           | Halbe Punkte, kein neues Combo-Glied, Flow −15                    |
| BAIL     | Sonst                                                                                        | Offene Combo weg, Trick-Schub weg, Tempo ×0,7 für 0,8 s, Flow −45. Kein Tod |

Ein Sprung ohne Trick wird nicht bewertet. Eine Landung nach 180° (oder 540°) wechselt den Stand, das gibt einen kleinen Switch-Bonus.

### 3.5 Grinds

- Einstieg wie bisher: von oben auf der Rail landen.
- Die gehaltene Richtung beim Aufsetzen wählt den Grind: nichts = 50-50, → = Nosegrind, ← = 5-0, Grab gehalten = Boardslide.
- 100 Punkte Einstieg plus 70 pro Sekunde, obere Rails ×1,5. Flow +9 pro Sekunde (vorher +5; netto +4, weil die Leiste jetzt immer sinkt), Tempo +3 % während des Grinds.
- Rails dauern 2 bis 4 s statt höchstens 1,4 s. Das Rail-Ende blinkt in den letzten 0,6 s. Abspringen mit Trick zählt als Combo-Glied.
- Kein Balance-Balken in der Grundversion (optional später als „Pro-Modus").

### 3.6 Combo, Flow und Punkte

- **Combo:** `Wert = Summe der Grundpunkte × Anzahl der Glieder` (Deckel 12). Derselbe Trick in derselben Combo zählt 100, 75, 50, 25 %.
- **Sichern:** Nach der Landung auf einer Plattform läuft ein Ring um die Figur 1,0 s ab. Ein neuer Trick oder Grind vorher verlängert die Combo, sonst wird sie gutgeschrieben. Die Regel „ruhig rollen" entfällt.
- **Flow-Leiste 0 bis 100** (Gewinne geändert in Phase 5 Teil 2, 2026-11-22: CLEAN +10 → +16, PERFECT +18 → +28, Grund: auf der Chunk-Strecke landet ein Trick-Fahrer nur noch rund 0,36 Tricks pro Sekunde statt 0,54 und grindet ein Drittel so oft, die Leiste blieb unter dem Abfall von 5 pro Sekunde, SPECIAL kam fast nie; Nutzerentscheid Gate C „Tricks bringen Tempo“): gefüllt durch saubere und perfekte Landungen, Grind-Sekunden und gesicherte Combos mit mindestens drei Gliedern (+12). Sie sinkt über die ganze Leiste um 5 pro Sekunde bis 0 (vorher 2,5 pro Sekunde nur über 34). Stufen bei 34 (Flow) und 67 (Fire). Bei 100 startet **SPECIAL** für 8 s (Specials frei, Punkte ×2), danach steht die Leiste auf 60.
- **Distanz:** 1 Punkt pro Meter. **Etappenziel:** 500 × Etappennummer.
- **Tod:** nur durch Sturz in die Tiefe. Niedrige Hindernisse verursachen einen Bail.

### 3.7 Sturz und Neustart

- Sturz-Effekt 0,9 s: ein großer und zwei kleine Pixel-Ausbrüche aus dem vorhandenen Explosionssystem. Die lange Kette aus sieben Explosionen entfällt.
- Die Ergebniskarte fährt währenddessen ein. Ab 0,4 s nach dem Sturz startet Leertaste, Enter oder Tippen den nächsten Lauf.
- Die Namenseingabe erscheint nur bei einem Rekord, als Feld in der Karte. Solange das Feld nicht fokussiert ist, löst keine Taste etwas darin aus.

---

## 4. Strecke

### 4.1 Bausteine

Neue Flächentypen zusätzlich zu Plattform und Rail:

| Typ                 | Verhalten                                                                                            | Welt             |
| ------------------- | ---------------------------------------------------------------------------------------------------- | ---------------- |
| Kicker              | Schräge Fläche, gibt 35 % mehr Flugzeit                                                              | alle             |
| Gefälle             | Schräge nach unten, Flow +8                                                                          | Dünen, Nightpark |
| Bröckelplatte       | fällt 0,5 s nach der ersten Berührung                                                                | Dschungel        |
| Pilz                | Sprungfeder, hoher Flug. Greift die lila Pilze des alten Dschungel-Hintergrunds auf                  | Dschungel        |
| Fahrende Fläche     | Dach einer Hochbahn, fährt mit 30 % des Tempos mit                                                   | Neonstadt        |
| Niedriges Hindernis | Kiste, Wurzel, Klimagerät, Skarabäus-Statue. Berühren = Bail, Überspringen = „Gap"-Bonus             | alle             |
| Beats               | Sammelpunkte, als Bogen entlang der idealen Flugbahn gesetzt. Sie zeigen, wo man abspringt           | alle             |
| Kassette            | Eine pro Etappe auf der riskanten Route. Schaltet eine Musikspur frei                                | alle             |
| Streckenposten      | Pixel-Schild auf der Absprungfläche, zeigt die Art des nächsten Ziels (Pfeil nach oben, „!", Kicker) | alle             |

Schrägen brauchen in der Simulation Flächen mit Start- und Endhöhe. Die Figur folgt der Höhe, der Absprung erbt die Steigung.

### 4.2 Generator

- **Chunk-Bibliothek** (`sim/chunks/*.mjs`): 30 bis 40 von Hand entworfene Abschnitte mit je 3 bis 8 Teilen. Jeder Chunk ist eine Funktion des Etappentempos und trägt `id`, `world`, `difficulty` (1 bis 5), `tags`, `minStage`.
- **Dramaturgie** je Etappe: Aufwärmen, Aufbau, Aufbau, Höhepunkt (Signatur-Chunk der Welt), Erholung, dann von vorn. Kein Chunk zweimal hintereinander. Die ersten 8 s eines Laufs enthalten keinen tödlichen Fehler.
> **Geändert nach Gate C am 2026-11-22.** Grund: Der Nutzer gab Gate C nicht frei („Langweilig, zu langsam und man muss ja eigentlich nur Leertaste drücken. Man muss sich gar nicht mehr bewegen.“). Beschlossen: schneller, Push und Bremse werden nötig, Tricks geben Tempo, schwerer. Alte Werte stehen jeweils in Klammern.

- **Lücken-Regel (freie Sprünge):** Die Lücke wird so bemessen, dass ein Absprung an der Kante bei mittlerer Flow-Stufe in der Mitte der Zielfläche landet: `Lücke = Flugweite(v_mittel) − Länge/2 − 0,5`. Nach einem Bremsziel gilt das gebremste Tempo (×0,5), weil man dort noch bremst. Zielflächen sind mindestens `0,32 s × v_max` lang (Präzision) beziehungsweise `0,5 s × v_max` (normal); normale Ziele und Erholungsflächen werden je Etappe um 10 % kürzer, bis auf diese Untergrenze (vorher fest 0,6 s).
- **Push-Lücke:** länger als jede Landung ohne Eingabe (Abrollen und Sprung in der letzten Coyote-Zeit eingerechnet) plus 0,03 s Reserve. Seit Gate C, 2. Vorlage, kommt die volle Luftsteuerung dazu (`airReach` in `sim/obstacles.mjs`): Wer nur in der Luft D drückt, landet trotzdem in der Lücke; wer am Boden pusht und D in der Luft hält, gewinnt dieselbe Weite dazu, sein Fenster bleibt. Die Absprungfläche trägt am Ende vier orange Pfeile und eine orange Kante, die Coach-Zeile sagt „PUSH-LÜCKE“. Push-Ziele und Push-Absprünge sind so lang wie Erholungsflächen und werden nicht kürzer.
- **Bremssteine:** ein kurzer Stein (0,3 s Cruise-Tempo) oder zwei, dann ein kurzes Bremsziel (0,46–0,50 s). Steine und Ziel stehen so dicht, dass schon der früheste ungebremste Sprung vom Stein über das Ziel fliegt, seit Gate C, 2. Vorlage, auch mit A nur in der Luft (Abstand Deck–Stein und Stein–Ziel um `airReach` kürzer). Blaue Kante und blaue Endbalken, Coach-Zeile „BREMSSTEINE“. Vor Steinen liegt immer eine lange Fläche oder eine Rail (Zeit, um von ×1,45 auf ×0,5 zu bremsen).
- **Abfolge:** 170 m Einrollen ohne Pflicht-Eingabe, danach Zyklen, die jeweils mit einer Push-Lücke beginnen; ab Etappe 3 kommen dichtere Zyklen mit mehr Push-Lücken dazu. Anteil der Sprünge, die Push oder Bremse brauchen: 40 bis 60 % (gemessen 44,6 %).
- **Garantien, als Test und im Labor geprüft** (200 Seeds, sechs Etappen): Jeder Pflichtsprung hat in jeder Flow-Stufe ein Zeitfenster von mindestens 300 ms **mit der richtigen Eingabe** (vorher: ohne Pushen oder Bremsen). Die Nahkante des Ziels ist bei Fire für freie Sprünge und Bremssteine mindestens 0,8 s vor Erreichen der Absprungkante im Bild; bei Push-Lücken sind es die Pfeile (die Lücke ist länger als der Bildausschnitt erlaubt, siehe Abschnitt 11). Keine Pflichtfläche ist unerreichbar.
- Der Kurs hängt nur vom Seed und von der Distanz ab, nie vom Verhalten des Spielers. Tagesline und Ghost bleiben damit vergleichbar.

### 4.3 Etappen und Welten

- Eine Etappe ist 520 m lang (rund 45 s). Reihenfolge: Jungle Ruins, Neon District, Pharaoh Dunes, danach dieselben Welten als Remix (Dämmerung, Regen, Sandsturm) mit höherer Schwierigkeit. Optional kommt Nightpark als vierte Welt dazu (Abschnitt 13).
- **Übergang:** Jede Etappe endet mit einem Tor-Chunk (lange Erholungsfläche durch ein Tor). Beim Durchfahren läuft ein Pixel-Auflöser von 0,5 s, die Palette blendet über. Der HUD-Countdown entfällt.
- Die Punkteschwellen 3.000 und 10.000 entfallen.

---

## 5. Kamera

- **Fester Zoom je Gerät**, kein Herauszoomen mit dem Tempo. Die Sichtbreite liegt bei 34 bis 46 Welteinheiten (Hochformat rund 30).
- **Vorhalt statt Zoom:** Die Figur steht bei 30 % der Bildbreite, mit steigendem Tempo wandert sie auf 15 % (geändert nach Gate C am 2026-11-22, vorher 22 %, Tempo-Spanne jetzt 13 bis 20,9 m/s; Grund: freie Sprünge bei Fire behalten so 0,8 s Vorschau, `tools/lab/camera-variants.mjs`).
- **Freie Bewegung im Bild** (geändert nach Gate C, 2. Vorlage, 2026-11-22; Grund und Zitat in Abschnitt 3; vorher stand die Figur fest am Ankerpunkt, die Kamera fuhr mit dem Bodentempo): Die Kamera fährt mit dem Fahrtempo, die Figur mit dem Bodentempo. Ihr Vorsprung `run.offset` (Welteinheiten, Teil des Run-Zustands, tick-genau und im Replay) wächst mit dem Eigentempo. Eine Kamerafeder zieht ihn zurück: 0,8 pro Sekunde bei 13 m/s bis 2,4 pro Sekunde bei 20,9 m/s, so bleibt der Ankerpunkt tempoabhängig und die Vorschau bei Fire erhalten. Weiche Wände bei 10 % und 65 % der Bezugsbreite (34 Einheiten), in den letzten 30 % davor bremst eine Randkraft (6 pro Sekunde), an der Wand ist hart Schluss. Am schmalen Hochformat klemmt die Zeichnung zusätzlich auf 8 bis 70 % des Bildes.
  - Gemessen (`tools/lab/measure-movement.mjs`): ein Spiel-Pixel pro Bild nach 67 ms (Start) bzw. 50 ms (Fire), vier Spiel-Pixel nach 83 ms; 1 s D bei 13 m/s: 11 % der Bildbreite, nach 3 s 18 %; A bei Fire höchstens 4,7 % (10-%-Wand).
  - **Loslassen: zurückrollen, nicht stehen bleiben.** Gründe: Das Bodentempo ist nach 0,1 s wieder das Fahrtempo, die Sprungweiten freier Sprünge stimmen also unabhängig von der Stelle im Bild; die Vorschau kommt zurück; die Kamera wechselt ihr Tempo stetig (ruhig). Die halbe Strecke ist nach 0,93 s (Start) bzw. 0,33 s (Fire) zurück, ohne Überschwingen.
  - Gegen Zucken: Die Kamera dämpft nur den Ankerteil; der Versatz kommt tick-genau aus der Simulation, der Blickpunkt rastet auf das Spielraster, der Rest-Ausgleich der Spielebene rechnet mit Kamera + Versatz. Kamerafeste Hintergrundebenen (Vordergrund, Fernebene, Fluss) scrollen mit Distanz − Kamera.
- **Vertikal:** Die Kamera folgt der Standhöhe weich und rastet bei der Landung ein.
- **Figurhöhe am Bildschirm:** 48 bis 64 Spiel-Pixel auf allen Geräten, im Hochformat mindestens 36.
- Kamerawackeln nur kurz und nur ohne `prefers-reduced-motion`.

---

## 6. Art-Direction

### 6.1 Die Diorama-Regel

Hintergrund ist Stimmung und Silhouette. Die Spielebene trägt Licht, Sättigung und Kanten. Die Figur hat eine Kontur.

1. **Himmel:** senkrechter Verlauf aus 8 bis 10 Farbbändern mit 2 Pixel breitem Raster-Übergang, dazu Sonne oder Mond.
2. **Fernebene:** die alten 2D-Hintergründe (`assets/images/backgrounds/level1_bg.jpg`, `level2_bg.jpg`, `level3_bg.jpg`), auf rund 270 Pixel Höhe heruntergerechnet, auf die Weltpalette reduziert, gespiegelt aneinandergesetzt. Einmalige Motive (Mond, große Schilder) werden aus der Kachel entfernt und als eigenes, nicht wiederholtes Sprite gesetzt. Das Wasserzeichen unten rechts wird abgeschnitten. Machbarkeit geprüft: `bilder/test-alter-hintergrund-als-fernebene.jpg`.
3. **Mittelebenen (3D):** entsättigt, zur Himmelsfarbe getönt, ohne Kontur, ohne Rauschen.
4. **Spielebene:** hellste und wärmste Werte im Bild. Jede Landefläche trägt oben eine durchgehende helle Kantenlinie in der Akzentfarbe der Welt. Stützen darunter sind dunkel. Rails leuchten und sind mindestens 3 Spiel-Pixel dick. Dunkle Kontur von 1 Pixel.
5. **Boden:** Fluss mit Nebel (Dschungel), nasse Straße mit Spiegelungen und Lichtspuren (Neonstadt), Dünen mit Hitzeflimmern (Dünen). Kein leeres Bilddrittel.
6. **Vordergrund:** fast schwarze Silhouetten, nur am oberen und unteren Rand, nie über der Spielebene.
7. **Farbsperre:** Hinter der Spielebene kommen die Farben der Figur (Petrol, Khaki, Orange) nicht vor.

### 6.2 Paletten

| Welt                       | Himmel oben bis Horizont                          | Silhouetten fern bis nah      | Spielebene (oben, Front, Schatten) | Kante / Rail          |
| -------------------------- | ------------------------------------------------- | ----------------------------- | ---------------------------------- | --------------------- |
| Jungle Ruins (Morgen)      | `#0f3b3a` `#1f5c56` `#2f7a6b` `#8fc7a0` `#d9e6a1` | `#143f3c` `#1c5148` `#2c5a4e` | `#f0dc9a` `#c9a868` `#7d6a45`      | `#b6e36a` / `#ffd76a` |
| Neon District (Regennacht) | `#0a0f24` `#151a3f` `#2a1f55` `#5a2a6e` `#b8457a` | `#11183a` `#1a2450` `#263566` | `#9fb4cc` `#5b6f8c` `#2f3b55`      | `#58e8ee` / `#ff4d7a` |
| Pharaoh Dunes (Abend)      | `#2b1b4a` `#6a2f6b` `#c4506a` `#f08a4b` `#ffc66b` | `#4a2a5e` `#5e3260` `#6d3a55` | `#ffe2a6` `#e2a45c` `#a8683f`      | `#2fc4b2` / `#ffd76a` |

Akzente: lila Pilze `#7a5cd6` im Dschungel, Kontur der Figur `#1a1024`.

### 6.3 Texturen und Licht

- Feste Texeldichte: 16 Texel pro Welteinheit, Kacheln mit Wiederholung statt einer gestreckten Textur pro Quader.
- Von Skripten gezeichnete Muster mit höchstens drei Tönen (Steinfugen, Planken, Stahlplatten). Kein Zufallsrauschen pro Pixel.
- Weil Kamera und Licht feststehen, wird das Licht der Kulisse eingebacken (oben hell, vorn mittel, unten dunkel). Die Schattenkarte entfällt.
- Unter der Figur liegt ein gerasterter Schattenfleck auf der Fläche darunter. Er schrumpft mit der Höhe und verschwindet über einer Lücke. Das ist zugleich die Landehilfe.

### 6.4 Bewegung im Bild

Blätter wiegen in Schritten (10 pro Sekunde), Wasserfall und Regen laufen in ganzen Texeln, Neon flackert, Sand weht. Vögel, Glühwürmchen und eine Hochbahn im Hintergrund. Staub beim Landen, Funken beim Grind, Geschwindigkeitslinien ab Fire, Brettspur in der Deckfarbe. Mit `prefers-reduced-motion` entfallen Wackeln, Linien und Flackern.

---

## 7. Render-Technik

Entscheidungen aus `berichte/rendering-threejs.md`:

1. Bei `WebGLRenderer` bleiben. Kein WebGPU, kein `EffectComposer`.
2. **Ganzzahlige Skalierung:** Die Canvas-Größe wird so gewählt, dass ein Spiel-Pixel genau k Geräte-Pixel groß ist.
3. **Gerasterter Scroll:** Der Welt-Scroll wird auf ganze Spiel-Pixel gerundet, der Rest wird als Verschiebung der fertigen Ebene ausgeglichen. Die Parallaxe-Ebenen runden jeweils für sich.
4. **Ein eigener Nachbearbeitungs-Durchgang:** Die Szene wird in ein Ziel mit Tiefentextur gezeichnet. Kontur aus Tiefenkanten, nur für Spielebene und Figur (Kulisse zuerst, dann Tiefe löschen, dann Spielebene). ACES und sRGB im selben Shader. Raster nur auf Verläufen.
5. **Figur als Laufzeit-Sprite:** Figur und Brett werden in ein festes Ziel von 96×96 Texeln gezeichnet und als gerastertes Rechteck in die Welt gesetzt. Kontur im Sprite-Raum, Animation in 12 Schritten pro Sekunde. So sieht die 3D-Figur aus wie das alte Sprite und behält ihre Auflösung.
6. Toon-Material mit drei bis vier Stufen für die Figur, unbeleuchtete oder eingebackene Materialien für die Kulisse.
7. Partikel und Lichthöfe als je ein `InstancedMesh`. Flächen-Meshes kommen aus einem Pool statt aus Erzeugen und Verwerfen.
8. Alle Shader werden beim Laden vorkompiliert (`renderer.compileAsync`), auch die der späteren Welten.
9. Bei Kontextverlust pausieren und nach `webglcontextrestored` weiterspielen.

**Budget (Abnahme):** höchstens 90 Draw-Calls und 60.000 Dreiecke pro Bild, kein Shader-Kompilieren im Spiel, p95 der Bildzeit unter 20 ms bei vierfacher CPU-Drosselung, Speicherzuwachs unter 2 MB pro Minute.

---

## 8. Die Figur

**Verbindliche Vorlage:** `assets/images/player_body_idle.png`, `player_body_pushing.png`, `player_body_jumping.png`, `skateboard.png`.

Merkmale, die stimmen müssen: kurzes braunes Haar mit hellerer Oberseite, kurzer Vollbart, große dunkle Over-Ear-Kopfhörer mit Bügel, petrolfarbenes T-Shirt mit kurzen Ärmeln, freie Unterarme, khakifarbene Hose, dunkelbraune Schuhe, kräftige Statur, leicht vorgebeugte Haltung. Der Kopf mit Kopfhörern nimmt rund 22 % der Körperhöhe ein. Das Brett ist orange mit dunkler Kontur, die Rollen weiß mit blauer Nabe.

Palette aus dem Sprite gemessen:

| Teil               | Töne von hell nach dunkel               |
| ------------------ | --------------------------------------- |
| Haut               | `#f1a74a` `#e49234` `#cc7526` `#a15b19` |
| Shirt              | `#115464` `#104855` `#0f3b46` `#113136` |
| Hose               | `#b79a47` `#ac8d38` `#91752d` `#725a24` |
| Haar, Bart, Schuhe | `#563514` `#362816` `#281f13`           |
| Glanzlicht         | `#ebcb6d`                               |

Weg:

1. Neues Modell per Blender-Skript `skate-3d/blender/create_rider_v2.py` (Blender 5.2 ist installiert, läuft ohne Fenster): organische Formen statt Quader, rund 2.000 Dreiecke, eine Textur von 128×128 in der Sprite-Palette mit drei bis vier Tönen je Material. Gesicht, Bartkante und Kopfhörer werden als Pixel gemalt.
2. Skelett mit rund 17 Knochen (zusätzlich Hals, Schultern, Hände, Füße).
3. Gebackene Clips: Rollen, Pushen (die Pose aus `player_body_pushing.png`), Hocke und Absprung (die Pose aus `player_body_jumping.png`), Flug, Landung, Bail, Bremsen, vier Grind-Posen. Tricks liegen als prozedurale Schicht darüber.
4. Mesh-Teile nach Material zusammenfassen: höchstens 6 Draw-Calls.
5. **Vergleichsblatt:** Das Skript `tools/art/likeness-sheet` rendert Idle, Push und Hocke in 64 Pixel Höhe neben die drei Original-Sprites. Dieses Blatt ist die Vorlage für die Freigabe (Gate B).

Ausweichweg, falls drei Runden nicht zur Ähnlichkeit führen: Der Nutzer erzeugt mit seinem Bildwerkzeug ein Blatt mit Vorder-, Seiten- und Rückansicht im Stil des Sprites. Daraus entsteht entweder eine genauere Textur oder ein Sprite-Satz für die Figur.

---

## 9. Ton

- **Effekte mit ZzFX** (MIT, rund 1 kB, wird in `vendor/` abgelegt): Ollie, Landung je Untergrund (Stein, Holz, Metall), Rollgeräusch, Grind mit Tonhöhe nach Tempo, Fangen, Perfect, Bail, Beat, Kassette, Tor, Menü.
- **Musik aus einem eigenen Schritt-Sequenzer** (rund 150 Zeilen, Vorausplanung gegen `AudioContext.currentTime`): vier Stimmen je Welt hinter eigenen Lautstärkereglern. Cruise spielt Bass und Schlagzeug, Flow nimmt die Fläche dazu, Fire die Melodie, SPECIAL eine Oktave höher. Wechsel immer zum nächsten Takt.
- Stil: Dschungel mit Breakbeat um 160 Schläge (der Name passt), Neonstadt als Synthwave um 100, Dünen mit phrygischer Skala um 110.
- **Stand 2026-11-28 (Runde 2 nach der Hörprobe: „mehr Auswahl“):** je Welt drei Stücke, für den Engel zwei, jedes 16 Takte in zwei Teilen (A/B) mit eigenem Fill am Ende jedes vierten Takts; kein 4-Takt-Block kommt unverändert wieder, auch nicht bei Cruise. Dschungel: „Kronendach“ (160, D-Dorisch), „Lianenschwung“ (150 im 12/8-Takt, A-Dorisch), „Wasserfall“ (172, G-Dorisch). Neon: „Nachtlinie“ (100, a-Moll), „Leuchtreklame“ (112, d-Moll), „Regen auf Glas“ (92 im 12/8-Takt, e-Moll). Dünen: „Karawane“ (110, E-Phrygisch), „Sonnenbarke“ (122, A-Phrygisch-Dominant), „Skarabäus-Tanz“ (104 im 12/8-Takt, D-Phrygisch). Engel: „Aufwind“ (144, G-Lydisch), „Himmelsleiter“ (152, D-Lydisch). Das jeweils erste Stück hält den Stil der Zeile darüber, die weiteren weichen im Tempo oder in der Taktart bewusst ab. Auswahl reihum je Welt (`audio/song-rotation.mjs`): jeder neue Lauf, jedes Etappentor und jeder Engel-Flug nimmt das nächste Stück, nie zweimal dasselbe, Wechsel am Taktstrich; nur der Lauf direkt vom Startbild behält dessen Stück, damit dort weiter nur der Filter aufgeht.
- **Dauerfeuer des Engels (Stand 2026-11-28, „der Feuer-Sound ist zu laut“):** höchstens ein Tick je Salve, mindestens 10 dB unter Landung, Treffer und Abschuss (auch A-bewertet), und der Strom wird mit höherer Schussrate etwas leiser, nie lauter (`audio/fire-sound.mjs`).
- **Kopfhörer-Motiv:** Im Menü klingt die Musik gedämpft, beim Start geht der Filter auf, beim Bail klappt er kurz zu.
- Ton ist nach dem ersten Tippen an, der Schalter bleibt sichtbar, die Wahl wird gespeichert. Auf iOS: Kontext in der Geste starten, bei `interrupted` wieder aufnehmen, Stummschalter respektieren.
- Android: kurze Vibration bei Landung und Bail, abschaltbar. iOS hat keine verlässliche Vibration und bekommt keine.

---

## 10. Oberfläche

- **Im Spiel:** oben links klein der gesicherte Score und die Etappe. Am unteren Rand links die Flow-Leiste mit Stufenmarken. Alles andere hängt an der Figur: Trickname und Punkte steigen neben ihr auf, der Combo-Wert mit Ring steht über ihr. Etappenfortschritt als dünne Linie am oberen Rand mit Tor-Marke.
- Es entfallen: Tempo in km/h, die drei Challenge-Zähler, die Box „Punkte fehlen", die Hinweiszeile unten.
- **Text:** mindestens 12 px, Zahlen in Tabellenziffern. Zwei selbst gehostete Schriften mit freier Lizenz (eine schmale Display-Schrift, eine gut lesbare Pixel- oder Mono-Schrift), als `woff2`, nur lateinischer Zeichensatz mit Umlauten.
- **Touch:** Tasten mindestens 64×64 px, Springen 96×96, Abstand mindestens 12 px, innerhalb der sicheren Ränder. Querformat: halbtransparent in den unteren Ecken. Hochformat: „Handheld-Layout", das Spielfeld oben (rund 55 % der Höhe), die Tasten darunter und nie über dem Spielfeld. Einmaliger Hinweis, dass es quer besser geht.
- **Einstieg:** Der erste Lauf ist die geführte „Erste Line" (60 s, feste Chunk-Folge). Hinweise erscheinen als Tastensymbol über der Figur genau in dem Moment, in dem die Aktion gebraucht wird: springen, pushen und bremsen, grinden, Flip halten und loslassen. Die Hilfe schrumpft auf eine Bildschirmseite.
- **Ergebniskarte:** Score, Abstand zur Bestleistung, beste Combo mit Trickfolge, Todesursache als ein Satz mit Tipp, Fortschritt der drei Missionen, „Nochmal" und „Teilen". Passt ohne Scrollen auf 844×390.
- **Sprache:** Deutsch mit echten Umlauten, alle Texte in `i18n/strings.de.mjs`. Englisch wird vorbereitet, aber nicht gebaut.
- **Barrierefreiheit:** überall pausierbar, 3-2-1 beim Fortsetzen, Schalter für reduzierte Bewegung (Vorgabe aus dem System), kein flächiges Blitzen, Signale nie nur über Farbe, Assist-Modus (Tempo 80 %, Runs zählen auf einer eigenen Liste).

---

## 11. Balancing-Labor

Das Labor wird Teil des Repos (`skate-3d/tools/lab/`) und Teil der Abnahme. Vorarbeit: `…/lab-prototypen/balance/`.

Geändert nach Gate C am 2026-11-22 (Grund siehe Abschnitt 3): „Heute“ ist der Stand von Phase 3 (Gate C, `…/gate-c/labor-phase-3.md`), „2. Vorlage“ der Stand nach der ersten Überarbeitung (`…/gate-c/labor-gate-c-2.md`). Geändert nach Gate C, 2. Vorlage, 2026-11-22 (Grund und Zitat in Abschnitt 3): „Gemessen“ ist der Stand mit freier Bewegung und Luftsteuerung (`…/gate-c/labor-gate-c-3.md`), dazu drei neue Zeilen zur Bewegung im Bild.

| Kennzahl | Heute (Phase 3) | Ziel v5 | 2. Vorlage | Gemessen |
| --- | --- | --- | --- | --- |
| Überleben, Bot mit σ 80 ms (Median) | 300 s | 60 bis 150 s | 212 s | 267 s (verfehlt, siehe unten) |
| Überleben, Bot mit σ 120 ms | 130 s | 30 bis 80 s | 35 s | 33 s |
| Überleben, Bot mit σ 160 ms | 38 s | 10 bis 40 s | 16 s | 16 s |
| Erste Etappe geschafft, Bot mit σ 120 ms | 83 % | 40 bis 70 % | 45 % | 42,5 % |
| Überleben, Bot der nur springt (Median) | kam überall durch | unter 20 s | 16,8 s | 16,8 s |
| Anteil Sprünge, die Push oder Bremse brauchen | 0 % | 40 bis 60 % | 44,6 % | 44,6 % |
| Kleinstes Sprungfenster mit der richtigen Eingabe | 317 ms (ohne Eingabe) | mindestens 300 ms in jeder Flow-Stufe | 317 ms | 300 ms |
| Tempo ohne Tricks gegenüber Trick-Bot | gleich | messbar langsamer (höchstens 95 %; seit Phase 5 Teil 2 höchstens 85 %) | 82 % | 81 % (Phase 5 Teil 1: 94 %, Teil 2: siehe `phase-5/teil-2/labor-teil-2.md`) |
| SPECIAL je Etappe, Trick-Bots mit σ 120 ms (Median, seit Phase 5 Teil 2) | – | mindestens 1 | – | Teil 1: 0 (Ø 0,0–0,5 je Lauf) |
| Nahkante im Bild vor der Absprungkante (Fire), freie Sprünge und Bremssteine | 0,87 s | mindestens 0,8 s | 0,89 s | 0,89 s |
| Push-Pfeile im Bild vor der Absprungkante (Fire) | entfällt | mindestens 0,8 s | 0,93 s | 0,93 s |
| Vom Spieler unverschuldete Trick-Abbrüche | 0 % | 0 | 0 % | 0 % |
| Reaktion: Tastendruck bis 1 Spiel-Pixel pro Bild (A/D am Boden) | Figur stand fest | höchstens 200 ms | entfällt | 67 ms |
| Weg im Bild nach 1 s D bei 13 m/s (nur dokumentiert) | 0 % | – | 0 % | 11 % |
| Vorschau-Verlust durch den Versatz bei Fire, Bot σ 80 ms (p90, nur dokumentiert) | entfällt | – | entfällt | 0,00 s (3,3 % der Sprünge später, höchstens 0,71 s) |
| Anteil Flugzeit (nur dokumentiert) | 54,8 % | 40 bis 50 % | 61,8 % | 61,3 % |
| Längster Grind (nur dokumentiert) | 2,3 s | 2 bis 4 s | 4,5 s | 4,6 s |

- **Nach der 2. Vorlage:** Die Strecke ist eine andere (Push-Lücken länger, Steine und Bremsziele dichter um die Luftsteuerung), deshalb verschieben sich alle Laufwerte leicht. Das kleinste Fenster von 300 ms ist ein einzelner freier Präzisionssprung bei Fire (Seed 887559774), nicht die Luftsteuerung; Push-Lücken haben weiter mindestens 317 ms. σ 80 stieg von 212 auf 267 s, weil die Luftsteuerung mit dem Fahrtempo wächst und gute Spieler bei Flow und Fire mehr Spielraum gewinnt; eine schnellere Luftsteuerung (3,5 pro Sekunde) änderte daran nichts (268,8 s).
- **σ 80 ms verfehlt:** Mit Fenstern ≥ 300 ms ist das Sturzrisiko je Sprung bei σ 80 klein (Gauß-Rand); es höher zu machen, ohne σ 120 unter 30 s und die erste Etappe unter 40 % zu drücken, gelingt mit keiner gemessenen Variante (kürzere Steine 0,24/0,40: σ 80 124 s, aber σ 120 25 s und erste Etappe 30 %). Entscheidung beim Nutzer (Gate C).
- **Nahkante bei Push-Lücken:** Bei Fire mit Push fliegt man mit ≈ 32 m/s, die Lücke ist ≈ 23 Einheiten lang; 0,8 s Vorschau bräuchte ≈ 47 Einheiten vor der Figur, mehr als der feste Zoom (34 bis 46) zeigt. Gemessen 0,22 s (Desk) und 0,31 s (844×390), seit der Luftsteuerung (längere Push-Lücken) 0,13 s und 0,22 s. Ersatz: Die Pfeile auf der Absprungfläche sind mindestens 0,93 s vorher im Bild, die Push-Lücke ist damit ohne das Ziel lesbar.

Die Bots müssen für v5 neue Eingaben lernen (Halten, Loslassen, Pushen). Ein „Trick-Bot" hält Flip für n Drehungen und lässt mit Streuung los. Seit Gate C lesen alle Bots die Markierung (Push-Lücke, Steine, Bremsziel), springen erst, wenn das Tempo steht, und zielen mit Gauß-Streuung σ auf die Mitte des Druckfensters.

---

## 12. Drumherum

- **Missionen:** immer drei aktiv, rund 45 in 15 Sätzen, in fester Reihenfolge. Jeder Satz enthält eine neue Mechanik und zwei Dinge, die ohnehin passieren. Ein fertiger Satz hebt das Sponsor-Level und schaltet Decks, Rollenspuren und Remix-Welten frei. Die drei bisherigen Board-Challenges gehen darin auf, freigeschaltete Farben bleiben erhalten.
- **Tagesline:** ein Kurs pro UTC-Tag, beliebig viele Versuche, der beste zählt, mit Ghost. Der Ghost wird aus dem Eingabeprotokoll abgespielt (mit Tricks), nicht mehr aus Positionsproben.
- **Teilen:** Textzeile mit Tag, Distanz, Etappe und bester Combo plus Link, dazu eine Bildkarte 1200×630 aus einem 2D-Canvas. Kette: Datei teilen, Text teilen, Zwischenablage.
- **Weltweite Rangliste (nur Tagesline), Stufe 1:** Supabase-Tabelle `jr_scores`, Zeilenschutz ohne Schreibregel für anonyme Nutzer außer einem `insert` mit Grenzen (Tick-Deckel, Score höchstens f(Ticks), Tag = UTC heute), Ratenbegrenzung. Stufe 2 (Wiederholungsprüfung in einer Edge Function) ist optional. Voraussetzung für beides: Impressum und Datenschutzerklärung.
- **Rechtliches:** eigene Seiten für Impressum und Datenschutz, in höchstens zwei Klicks erreichbar. Lokale Speicherung für Rekorde und Einstellungen braucht kein Banner, gehört aber in die Erklärung. Keine dauerhafte Spieler-Kennung, bevor jemand online einträgt. Details und Quellen: `berichte/plattform-audio-leaderboard-recht.md`. Das ist keine Rechtsberatung.
- **PWA:** eigenes Manifest und ein Service Worker nur für `/skate-3d/`, Cache-Namen mit Präfix `jr-`, Update-Hinweis nie mitten im Lauf. Das alte `manifest.json` im Wurzelverzeichnis gehört zum 2D-Spiel.
- **Startseite:** `og:image`, Titel und Beschreibung für die Vorschau beim Teilen.
- **Statistik:** optional GoatCounter mit groben Ereignissen (Laufende, Todesursache, erreichte Etappe). Muss in der Datenschutzerklärung stehen.

---

## 13. Technik und Aufbau

```
skate-3d/
├── index.html, style/ (tokens.css, hud.css, menus.css, touch.css)
├── app/        main.mjs, states.mjs, loop.mjs
├── sim/        run.mjs, physics.mjs, tricks.mjs, trick-names.mjs, scoring.mjs,
│               flow.mjs, generator.mjs, chunks/*.mjs, replay.mjs, constants.mjs
├── render/     renderer.mjs, pixel-grid.mjs, post-pass.mjs, camera.mjs,
│               rider-sprite.mjs, surfaces.mjs, particles.mjs, worlds/*.mjs
├── rider/      rig.mjs, clips.mjs, trick-layer.mjs
├── input/      actions.mjs, keyboard.mjs, touch.mjs, gamepad.mjs
├── audio/      sfx.mjs, sequencer.mjs, songs/*.mjs
├── ui/         hud.mjs, menus.mjs, result-card.mjs, tutorial.mjs
├── meta/       storage.mjs, missions.mjs, daily.mjs, share.mjs, leaderboard.mjs
├── i18n/       strings.de.mjs
├── tools/      lab/, art/, capture/, perf/, serve.mjs, *.test.mjs
├── blender/    create_rider_v2.py, …
└── vendor/     three r180, ZzFX
```

- Kein Build-Schritt, ES-Module, GitHub Pages wie bisher.
- `sim/` bleibt frei von DOM und three.js und läuft in Node. Im zustandsrelevanten Code nur Grundrechenarten und `Math.sqrt` (keine `sin`, `exp`, `pow`), damit Wiederholungen auf allen Browsern gleich laufen.
- Jede Datei unter 300 Zeilen, sprechende Namen, kein `console.log` im Produktivcode, keine festen Texte außerhalb von `i18n/`.
- Neue Regelversion `ride-v5` mit eigenen Speicherschlüsseln. Alte Daten werden nicht gelöscht. Freigeschaltete Boardfarben werden übernommen.
- Bestehende Tests werden angepasst oder ersetzt, nie stumm gelöscht. `CLAUDE.md` bekommt einen Abschnitt für `skate-3d`.

---

## 14. Nicht Teil dieses Relaunchs

Kein Mehrspieler, keine Konten, keine handgebaute Kampagne, kein Level-Editor, kein WebGPU, kein Balance-Balken in der Grundversion, keine Änderung am 2D-Spiel, am Gym-Tracker oder am Shared Board.

---

## 15. Offene Entscheidungen

Opus arbeitet mit der Vorgabe weiter, solange nichts anderes entschieden ist.

| Nr. | Frage                                                                      | Vorgabe                                                     |
| --- | -------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 1   | Bleibt Ägypten als dritte Welt?                                            | Ja, neu gestaltet als Abendsilhouette                       |
| 2   | Nightpark (Skatepark bei Dämmerung, nach `level3_bg.jpg`) als vierte Welt? | Ja, aber erst in Phase 8                                    |
| 3   | Pushen und Bremsen mit Trägheit statt freiem Versatz?                      | Ja. Gate C entscheidet nach dem Probespielen                |
| 4   | Explosion beim Sturz?                                                      | Bleibt als kurzer Effekt von 0,9 s                          |
| 5   | Ton standardmäßig an?                                                      | Ja, nach dem ersten Tippen                                  |
| 6   | Weltweite Rangliste?                                                       | Nur Tagesline, Stufe 1, erst nach Impressum und Datenschutz |
| 7   | Hochformat?                                                                | Spielbar im Handheld-Layout mit Hinweis auf Querformat      |
| 8   | Statistik (GoatCounter)?                                                   | Nein, bis der Nutzer zustimmt                               |

---

## 16. Engel-Modus (beschlossen 2026-11-22)

**Idee des Nutzers, wörtlich:** „wenn man stirbt dann wird das spiel zu einem Spiel werden, wo man ein Engel ist, die gleiche Figur, aber man mit seinen Armen wie mit Flügeln schlägt und man fliegt und dann geht das Spiel in die Vertikale und man fliegt nach oben und dann wird das zu so einem Jetfighter-Spiel, also wo man so dauerhaft schießt und Sachen zerstören muss.“

**Entscheidungen (Nutzer, 2026-11-22):** endlos bis Treffer; danach Ergebniskarte, Skate- und Engel-Punkte zählen zusammen. Einmal pro Lauf, also nach jedem Sturz genau einmal. Lesart des Advisors: im Übergang überspringbar, damit Leitsatz 5 (Sturz bis nächster Lauf ≤ 1,5 s) bleibt. Zahlen mit „Startwert“ stellt das Engel-Labor (`tools/lab/angel-report.mjs`) nach.

### 16.1 Ablauf

1. **Sturz** wie 3.7 (drei Ausbrüche in 0,9 s), aber die Ergebniskarte kommt noch nicht. Ab 0,15 s steht unten der Hinweis „ENGEL-FLUG · LEERTASTE / ENTER: ÜBERSPRINGEN“ (Touch: „TIPPEN: ÜBERSPRINGEN“).
2. **Übergang** bis 2,2 s nach dem Sturz (16.2).
3. **Engel-Abschnitt** (16.3) bis zum ersten Treffer, dann 0,8 s Treffer-Effekt.
4. **Ergebniskarte** mit Summe (16.7); Neustart wie 3.7 per Leertaste, Enter oder Tippen.

**Überspringen:** ab 0,4 s nach dem Sturz (wie die Neustart-Sperre, damit ein Sprung im Sturzmoment nichts auslöst) bis zum Start des Shooters per Leertaste, Enter oder Tippen. Dann erscheint sofort die Karte (Engel: „übersprungen“, 0 Punkte), und die nächste Taste startet den nächsten Lauf ohne weitere Sperre. Zweimal Leertaste ergibt damit rund 0,45 s vom Sturz bis zum nächsten Lauf. Während des Shooters gibt es kein Überspringen; P/Esc pausiert wie im Skate-Teil.

`?angel=off` schaltet den Abschnitt ab: dann gilt die alte Abfolge aus 3.7 unverändert (Skate-Regressionstest, Aufnahmen, Labor).

### 16.2 Übergang (2,2 s)

| Zeit nach dem Sturz | Bild |
| --- | --- |
| 0–0,9 s | Sturz-Effekt wie bisher, die Welt steht |
| 0,7–1,7 s | **Aufstieg:** dieselbe Figur erscheint an der Sturzstelle, ohne Brett, mit Heiligenschein (Pixel-Ring `#ffd76a`) und Federflügeln an den Armen, dreht sich zur Kamera und schlägt mit den Armen (Flügelschlag auf dem 12-Schritt-Takt der Clips). Sie steigt beschleunigt, die Kamera folgt nach oben, die Strecke sinkt aus dem Bild |
| 1,7–2,2 s | **In die Senkrechte:** das letzte Skate-Bild löst sich in einem 4×4-Pixelraster in den Engel-Himmel auf; die Figur gleitet an ihre Startposition (unten Mitte), Schriftzug „ENGEL-FLUG“ |
| ab 2,2 s | Shooter läuft, 1,5 s unverwundbar (Figur blinkt) |

Reduzierte Bewegung: Aufstieg ohne Kamerawackeln, Auflösung statt Raster als harter Schnitt nach 0,25 s.

### 16.3 Spielart und Steuerung

- **Senkrecht scrollender Shooter.** Die Figur fliegt nach oben, die Welt zieht nach unten vorbei. **Dauerfeuer automatisch** (der Nutzer: „dauerhaft schießt“), keine Feuertaste.
- **Spielfeld** in Welteinheiten (16 Spiel-Pixel je Einheit wie im Skate-Teil). Eigene ganzzahlige Rasterstufe: die größte Skalierung mit mindestens 24 Einheiten Höhe und 18 Einheiten Breite (sonst Skalierung 1). Im Querformat ist das Feld eine Säule von höchstens 0,8 × Höhe Breite in der Bildmitte, die Ränder zeigen dunkle Lianen. Hochformat passt von selbst. Das Feld wird beim Start festgelegt und bleibt für den ganzen Abschnitt gleich (Determinismus).
- **Tastatur:** WASD oder Pfeile, 14 Einheiten/s (Startwert), diagonal normiert, sofortige Wirkung. **Touch:** Finger irgendwo aufs Bild legen und ziehen; die Figur bewegt sich relativ um den Fingerweg (1 CSS-Pixel = 1,25 Bild-Pixel, Startwert) mit höchstens 40 Einheiten/s. Der Finger muss nicht auf der Figur liegen, liegt also nie über ihr.
- **Treffer = Ende:** gegnerisches Geschoss oder Gegnerkontakt. Trefferzone klein: Kreis mit Radius 0,35 Einheiten an der Brust (die Figur ist rund 3,6 Einheiten hoch). Grenzen: Figur bleibt ganz im Feld, oben 3,5 Einheiten Abstand zur Eintrittskante.
- **Eigene Geschosse:** goldene Lichtfedern `#ffd76a`, 0,25 × 0,75 Einheiten, 34 Einheiten/s. Feuerstufe 1: zwei parallele aus den Händen alle 0,11 s; ab 25 s zusätzlich zwei schräge; ab 50 s alle 0,09 s.

### 16.4 Gegner und Ziele

Vier Arten aus der Jungle-Ride-Welt, je klare Silhouette mit dunkler Kontur aus der Pixel-Pipeline:

| Art | Bild (Palette 6.2) | Treffer | Bewegung | Angriff | Punkte | ab |
| --- | --- | --- | --- | --- | --- | --- |
| Ranken-Knoten | grüne Dornenkugel `#2c5a4e`/`#b6e36a`, Reihen von 3–5 | 1 | sinkt und pendelt (Dreieckswelle, geglättet) | nur Kontakt | 10 | 0 s |
| Ruinenbrocken | Sandsteinblock `#c9a868`/`#7d6a45` mit Fugen | 5 | fällt gerade | nur Kontakt | 30 | 0 s |
| Steingötze | Steinkopf `#7d6a45` mit leuchtenden Augen `#b6e36a` | 8 | sinkt auf eine Schwebelinie, hält 4 s, verlässt das Feld nach unten | gezielter Schuss, ab 40 s Fächer aus drei | 40 | 10 s |
| Dunkler Geist | Schleier `#1a1024`/`#7a5cd6` | 2 | folgt der Figur, solange er über ihr ist, dann geradeaus | nur Kontakt | 20 | 22 s |

Punkte nach dem Labor gesenkt (vorher 40/120/150/80): sonst brachte eine Minute Flug rund 56 000 Punkte, das Vielfache eines guten Skate-Laufs.

**Gegnerische Geschosse:** runde Kugeln, magenta `#ff4d7a` mit hellem Kern `#fff3ac` und dunkler Kontur; sie kommen nie aus weniger als 6 Einheiten Abstand zur Figur.

### 16.5 Schwierigkeit (Startwerte)

Zeit `t` in Sekunden seit dem Start des Shooters:

- Wellen-Abstand `max(0,38; 1,25 − 0,012·t)` s.
- Tempo der Gegner × `1 + min(0,8; t/100)`, Schusstakt der Götzen `max(0,8; 1,8 − t/60)` s, Geschosse × `1 + min(0,5; t/120)`.
- Feldgröße gleicht sich aus: Sinkgeschwindigkeit und Geschosse wachsen mit Feldhöhe / 30, damit ein Gegner überall etwa gleich lange im Bild ist.
- Laborziele: „steht still“ stirbt in 5–25 s, Ausweich-Bot mit grober Reaktion (Reaktionszeit 0,25 s) überlebt im Median 40–120 s, feiner Bot (0,1 s) länger als der grobe; mittlere Abschnittslänge eines Menschen damit rund eine Minute.
- Labor 2026-11-22 (30 Seeds, `tools/lab/angel-report.mjs`, Ergebnis in `research/…/gate-e/labor-engel.txt`): still 16,5 / 17,7 / 17,5 s (desk / land / phone), grob 68 / 68 / 93 s, fein 81 / 80 / 259 s. Im schmalen Hochformat-Feld (18,25 Einheiten breit, 39,6 hoch) sieht der Bot die Gegner länger kommen, deshalb überlebt er dort viel länger; ob das so bleibt, ist eine Frage für Gate E.

### 16.6 Darstellung

- Dieselbe Pixel-Pipeline (Abschnitt 7): Kulisse, Spielebene mit Tiefenkontur, Figur-Sprite, Overlay, ein Kompositions-Durchgang. Eigene Szenen und eine orthografische Kamera von vorn; Objekte stehen auf ganzen Spiel-Pixeln.
- **Figur:** `render/rider-sprite.mjs` mit derselben Figur. Flügelschlag prozedural über die Arm-Knochen im Code (einfacher als ein neuer gebackener Clip, und die Arme folgen dem Takt der Clips), Brett ausgeblendet, Federflügel als flache Fächer an Ober- und Unterarm, Heiligenschein über dem Kopf. Höchstens 6 Draw-Calls für die Figur.
- **Himmel:** Bänder wie 6.1, Palette vom Dschungel-Morgen (`#0f3b3a` … `#d9e6a1`) nach oben heller (`#2f7a6b` … `#fff3ac`), in Stufen mit der Flughöhe; Sonne; drei Wolkenebenen in zwei Tönen, die nach unten ziehen; am Anfang Baumkronen `#143f3c`/`#1c5148` am unteren Rand, die beim Aufsteigen aus dem Bild sinken.
- **Lesbarkeit:** eigene Geschosse gold und länglich, fremde magenta und rund; Gegner haben dunkle Kontur und hellere Akzente; Farben der Figur (Petrol, Khaki, Orange) kommen bei Gegnern nicht vor.
- **Anzeige:** oben links Skate-Punkte + Engel-Punkte, Kette (×N) über der Figur, Flughöhe in Metern.

### 16.7 Wertung und Rekorde

- Engel-Punkte = Summe der Abschusswerte × Kettenfaktor. Kette: Abschüsse mit höchstens 1,2 s Abstand; Faktor `1 + ⌊Kette / 5⌋`, höchstens ×4 (nach dem Labor; vorher `⌊Kette / 4⌋`, ×5). Ein Gegner, der unten entwischt, bricht die Kette.
- **Gesamt = Skate-Punkte + Engel-Punkte.** Die Ergebniskarte zeigt die Summe groß, darunter Skate und Engel getrennt (Engel mit Abschüssen, Flugzeit und bester Kette, oder „übersprungen“).
- Rekorde: neuer Schlüssel `jungle-ride-3d-ride-v5-angel-v1` (je Bereich wie bisher). Beim ersten Lesen werden die Einträge aus `jungle-ride-3d-ride-v5` einmal übernommen (Skate = Summe, Engel 0), der alte Schlüssel bleibt unberührt. Bestwert und Namensfeld richten sich nach der Summe. Der Tagesline-Geist bleibt ein Skate-Geist (Skate-Punkte).

### 16.8 Technik

- `angel/` (frei von DOM und three.js, Node-testbar): `constants.mjs`, `field.mjs`, `angel-run.mjs`, `spawner.mjs`, `enemies.mjs`, `shots.mjs`, `transition.mjs`, `score.mjs`. Fester Schritt 1/60 s, eigener Seed aus dem Lauf-Seed, nur Grundrechenarten und `Math.sqrt` (Test wie bei `sim/`).
- Darstellung in `render/angel-*.mjs`, Ablauf in `app/angel-flow.mjs`, Eingabe in `input/angel-input.mjs`, Anzeige in `ui/angel-*.mjs`, Texte in `i18n/angel.de.mjs`.
- Budget aus Abschnitt 7 gilt auch hier (höchstens 90 Draw-Calls, 60.000 Dreiecke, p95 < 20 ms bei vierfacher Drosselung). Der Skate-Teil ändert sich nicht: `sim-golden` bleibt grün.

### 16.9 Power-ups und Schwierigkeit (Stand 2026-11-28, Regelsatz `angel-v3`)

Nach der Hörprobe vom 2026-11-28 („die powerups sollten früher kommen und sollte deutlich mehr geben auch schilde“). Die Gegnerliste aus Runde 2 (17 Arten in `angel/kinds.mjs`) bleibt; die Werte in 16.5 und 16.7 sind durch diesen Abschnitt und die Konstanten in `angel/constants.mjs` überholt.

| Art | Form (nie nur Farbe) | Wirkung | Dauer oder Stufen |
| --- | --- | --- | --- |
| Schnellfeuer | Kachel mit Doppelwinkel, Cyan | Salvenabstand 0,15 → 0,12 → 0,095 → 0,075 s | 3 Stufen, je 12 s ohne Nachschub eine Stufe zurück |
| Streuschuss | Kachel mit Fächer, Grün | 2 → 4 → 6 → 8 Federn je Salve | 3 Stufen, je 12 s |
| Schild | Wappenschild, Violett | fängt einen Treffer, danach 1 s sicher | stapelt bis 3; ein Ring je Lage hinter der Figur |
| Begleiter | Köpfchen mit Flügeln und Schein, Blassgold | fliegt neben dem Engel und feuert eine Feder mit | bis 2, 14 s ab dem letzten Einsammeln |
| Durchschlag | Pfeil durch einen Balken, Eisweiß | Federn fliegen durch Gegner hindurch | 8 s |
| Zielsuche | rundes Visier, Türkis | Federn lenken auf den nächsten Gegner | 8 s |
| Schockwelle | achtzackiger Stern, Gelb | löscht alle Geschosse, 8 Schaden an jedem Gegner im Feld | sofort |
| Zeitlupe | Sanduhr, Hellblau | Gegner und ihre Geschosse laufen halb so schnell | 5 s |
| Punkte ×2 | sechseckige Münze mit „×2“, Gold | doppelte Abschusspunkte | 10 s |

- **Wann sie fallen** (`angel/drops.mjs`, eigener Zufallsstrom, die Wellen hängen nicht davon ab): Eine Uhr schaltet den nächsten Abschuss scharf, erstmals nach 2,2 s, dann 4,5 s und danach je 6 s nach dem letzten Abwurf. Fällt 1,8 s lang nichts, kommt ein Geschenk von oben. Große Gegner werfen immer ab, die Hälfte davon einen Schild. Das erste Power-up ist Feuer oder Streuung, das zweite ein Schild; danach nach Gewicht (Feuer, Streuung, Schild je 18, Begleiter 10, Durchschlag und Zielsuche je 9, Schockwelle 7, Punkte ×2 6, Zeitlupe 5). Eine Art auf der höchsten Stufe zählt nur 4 und bringt beim Einsammeln 100 Punkte; ein voller Schild fällt nicht.
- **Gemessen** (60 Seeds × 3 Welten × 3 Feldgrößen, stehender Engel): erstes Power-up nach 2,2–4,0 s, zweites spätestens nach 10,5 s; mittlerer Abstand im Flug 5,1–5,9 s.
- **Ausgleich, damit es nicht leichter wird:** Wellen-Abstand `max(0,3; 0,75 − 0,005·t)` s (vorher `max(0,32; 1,05 − 0,011·t)`), dichter ab 36 Einheiten Feldhöhe; Gegner-Tempo × `1 + min(0,8; t/180)`; Fächerschuss der Götzen ab 70 s, Doppelwellen ab 55 s; große Gegner nach 12 s und dann alle 18 s (vorher 16/22); Trefferpunkte der meisten Gegner um ein Drittel bis die Hälfte erhöht (`angel/kinds.mjs`).
- **Labor 2026-11-28** (200 Seeds, Median in Sekunden, Ziele: still < 10, grob 30–50, fein 50–90): still 7,2–8,6; grob mit Power-ups 31–46, ohne 18–22; fein mit 53–67, ohne 22–33; 1 700–4 100 Punkte je Flugminute. Tabelle je Welt und Feldgröße: `research/2026-11-14-skate-3d-relaunch/phase-6/runde-2/labor-engel.md`.
- **Darstellung:** Formen in `render/angel-shapes-power.mjs`, alles über die vorhandenen Instanz-Pools (höchstens 30 Draw-Calls im Shooter, keine neuen Shader). Anzeige: unter dem Engel-Punktestand ein Chip je laufender Art mit Zeichen, Name und Stufe oder Restzeit (`ui/angel-powers.mjs`); im Hochformat nur Zeichen und Wert. Beim Einsammeln eine kurze Ansage über dem Feld.
