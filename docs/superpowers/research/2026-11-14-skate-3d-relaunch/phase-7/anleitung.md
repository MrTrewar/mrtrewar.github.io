# Phase 7, Teil 1: Missionen, Tagesline, Teilen

Stand 2026-11-28, Zweig `feat/skate-3d-relaunch` (nur lokal, nicht gepusht). Teil 2 (Manifest und Service Worker, Impressum und Datenschutz, Rangliste, Statistik) ist noch offen.

Was neu ist, in einem Satz je Punkt:

1. **Missionen:** 45 Missionen in 15 Sätzen ersetzen die drei Board-Challenges; immer drei sind aktiv, ein fertiger Satz hebt dein Sponsor-Level und schaltet ein Board, eine Rollenspur oder die Startwelt Neonviertel frei.
2. **Tagesline:** ein Kurs pro UTC-Tag, beliebig viele Versuche, dein bester Versuch fährt als Ghost mit, jetzt mit Tricks, weil er aus deinen Tastendrücken nachgespielt wird; der Knopf zeigt, wann der nächste Kurs kommt.
3. **Teilen:** TEILEN auf der Ergebniskarte teilt eine Bildkarte 1200×630 mit Text und Link, oder nur den Text, oder kopiert ihn in die Zwischenablage, und sagt dir, welcher Weg es war.

## Adressen

| Was                   | Rechner                         |
| --------------------- | ------------------------------- |
| Spiel                 | http://127.0.0.1:4173/skate-3d/ |
| Handy (gleiches WLAN) | wie in der Phase-6-Anleitung    |

## So probierst du es aus

**Missionen.** Auf dem Startbildschirm stehen unter der Kurzhilfe die drei aktiven Missionen mit Fortschritt (`bilder/missionen-*.png`). Die erste eines Satzes ist mit NEU markiert, das ist die neue Mechanik. Fahr los und lande einen Kickflip: oben links neben den Punkten steht kurz „MISSION ERFÜLLT“ (`bilder/hinweis-*.png`), ohne die Figur oder die Strecke vor ihr zu verdecken. Auf der Ergebniskarte siehst du alle drei mit „erfüllt“ oder dem Stand, und „Satz fertig: Sponsor-Level 1. Neu: Board MOOS.“, wenn der Satz durch ist (`bilder/karte-*.png`). Unter BOARDS siehst du alles, was es gibt; gesperrte Einträge zeigen, ab welchem Level.

**Tagesline.** TAGESLINE wählen: Der Knopf zeigt „NEU IN hh:mm:ss“ bis Mitternacht UTC (in Deutschland 1 Uhr, im Sommer 2 Uhr) (`bilder/tagesline-*.png`). Einmal fahren und stürzen; die Karte meldet „Neuer Tages-Schatten gespeichert.“ Mit NOCHMAL fährt der Ghost deines Versuchs mit, als durchscheinende Figur, mit denselben Sprüngen und Tricks (`bilder/ghost-*.png`, dort bremst die Figur am Start kurz, damit der Ghost vorn zu sehen ist). Nur ein besserer Versuch ersetzt den Ghost.

**Teilen.** Auf der Ergebniskarte TEILEN drücken. Auf dem Handy öffnet sich das Teilen-Fenster mit der Bildkarte (`bilder/bildkarte-tagesline.png`, `bilder/bildkarte-endlos.png`). Wo das nicht geht, wird nur der Text geteilt, sonst landet er in der Zwischenablage. Unter den Knöpfen steht danach, was passiert ist (`bilder/karte-geteilt-*.png`). Der Text sieht so aus:

```
JUNGLE RIDE · Tagesline 2026-11-28 · 752 m · Etappe 2 · beste Combo 1852 ×3
https://wiegero.com/skate-3d/
```

Auf der Bildkarte steht kein Name und nichts über dich; es geht nichts an einen Server. Wer die Adresse teilt, sieht jetzt auch eine Vorschau (`../../../../../skate-3d/assets/og-image.png`).

## Die 15 Sätze

| Satz | Neue Mechanik                      | Dazu (passiert ohnehin)                        | Lohn                        |
| ---- | ---------------------------------- | ---------------------------------------------- | --------------------------- |
| 1    | Lande einen Flip                   | 10-mal springen; 200 m in einem Lauf           | Board MOOS                  |
| 2    | Lande einen Grind                  | 15 Beats; 5 Tricks                             | Rollenspur GLUT             |
| 3    | Lande ein PERFECT                  | 1000 m insgesamt; 3 Combos sichern             | Board STAHL                 |
| 4    | Lande einen Grab                   | Etappe 2; 40 Beats                             | Rollenspur EIS              |
| 5    | Combo mit ×3 sichern               | 5 PERFECT (alte Challenge); 15 Tricks          | Board ABENDROT (alte Farbe) |
| 6    | Lande einen Spin                   | 3 Grinds (alte Challenge); 3000 Punkte im Lauf | Board FLUSS (alte Farbe)    |
| 7    | Flow auf FIRE                      | 3000 m insgesamt; 10 Flips                     | Startwelt NEONVIERTEL       |
| 8    | Switch landen (Spin 180)           | 10 Combos; 80 Beats                            | Rollenspur GOLD             |
| 9    | Eine Kassette sammeln              | 800 m in einem Lauf; 5 Grabs                   | Board NACHT                 |
| 10   | Flip und Spin in einem Sprung      | 15 PERFECT; 6000 Punkte im Lauf                | Rollenspur NEON             |
| 11   | SPECIAL auslösen                   | 40 Tricks; 3 Kassetten                         | Board LAVA                  |
| 12   | 3 Specials landen (alte Challenge) | 6000 m insgesamt; Combo mit 1500 Punkten       | Board BLÜTE (alte Farbe)    |
| 13   | Nosegrind, 5-0 oder Boardslide     | 6 Grinds; 10 Spins                             | Rollenspur GEIST            |
| 14   | Ein Hindernis überspringen         | Etappe 3; Combo mit ×5                         | Board SONNE                 |
| 15   | Etappe 4 (Remix)                   | 12000 Punkte im Lauf; 40 PERFECT               | Board PERLMUTT              |

„Im Lauf“ heißt in einem einzigen Lauf, alles andere zählt über mehrere Läufe, solange der Satz aktiv ist. Ein Lauf schließt höchstens einen Satz ab, der nächste beginnt mit dem nächsten Lauf. Die Erste Line zählt nicht, Tagesline und Assist zählen.

## Was sich geändert hat

- Die drei alten Board-Farben (FLUSS, ABENDROT, BLÜTE) bleiben dir, wenn du sie schon hattest, auch dein gewähltes Board; sie werden einmal übernommen, die alten Daten bleiben liegen. Wer sie nicht hatte, bekommt sie in den Sätzen 5, 6 und 12.
- Alle Boards und Rollenspuren fahren gleich, es ist nur Aussehen.
- Gespeicherte Missionen, Ghosts und Wahl werden beim Lesen geprüft; Kaputtes oder Fremdes wird verworfen, nie ausgeführt.
- In niedrigen Fenstern (etwa 1200×630) wird der Titel kleiner und der Modus-Text fällt weg, damit die Missionen und die Links ins Bild passen.

## Abweichungen von der Spezifikation

- **Remix-Welten:** Freigeschaltet wird die Startwelt Neonviertel (ein freier Lauf beginnt dort). Eigene Remix-Varianten gibt es nicht als Freischaltung; die Remix-Etappen ab Etappe 4 gibt es weiter für alle. Die Dünen werden nicht als Startwelt angeboten, weil der Kursprüfer dort in 7 von 200 Seeds ein Etappentor verfehlt.
- **Alte Challenges:** „3 Rails“ und „5 perfekte Landungen“ galten in einem Lauf, jetzt zählen sie über mehrere Läufe des Satzes.
- **Link:** Der geteilte Link führt auf die Startseite des Spiels, nicht direkt in die Tagesline.

## Fragen an dich

1. Passen Reihenfolge und Ziele der 15 Sätze, oder ist etwas zu leicht oder zu schwer?
2. Reicht die Startwelt Neonviertel als „Remix-Welt“, oder willst du echte Remix-Varianten (zum Beispiel Dschungel mit Neon-Bausteinen)? Und sollen die Dünen als Startwelt kommen (dann muss der Kurs am Übergang angepasst werden)?
3. Gefällt dir die Bildkarte? Sie nimmt die Farben der Welt, in der du gestürzt bist.
4. Soll der geteilte Link direkt in die Tagesline führen?
5. Der Ghost ist eine einfache, durchscheinende Figur, nicht das volle Sprite. Reicht das?
6. Sollen Assist-Läufe für Missionen zählen?

## Belege

- `bilder/`: `missionen-`, `hinweis-`, `karte-`, `karte-geteilt-`, `tagesline-`, `ghost-` je in `desk` (1440×900), `land` (844×390), `phone` (390×844); `bildkarte-tagesline.png` und `bildkarte-endlos.png` (1200×630, die PNG, die TEILEN teilt).
- `perf-fahrt.md`, `perf-tagesline-ghost.md` (mit Ghost, samt Nachmessung der Speicher-Zeile), `perf-engel-neon.md` (Engel-Flug über die volle Dauer).
- Erzeugt mit `node skate-3d/tools/capture/phase7.mjs --out …` und `node skate-3d/tools/capture/share-shots.mjs --out … --mode daily,endless`.
