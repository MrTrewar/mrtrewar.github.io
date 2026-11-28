# Performance (2026-11-28, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in dunes (Kurs-Bot, 30 s in der Welt).

### desk (1440×900), CPU-Drosselung ×1
5483 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 41 |
| Dreiecke pro Bild | 7.259 | 8.427 | 14.656 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,8 | 60,4 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 269 → 277, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 215 Quellen gestartet, davon 28 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4034 | 20 / 23 | 7.357 / 8.389 | 0,9 | 0 |
| Dschungel | 1449 | 14 / 41 | 4.354 / 14.656 | 0,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.656 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,8 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,1 | 2 | eingehalten |

### desk (1440×900), CPU-Drosselung ×4
5483 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 41 |
| Dreiecke pro Bild | 7.259 | 8.427 | 14.656 |
| CPU-Zeit pro Bild (ms) | 0,7 | 1,5 | 57,3 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 269 → 277, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 259 Quellen gestartet, davon 53 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4034 | 20 / 23 | 7.357 / 8.389 | 1,6 | 0 |
| Dschungel | 1449 | 14 / 41 | 4.354 / 14.656 | 1,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.656 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,5 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,0 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
5786 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 41 |
| Dreiecke pro Bild | 7.139 | 8.173 | 13.442 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,7 | 50,2 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 269 → 269, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 213 Quellen gestartet, davon 22 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4127 | 19 / 20 | 7.235 / 7.979 | 0,7 | 0 |
| Dschungel | 1659 | 13 / 41 | 4.258 / 13.442 | 0,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.442 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,7 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,1 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
5786 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 41 |
| Dreiecke pro Bild | 7.139 | 8.173 | 13.442 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,4 | 51,3 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 269 → 269, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 268 Quellen gestartet, davon 51 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4127 | 19 / 20 | 7.235 / 7.979 | 1,5 | 0 |
| Dschungel | 1659 | 13 / 41 | 4.258 / 13.442 | 1,1 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.442 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,4 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,0 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
5545 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 41 |
| Dreiecke pro Bild | 7.197 | 8.175 | 13.440 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,7 | 47,9 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 273 → 273, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 219 Quellen gestartet, davon 25 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4131 | 19 / 20 | 7.235 / 7.979 | 0,8 | 0 |
| Dschungel | 1414 | 13 / 41 | 3.939 / 13.440 | 0,5 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.440 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,7 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,0 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
5545 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 41 |
| Dreiecke pro Bild | 7.197 | 8.175 | 13.440 |
| CPU-Zeit pro Bild (ms) | 0,7 | 1,5 | 51,5 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 273 → 273, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 269 Quellen gestartet, davon 54 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4131 | 19 / 20 | 7.235 / 7.979 | 1,5 | 0 |
| Dschungel | 1414 | 13 / 41 | 3.939 / 13.440 | 1,1 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.440 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,5 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,0 | 2 | eingehalten |
