# Performance (2026-11-28, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7.

### desk (1440×900), CPU-Drosselung ×1
3291 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 26 | 29 |
| Dreiecke pro Bild | 7.789 | 8.656 | 10.585 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,7 | 14,7 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 212 → 212, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 139 Quellen gestartet, davon 23 Noten der Musik.
Tagesline: Ghost in 1073 von 3291 Bildern sichtbar.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3291 | 23 / 29 | 7.789 / 10.585 | 0,7 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.585 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,7 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 2,6 | 2 | überschritten |

### desk (1440×900), CPU-Drosselung ×4
3291 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 26 | 29 |
| Dreiecke pro Bild | 7.789 | 8.656 | 10.585 |
| CPU-Zeit pro Bild (ms) | 0,8 | 2,4 | 48,4 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 212 → 212, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 195 Quellen gestartet, davon 58 Noten der Musik.
Tagesline: Ghost in 1073 von 3291 Bildern sichtbar.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3291 | 23 / 29 | 7.789 / 10.585 | 2,4 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.585 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 2,4 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,8 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
3293 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 26 | 29 |
| Dreiecke pro Bild | 7.785 | 8.653 | 10.733 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,4 | 47,4 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 212 → 212, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 132 Quellen gestartet, davon 21 Noten der Musik.
Tagesline: Ghost in 1073 von 3293 Bildern sichtbar.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3293 | 23 / 29 | 7.785 / 10.733 | 0,4 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.733 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,4 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -3,1 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
3293 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 26 | 29 |
| Dreiecke pro Bild | 7.785 | 8.653 | 10.733 |
| CPU-Zeit pro Bild (ms) | 0,7 | 2,0 | 47,7 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 212 → 212, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 195 Quellen gestartet, davon 57 Noten der Musik.
Tagesline: Ghost in 1073 von 3293 Bildern sichtbar.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3293 | 23 / 29 | 7.785 / 10.733 | 2,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.733 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 2,0 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 1,1 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
3273 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 26 | 28 |
| Dreiecke pro Bild | 7.793 | 8.653 | 9.627 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,9 | 15,1 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 212 → 212, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 150 Quellen gestartet, davon 32 Noten der Musik.
Tagesline: Ghost in 1073 von 3273 Bildern sichtbar.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3273 | 23 / 28 | 7.793 / 9.627 | 0,9 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 28 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.627 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -1,0 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
3273 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 26 | 28 |
| Dreiecke pro Bild | 7.793 | 8.653 | 9.627 |
| CPU-Zeit pro Bild (ms) | 0,7 | 1,8 | 46,9 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 212 → 212, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 181 Quellen gestartet, davon 47 Noten der Musik.
Tagesline: Ghost in 1073 von 3273 Bildern sichtbar.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3273 | 23 / 28 | 7.793 / 9.627 | 1,8 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 28 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.627 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,8 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,4 | 2 | eingehalten |

## Nachmessung zur Speicher-Zeile (desk ×1)

Die erste Messung oben meldete 2,6 MB pro Spielminute („überschritten“). Die Zeile rechnet aus dem zweiten Lauf nach dem Aufwärmen hoch, hier rund 17 s, also sehr kurz. Drei Wiederholungen mit Ghost: 1,5 / −3,3 / −3,2 MB/min; zwei ohne Ghost (Endlos): −2,3 / −4,3 MB/min. Der Wert pendelt mit dem Zeitpunkt der Speicherbereinigung, ein Zuwachs durch den Ghost ist nicht zu sehen. Der Ghost kann auch nicht wachsen: Seine Simulation bleibt am Ende des gespeicherten Laufs stehen (`meta/ghost-replay.mjs`).
