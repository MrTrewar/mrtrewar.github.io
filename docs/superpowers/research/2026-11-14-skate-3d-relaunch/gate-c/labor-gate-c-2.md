# Labor-Bericht (Regelversion ride-v5)

Messungen: windows 0.4 s, survival 2.0 s, tricks 2.2 s.

## Zielwerte aus Abschnitt 11

| Kennzahl | Ziel v5 | Stand Phase 3 (Gate C) | Gemessen | Status |
| --- | --- | --- | --- | --- |
| Überleben, Bot mit σ 80 ms (Median) | 60,00 s bis 150,00 s | 300 s | 212,45 s | verfehlt |
| Überleben, Bot mit σ 120 ms (Median) | 30,00 s bis 80,00 s | 130 s | 35,19 s | erreicht |
| Überleben, Bot mit σ 160 ms (Median) | 10,00 s bis 40,00 s | 38 s | 15,95 s | erreicht |
| Erste Etappe geschafft, Bot mit σ 120 ms | 40,0 % bis 70,0 % | 83 % | 45,0 % | erreicht |
| Überleben, Bot der nur springt (Median) | höchstens 20,00 s | 300 s (kam überall durch) | 16,83 s | erreicht |
| Anteil der Sprünge, die Push oder Bremse brauchen | 40,0 % bis 60,0 % | 0 % | 44,6 % | erreicht |
| Kleinstes Sprungfenster mit der richtigen Eingabe, jede Flow-Stufe | mindestens 300 ms | 317 ms (ohne Eingabe) | 317 ms | erreicht |
| Tempo ohne Tricks im Verhältnis zum Trick-Bot (σ 80 ms) | höchstens 95,0 % | 100 % (Tricks gaben kein Tempo) | 82,4 % | erreicht |
| Nahkante im Bild vor dem Absprung bei Fire, freie Sprünge und Bremssteine (p10) | mindestens 0,80 s | 0,87 s | 0,89 s | erreicht |
| Push-Pfeile im Bild vor der Absprungkante bei Fire (kleinster Wert) | mindestens 0,80 s | entfällt | 0,93 s | erreicht |
| Vom Spieler unverschuldete Trick-Abbrüche | höchstens 0,0 % | 0 % | 0,0 % | erreicht |
| Anteil Flugzeit (nur dokumentiert) | 40,0 % bis 50,0 % | 54,8 % | 61,8 % | verfehlt (hängt von Phase 5 ab) |
| Längster Grind, Median je Lauf (nur dokumentiert) | 2,00 s bis 4,00 s | 2,28 s | 4,53 s | verfehlt (hängt von Phase 5 ab) |

## Einzelmessungen

### Sprungfenster mit der richtigen Eingabe (200 Seeds, 6 Etappen, 22296 Sprünge)

| Flow-Stufe | Art | Sprünge | Fenster ms Median (p10-p90) | Kleinstes ms |
| --- | --- | --- | --- | --- |
| Cruise | Push-Lücke | 5924 | 333 (333-350) | 317 |
| Cruise | Bremsstein/-ziel | 4019 | 433 (383-433) | 383 |
| Cruise | frei | 12353 | 617 (383-667) | 367 |
| Flow | Push-Lücke | 5924 | 417 (400-417) | 400 |
| Flow | Bremsstein/-ziel | 4019 | 417 (417-433) | 400 |
| Flow | frei | 12353 | 583 (417-700) | 350 |
| Fire | Push-Lücke | 5924 | 467 (467-483) | 450 |
| Fire | Bremsstein/-ziel | 4019 | 417 (417-417) | 333 |
| Fire | frei | 12353 | 567 (450-733) | 317 |

Sprünge, die ohne Eingabe nicht zu schaffen sind: 44.6 %.

| Art | Anteil der Sprünge |
| --- | --- |
| Push-Lücke | 26.6 % |
| Bremsstein/-ziel | 18 % |
| frei | 55.4 % |

### Vorschau bei Fire in Etappe 6 (Sekunden vor der Absprungkante)

| Bildschirm | Sichtbreite | Nahkante frei/Bremse p10 | Nahkante Push-Lücke p10 | Push-Pfeile im Bild, kleinster Wert |
| --- | --- | --- | --- | --- |
| desk | 36.0 | 0.89 | 0.22 | 0.93 |
| land | 39.5 | 1.03 | 0.31 | 1.03 |

### Überleben (200 Seeds, höchstens 300 s)

rider: liest die Markierungen, pusht und bremst, tippt in jedem Flug einen Flip. notrick: ebenso, ohne Tricks. jumper: nur springen.

| Bot | σ | Median s | p10 s | p90 s | Erste Etappe geschafft | Tempo Median m/s |
| --- | --- | --- | --- | --- | --- | --- |
| rider | 80 ms | 212.5 | 61.5 | 300.0 | 97 % | 16.17 |
| rider | 120 ms | 35.2 | 11.1 | 99.3 | 45 % | 13.22 |
| rider | 160 ms | 16.0 | 4.1 | 39.5 | 9 % | 12.91 |
| notrick | 80 ms | 137.4 | 40.4 | 300.0 | 88 % | 13.33 |
| jumper | 80 ms | 16.8 | 16.5 | 17.1 | 0 % | 12.77 |

### Trick-Bots (100 Seeds, 300 s, loslassen 0,18 s vor der geplanten Landung)

| Bot | Trick-Flüge | Perfect | Clean | Sketchy | Bail | Stürze | Score Ø | Specials Ø | Etappe Ø |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hold | 17639 | 8633 | 9006 | 0 | 0 | 0 | 672109 | 1 | 10.7 |
| release | 17602 | 8576 | 9026 | 0 | 0 | 0 | 321157 | 41 | 10.6 |
| push | 17281 | 0 | 17281 | 0 | 0 | 0 | 156719 | 0 | 10.2 |
