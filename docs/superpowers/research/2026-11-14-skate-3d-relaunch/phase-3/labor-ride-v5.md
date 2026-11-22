# Labor-Bericht (Regelversion ride-v5)

Messungen: windows 370.0 s, survival 3.4 s, tricks 4.7 s.

## Zielwerte aus Abschnitt 11

| Kennzahl | Ziel v5 | Laut Spezifikation | Gemessen | Status |
| --- | --- | --- | --- | --- |
| Überleben, Bot mit σ 80 ms (Median) | mindestens 120,00 s | 87 s | 300,00 s | erreicht |
| Überleben, Bot mit σ 120 ms (Median) | mindestens 60,00 s | 25 s | 130,26 s | erreicht |
| Überleben, Bot mit σ 160 ms (Median) | mindestens 30,00 s | 9 s | 37,92 s | erreicht |
| Erste Etappe geschafft, Bot mit σ 120 ms | mindestens 55,0 % | entfällt | 83,0 % | erreicht |
| Kleinstes Sprungfenster ohne Tempo-Eingabe | mindestens 300 ms | 350 ms | 317 ms | erreicht |
| Nahkante im Bild vor dem letzten Absprung, Höchsttempo (p10) | mindestens 0,80 s | 0,45 bis 0,77 s | 0,50 s | verfehlt |
| Vom Spieler unverschuldete Trick-Abbrüche | höchstens 0,0 % | 29 % (PRO auf obere Rail) | 0,0 % | erreicht |
| Anteil Flugzeit | 40,0 % bis 50,0 % | 62 % | 54,8 % | verfehlt (hängt von Phase 5 ab) |
| Längster Grind (Median je Lauf) | 2,00 s bis 4,00 s | 1,4 s | 2,28 s | erreicht (hängt von Phase 5 ab) |

## Einzelmessungen

### Sprungfenster ohne Pushen oder Bremsen (200 Seeds, 6 Etappen)

| Flow-Stufe | Sprünge | Fenster ms Median (p10-p90) | Kleinstes ms | Stürze des Bots |
| --- | --- | --- | --- | --- |
| Cruise | 21899 | 617 (433-650) | 317 | 0 |
| Flow | 21889 | 667 (517-700) | 417 | 0 |
| Fire | 21012 | 683 (450-750) | 400 | 0 |

### Vorschau bei Fire in Etappe 6 (p10, Sekunden vor der Absprungkante)

| Bildschirm | Sichtbreite | Nahkante | Fernkante |
| --- | --- | --- | --- |
| desk | 30.0 | 0.50 | -1.77 |
| land | 31.6 | 0.56 | -1.71 |

### Überleben (200 Seeds, höchstens 300 s, Flip in jedem Flug, kein Push)

| σ | Median s | p10 s | p90 s | Erste Etappe geschafft |
| --- | --- | --- | --- | --- |
| 80 ms | 300.0 | 169.6 | 300.0 | 98 % |
| 120 ms | 130.3 | 26.0 | 300.0 | 83 % |
| 160 ms | 37.9 | 7.9 | 112.3 | 45 % |

### Trick-Bots (100 Seeds, 300 s, loslassen 0,18 s vor der geplanten Landung)

| Bot | Trick-Flüge | Perfect | Clean | Sketchy | Bail | Stürze | Score Ø | Specials Ø | Etappe Ø |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hold | 15603 | 6997 | 8606 | 0 | 0 | 0 | 336539 | 5 | 10.0 |
| release | 15495 | 7776 | 7719 | 0 | 0 | 0 | 244141 | 43 | 10.0 |
| push | 15874 | 0 | 15874 | 0 | 0 | 0 | 51301 | 0 | 10.0 |
