# Phase 6 (Ton): Probe hören

Stand 2026-11-28, Zweig `feat/skate-3d-relaunch` (nicht gepusht). Das Spiel hat jetzt Effekte, Fahrgeräusche, vier Musikstücke und Vibration auf Android. Bitte erst die Hörprobe-Seite, dann das Spiel.

## Adressen

Der Server läuft auf Port 4173 (für Rechner und Handy im selben WLAN).

| Was                          | Rechner                                             | Handy                                                  |
| ---------------------------- | --------------------------------------------------- | ------------------------------------------------------ |
| Hörprobe-Seite               | http://127.0.0.1:4173/skate-3d/tools/audio/lab.html | http://192.168.0.92:4173/skate-3d/tools/audio/lab.html |
| Spiel                        | http://127.0.0.1:4173/skate-3d/                     | http://192.168.0.92:4173/skate-3d/                     |
| Spiel direkt in Neon / Dünen | `…/skate-3d/?world=neon`, `…/skate-3d/?world=dunes` | gleich                                                 |

## 1. Hörprobe-Seite

1. „TON STARTEN“ tippen. Browser spielen erst nach einer Geste Ton. Auf dem iPhone den Stummschalter lösen (siehe Frage 6).
2. **Stücke:** Dschungel, Neon District, Pharaoh Dunes, Engel. Darunter die Schalter wie im Spiel:
   - Cruise: Bass und Schlagzeug.
   - Flow: dazu die Fläche (Akkorde).
   - Fire: dazu die Melodie.
   - SPECIAL: Melodie eine Oktave höher.
   - Engel: startet mit drei Stimmen, die Melodie kommt nach 12 s Flug.
     Jeder Wechsel wartet auf den nächsten Takt (bei 160 Schlägen höchstens 1,5 s). Das ist gewollt.
3. **Kopfhörer-Motiv:** „Kopfhörer zu“ klingt wie das Startbild (dumpf, als hätte man die Kopfhörer um den Hals). „Kopfhörer offen“ klingt wie im Lauf. „Bail“ klappt den Filter kurz zu und öffnet ihn in einer halben Sekunde wieder.
4. **Effekte Skaten / Engel:** jeder Knopf ein Effekt.
5. **Dauerfeuer:** 6 s Engel-Feuer mit Treffern und Abschüssen, in drei Raten. Rate 3 ist das höchste Power-up (13 Salven pro Sekunde).
6. **Dauergeräusche:**
   - „Fahren“ startet Wind und Rollen.
   - „Grind“ startet das Rail-Geräusch, die Tonhöhe folgt dem Tempo-Regler.
   - „Rail-Ende“ macht es lauter und pingt 7,5-mal pro Sekunde, im Takt des Blinkens.
   - „Bremsen“ kratzt.
7. **Lautstärke:** Effekte und Musik getrennt. Vorgabe wie im Spiel: Effekte 80 %, Musik 60 %.

Die Statuszeile oben zeigt Stück, Takt und die Zahl der Quellen, die gerade klingen.

## 2. Im Spiel

- Der Ton ist jetzt **standardmäßig an** und startet mit dem ersten Tippen oder der ersten Taste (Spezifikation 15).
- Wer ihn in den Einstellungen ausschaltet, behält AUS auch nach dem Neuladen.
- Eine Ton-Einstellung aus Phase 4 zählt nicht mehr: Dort wurde „aus“ als Vorgabe mitgespeichert.
- Der Musik-Regler in den EINSTELLUNGEN ist freigeschaltet. Am besten im Startbild probieren: In der Pause ist alles still.
- **Startbild:** Das Stück der Welt läuft gedämpft. START öffnet den Filter.
- **Lauf:**
  - Im Lauf kommen mit Flow die Fläche und mit Fire die Melodie dazu.
  - Am Etappentor wechselt das Stück zum nächsten Takt (Dschungel → Neon → Dünen).
  - Ein Bail klappt den Filter kurz zu.
- **Still:** Pause, 3-2-1, Sturz (nur der Sturz-Knall klingt aus), Engel-Übergang (nur Aufstieg und Armschläge), Ergebniskarte und ein verdeckter Tab.
- **Engel:**
  - Das eigene Stück beginnt, sobald der Shooter läuft.
  - Dazu kommen Armschläge, leises Dauerfeuer und Treffer.
  - Warnungen: U-Bahn (Hupe), Laser-Pyramide (Ladeton), Rakete (Piepen), alles andere ein leiser Hinweis.
  - Außerdem: Power-up einsammeln und verlieren, Schild, große Gegner.
- **Android:** Kurze Vibration bei Landung, PERFECT, SPECIAL, Bail und Sturz, im Engel beim Schildbruch und beim Treffer. Abschaltbar in den Einstellungen. iOS hat keine Vibration.

## Worauf achten

- Hörst du die Effekte deutlich über der Musik? Gemessen liegt die Musik bei den Vorgaben etwa 3 dB unter den Effekten (`pegel.md`).
- Klickt oder knackt etwas: beim Pausieren, beim Sturz, beim Etappentor oder beim Wechsel der Flow-Stufe?
- Hängt nach Pause, Tabwechsel oder Sturz ein Ton nach? Das soll nie passieren.
- Hält die Musik den Takt, auch nach langem Fahren? Gibt es Aussetzer am Handy?
- Wird es beim Engel-Dauerfeuer auf Dauer anstrengend?

## Fragen an dich

1. **Lautstärke-Verhältnis:** Passt Musik zu Effekten so (Vorgabe Effekte 80 %, Musik 60 %), oder soll die Musik leiser oder lauter starten?
2. **Dauerfeuer:** Nervt das leise Tick-Tick im Engel-Shooter (Hörprobe: Dauerfeuer Rate 1 bis 3)? Mögliche Wege:
   - leiser,
   - nur jede zweite Salve,
   - ganz weg und nur Treffer und Abschüsse hörbar.
3. **Stücke und Welten:** Passen die Stücke zu den Welten?
   - Dschungel: Breakbeat, 160 Schläge, D-Dorisch.
   - Neon: Synthwave, 100 Schläge, a-Moll.
   - Dünen: E-Phrygisch, 110 Schläge.
   - Engel: G-Lydisch, 144 Schläge.

   Welches gefällt am wenigsten? Ist eines zu hektisch oder zu eintönig? Jedes Stück wiederholt sich nach 4 Takten, der Dschungel nach 8.

4. **Kopfhörer-Filter:** Gefällt das dumpfe Startbild, das sich beim Start öffnet? Ist das Zuklappen beim Bail zu stark, zu schwach oder störend?
5. **Flow-Kopplung:** Merkst du beim Spielen, dass Stimmen dazukommen? Oder soll die Melodie früher kommen, schon bei Flow statt erst bei Fire?
6. **iPhone-Stummschalter:** Spezifikation 9 sagt „Stummschalter respektieren“: Ist der Schalter an, bleibt das Spiel still. Soll das so bleiben? Die Alternative: Das Spiel klingt auch bei Stummschalter, wie ein Video.
7. **Effekte einzeln:** Gibt es Effekte, die falsch klingen oder fehlen? Zum Beispiel Push, Bremse, Trick-Einrasten oder die Warnungen.

## Technik und Belege

- `pegel.md` (Werkzeug `skate-3d/tools/audio/levels.mjs`): Pegel aller Stücke je Stufe und aller Effekte, offline im Browser gerendert, nach dem Limiter.
- `musik-cpu.md` (Werkzeug `skate-3d/tools/audio/music-cost.mjs`): CPU-Zeit der Musik pro Bild.
- `perf-dschungel.md`, `perf-neon.md`, `perf-duenen.md`, `perf-engel.md` (`skate-3d/tools/perf/run.mjs`): Render-Budget mit Ton. Jede Messung nennt, wie viele Quellen der Ton gestartet hat.
- Keine WAV-Dateien: `ffmpeg` fehlt. Unkomprimiert wären es etwa 1,4 MB je 16-s-Stück im Repo der Webseite. Die Hörprobe-Seite spielt genau den Ton des Spiels.
