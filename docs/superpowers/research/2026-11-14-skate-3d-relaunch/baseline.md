# Ausgangswerte vor dem Relaunch (Phase 0)

**Gemessen:** 2026-11-14, Regelversion `side-jungle-v4`, Stand `cf08e0d` (vor dem Zerlegen von `game.js`).
**Rechner:** Mac mit M3, Chrome ohne Fenster, Grafik über ANGLE Metal.
**Vollständige Berichte:** [`baseline/labor.md`](baseline/labor.md) (alle Labortabellen Q1 bis Q6), [`baseline/performance.md`](baseline/performance.md) (alle Bildgrößen, mit und ohne Drosselung).

Diese Werte sind der Vergleichsmaßstab für Phase 9 (`ergebnis.md`). Neu messen:

```sh
node skate-3d/tools/serve.mjs &                                   # Spiel unter http://127.0.0.1:4173/skate-3d/
node skate-3d/tools/lab/report.mjs --detail --out labor.md        # rund 60 s
node skate-3d/tools/perf/run.mjs --size desk,land,phone --throttle 1,4 --out performance.md
node skate-3d/tools/capture/run.mjs --out bilder --world jungle --state start,air,grind
```

## Labor: Zielwerte aus Abschnitt 11

| Kennzahl                                                     | Ziel v5           | Laut Spezifikation | Gemessen | Status                     |
| ------------------------------------------------------------ | ----------------- | ------------------ | -------- | -------------------------- |
| Überleben, Bot mit σ 80 ms (Median)                          | mindestens 120 s  | 87 s               | 83,0 s   | verfehlt                   |
| Überleben, Bot mit σ 120 ms (Median)                         | mindestens 60 s   | 25 s               | 22,4 s   | verfehlt                   |
| Überleben, Bot mit σ 160 ms (Median)                         | mindestens 30 s   | 9 s                | 8,9 s    | verfehlt                   |
| Erste Etappe geschafft, Bot mit σ 120 ms                     | mindestens 55 %   | entfällt           | –        | erst mit `ride-v5` messbar |
| Kleinstes Sprungfenster ohne Tempo-Eingabe                   | mindestens 300 ms | 350 ms             | 333 ms   | erreicht                   |
| Nahkante im Bild vor dem letzten Absprung, Höchsttempo (p10) | mindestens 0,80 s | 0,45 bis 0,77 s    | 0,45 s   | verfehlt                   |
| Vom Spieler unverschuldete Trick-Abbrüche                    | 0 %               | 29 %               | 26,5 %   | verfehlt                   |
| Anteil Flugzeit                                              | 40 bis 50 %       | 62 %               | 61,4 %   | verfehlt (Phase 5)         |
| Längster Grind (Median je Lauf)                              | 2 bis 4 s         | 1,4 s              | 1,42 s   | verfehlt (Phase 5)         |

### Abweichungen zur Spezifikation

- **Überleben:** Die Spezifikation nennt 87, 25 und 9 s. Diese Zahlen stammen aus einem älteren Stand des Prototyps (`lab-prototypen/balance/ergebnisse/q2-q4-report.md`). Der heutige Prototyp und das Labor im Repo liefern übereinstimmend 83,0, 22,4 und 8,9 s. Das ändert keine Aussage der Spezifikation: Die Klippe liegt weiterhin beim Erreichen der Höchstgeschwindigkeit.
- **Trick-Abbrüche:** Die Spezifikation nennt 29,3 %. Gemessen werden 26,5 % der gewürfelten PRO-Tricks auf dem Sprung zur oberen Rail (Bot b). Auch der committete Prototyp-Bericht zeigt 26,5 %. Die Quelle der 29,3 % ist nicht mehr nachvollziehbar.
- **Kleinstes Sprungfenster:** Gemessen wird das Minimum über alle Sprünge (333 ms). Die Spezifikation nennt das p10 der Rail-Ziele bei Höchsttempo (350 ms).
- **Punkteökonomie (Q1):** Der committete Prototyp-Bericht weicht leicht von der heutigen Ausgabe ab, zum Beispiel Bot a bis 10.000 Punkte nach 39,6 statt 39,4 s. Beide Läufe sind für sich reproduzierbar, der Bericht stammt also ebenfalls aus einem älteren Stand.

## Performance

Gemessen vom Start bis zur Endkarte, mit Fahrt bis Ägypten (rund 2.180 Bilder). Draw-Calls und Dreiecke werden direkt an der WebGL-Schnittstelle gezählt, einschließlich des Schatten-Durchgangs.

| Bildgröße | Draw-Calls Median / Max | Dreiecke Median / Max | CPU-Zeit pro Bild p95, ×1 / ×4 | Shader im Spiel gelinkt | JS-Speicher MB/min |
| --------- | ----------------------- | --------------------- | ------------------------------ | ----------------------- | ------------------ |
| 1440×900  | 267 / 346               | 154.630 / 277.372     | 0,8 / 4,1 ms                   | 8 (12 → 20)             | 3,3                |
| 844×390   | 268 / 346               | 154.562 / 277.372     | 0,9 / 4,7 ms                   | 8 (12 → 20)             | 2,7 bis 2,8        |
| 390×844   | 268 / 347               | 154.630 / 277.372     | 0,9 / 4,4 ms                   | 8 (12 → 20)             | 2,9                |

**Budget (Abschnitt 7):** höchstens 90 Draw-Calls und 60.000 Dreiecke, kein Shader-Kompilieren im Spiel, Speicherzuwachs unter 2 MB pro Minute. Heute überschritten: Draw-Calls (fast vierfach), Dreiecke (mehr als vierfach), Shader (8 Programme werden erst im Spiel gelinkt), Speicher. Eingehalten: CPU-Zeit p95 unter 20 ms bei vierfacher Drosselung.

**Grenzen der Messung:**

- Die CPU-Zeit ist die Zeit im Bild-Callback (Spiellogik plus WebGL-Befehle). GPU-Zeit ist nicht enthalten, Chrome ohne Fenster auf einem M3 ist kein Handy.
- Der Speicherzuwachs wird von Sekunde 10 bis zum Ende der Fahrt im ersten Lauf gemessen. Er enthält den Aufbau der Welten Neonstadt und Ägypten (Texturen 47 → 118). Ein Leck lässt sich daraus noch nicht ablesen. Dafür braucht es einen zweiten Lauf, siehe Phase 1.
- Echte Geräte fehlen weiterhin (Phase 9).

## Screenshots

Fester Seed 7, virtuelle Uhr, CSS-Übergänge abgeschaltet. Zwei Aufnahmen hintereinander sind pixelgleich, das wurde für alle 54 Kombinationen aus Welt, Zustand und Bildgröße geprüft.

|          | Start                                | Flug                               | Grind                                |
| -------- | ------------------------------------ | ---------------------------------- | ------------------------------------ |
| 1440×900 | ![](baseline/desk-jungle-start.jpg)  | ![](baseline/desk-jungle-air.jpg)  | ![](baseline/desk-jungle-grind.jpg)  |
| 844×390  | ![](baseline/land-jungle-start.jpg)  | ![](baseline/land-jungle-air.jpg)  | ![](baseline/land-jungle-grind.jpg)  |
| 390×844  | ![](baseline/phone-jungle-start.jpg) | ![](baseline/phone-jungle-air.jpg) | ![](baseline/phone-jungle-grind.jpg) |
