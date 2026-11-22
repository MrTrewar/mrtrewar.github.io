# Labor-Bericht (Regelversion ride-v5)

Messungen: windows 1.0 s, survival 5.7 s, tricks 6.6 s, movement 1.3 s.

## Zielwerte aus Abschnitt 11

| Kennzahl | Ziel v5 | Stand Phase 3 (Gate C) | Gemessen | Status |
| --- | --- | --- | --- | --- |
| Überleben, Bot mit σ 80 ms (Median) | 60,00 s bis 150,00 s | 300 s | 181,18 s | verfehlt |
| Überleben, Bot mit σ 120 ms (Median) | 30,00 s bis 80,00 s | 130 s | 34,67 s | erreicht |
| Überleben, Bot mit σ 160 ms (Median) | 10,00 s bis 40,00 s | 38 s | 20,59 s | erreicht |
| Erste Etappe geschafft, Bot mit σ 120 ms | 40,0 % bis 70,0 % | 83 % | 49,5 % | erreicht |
| Überleben, Bot der nur springt (Median) | höchstens 20,00 s | 300 s (kam überall durch) | 18,16 s | erreicht |
| Anteil der Sprünge, die Push oder Bremse brauchen | 40,0 % bis 60,0 % | 0 % | 42,2 % | erreicht |
| Kleinstes Sprungfenster mit der richtigen Eingabe, jede Flow-Stufe | mindestens 300 ms | 317 ms (ohne Eingabe) | 317 ms | erreicht |
| Tempo ohne Tricks im Verhältnis zum Trick-Bot (σ 80 ms) | höchstens 95,0 % | 100 % (Tricks gaben kein Tempo) | 94,0 % | erreicht |
| Nahkante im Bild vor dem Absprung bei Fire, freie Sprünge und Bremssteine (p10) | mindestens 0,80 s | 0,87 s | 0,85 s | erreicht |
| Push-Pfeile im Bild vor der Absprungkante bei Fire (kleinster Wert) | mindestens 0,80 s | entfällt | 0,93 s | erreicht |
| Vom Spieler unverschuldete Trick-Abbrüche | höchstens 0,0 % | 0 % | 0,0 % | erreicht |
| Reaktion: Tastendruck bis die Figur 1 Spiel-Pixel pro Bild wandert (A/D am Boden, langsamster Fall) | höchstens 200 ms | entfällt (Figur stand fest im Bild) | 67 ms | erreicht |
| Weg im Bild nach 1 s D bei 13 m/s, Anteil der Bildbreite (nur dokumentiert) | – | 0 % | 11,0 % | dokumentiert |
| Vorschau-Verlust durch den Versatz bei Fire im Lauf, Bot σ 80 ms (p90, nur dokumentiert) | – | entfällt | 0,06 s | dokumentiert |
| Anteil Flugzeit (nur dokumentiert) | 40,0 % bis 50,0 % | 54,8 % | 45,3 % | erreicht (hängt von Phase 5 ab) |
| Längster Grind, Median je Lauf (nur dokumentiert) | 2,00 s bis 4,00 s | 2,28 s | 2,25 s | erreicht (hängt von Phase 5 ab) |

## Einzelmessungen

### Sprungfenster mit der richtigen Eingabe (200 Seeds, 6 Etappen, 13659 Sprünge)

| Flow-Stufe | Art | Sprünge | Fenster ms Median (p10-p90) | Kleinstes ms |
| --- | --- | --- | --- | --- |
| Cruise | Push-Lücke | 4105 | 333 (333-350) | 317 |
| Cruise | Bremsstein/-ziel | 1665 | 433 (400-433) | 383 |
| Cruise | frei | 7889 | 650 (400-917) | 333 |
| Flow | Push-Lücke | 4105 | 417 (400-433) | 333 |
| Flow | Bremsstein/-ziel | 1665 | 417 (417-433) | 400 |
| Flow | frei | 7889 | 683 (433-917) | 400 |
| Fire | Push-Lücke | 4105 | 483 (483-500) | 317 |
| Fire | Bremsstein/-ziel | 1665 | 417 (417-417) | 417 |
| Fire | frei | 7889 | 683 (433-867) | 333 |

Sprünge, die ohne Eingabe nicht zu schaffen sind: 42.2 %.

| Art | Anteil der Sprünge |
| --- | --- |
| Push-Lücke | 30.1 % |
| Bremsstein/-ziel | 12.2 % |
| frei | 57.8 % |

### Vorschau bei Fire in Etappe 6 (Sekunden vor der Absprungkante)

| Bildschirm | Sichtbreite | Nahkante frei/Bremse p10 | Nahkante Push-Lücke p10 | Push-Pfeile im Bild, kleinster Wert |
| --- | --- | --- | --- | --- |
| desk | 36.0 | 0.85 | 0.13 | 0.93 |
| land | 39.5 | 0.98 | 0.22 | 1.03 |

### Überleben (200 Seeds, höchstens 300 s)

rider: liest die Markierungen, pusht und bremst, tippt in jedem Flug einen Flip. notrick: ebenso, ohne Tricks. jumper: nur springen.

| Bot | σ | Median s | p10 s | p90 s | Erste Etappe geschafft | Tempo Median m/s |
| --- | --- | --- | --- | --- | --- | --- |
| rider | 80 ms | 181.2 | 42.8 | 300.0 | 94 % | 16.85 |
| rider | 120 ms | 34.7 | 16.6 | 106.1 | 50 % | 14.23 |
| rider | 160 ms | 20.6 | 9.4 | 46.7 | 21 % | 13.76 |
| notrick | 80 ms | 132.5 | 41.2 | 300.0 | 91 % | 15.84 |
| jumper | 80 ms | 18.2 | 17.6 | 19.6 | 0 % | 12.80 |

### Trick-Bots (100 Seeds, 300 s, loslassen 0,18 s vor der geplanten Landung)

| Bot | Trick-Flüge | Perfect | Clean | Sketchy | Bail | Stürze | Score Ø | Specials Ø | Etappe Ø |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hold | 12737 | 6273 | 6464 | 0 | 0 | 0 | 233989 | 4 | 11.6 |
| release | 12721 | 6288 | 6433 | 0 | 0 | 0 | 108745 | 20 | 11.6 |
| push | 11909 | 0 | 11909 | 0 | 0 | 0 | 64443 | 0 | 10.9 |

### Bewegung im Bild (Sichtbreite 36 Einheiten, 1 Spiel-Pixel = 1/16 Einheit)

Reaktion: Zeit vom Tastendruck, bis die Figur gegen die Kamera mindestens ein Spiel-Pixel pro Bild wandert, bzw. vier Spiel-Pixel weit ist. Weg: Abstand von der Ruheposition in % der Bildbreite. Zurück: Zeit, bis nach 1 s Halten die Hälfte des Wegs wieder weg ist.

| Tempo | Taste | Ruhe bei | 1 px/Bild nach | 4 px nach | Weg 0,25 s | 0,5 s | 1 s | 3 s | zurück (halb) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Start 13 m/s (18.8 m/s) | D | 30.0 % | 67 ms | 83 ms | 3.2 % | 6.3 % | 11.0 % | 18.4 % | 0.93 s |
| Start 13 m/s (6.5 m/s) | A | 30.0 % | 67 ms | 83 ms | 3.5 % | 7.0 % | 12.1 % | 14.3 % | 0.95 s |
| Start 13 m/s (14.9 m/s) | D nur in der Luft | 30.0 % | – | 217 ms | 0.9 % | 2.0 % | 3.6 % | – | – |
| Start 13 m/s (11.0 m/s) | A nur in der Luft | 30.0 % | – | 217 ms | 0.9 % | 2.0 % | 3.6 % | – | – |
| Etappe 6, Fire (30.3 m/s) | D | 15.0 % | 50 ms | 67 ms | 4.4 % | 7.4 % | 9.9 % | 10.9 % | 0.33 s |
| Etappe 6, Fire (10.5 m/s) | A | 15.0 % | 50 ms | 67 ms | 4.6 % | 4.7 % | 4.7 % | 4.7 % | 0.30 s |
| Etappe 6, Fire (24.0 m/s) | D nur in der Luft | 15.0 % | – | 167 ms | 1.3 % | 2.4 % | 3.3 % | – | – |
| Etappe 6, Fire (17.8 m/s) | A nur in der Luft | 15.0 % | – | 167 ms | 1.3 % | 2.4 % | 3.3 % | – | – |

Vorschau im Lauf (Bot σ 80 ms, 100 Seeds, freie Sprünge und Bremssteine bei Fire, 176 Sprünge): Die Nahkante kommt durch den Versatz bei 17.6 % der Sprünge später ins Bild, p90 0.06 s, höchstens 0.19 s später als mit der Figur in Ruhe.
