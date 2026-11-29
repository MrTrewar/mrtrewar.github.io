# Performance (2026-11-22, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in dunes (Kurs-Bot, 30 s in der Welt).

### desk (1440×900), CPU-Drosselung ×1
6509 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 40 |
| Dreiecke pro Bild | 6.567 | 8.147 | 14.092 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,0 | 59,0 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 264 → 264, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4041 | 19 / 20 | 6.759 / 7.827 | 0,9 | 0 |
| Dschungel | 2468 | 14 / 40 | 4.002 / 14.092 | 1,4 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 40 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.092 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,6 | 2 | eingehalten |

### desk (1440×900), CPU-Drosselung ×4
6509 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 40 |
| Dreiecke pro Bild | 6.567 | 8.147 | 14.092 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,2 | 16,9 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 264 → 264, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4041 | 19 / 20 | 6.759 / 7.827 | 1,3 | 0 |
| Dschungel | 2468 | 14 / 40 | 4.002 / 14.092 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 40 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.092 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,1 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
6515 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 40 |
| Dreiecke pro Bild | 6.563 | 8.145 | 14.088 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,7 | 49,7 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 264 → 264, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4041 | 19 / 20 | 6.757 / 7.825 | 0,7 | 0 |
| Dschungel | 2474 | 14 / 40 | 3.993 / 14.088 | 0,7 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 40 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.088 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,7 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,2 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
6515 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 40 |
| Dreiecke pro Bild | 6.563 | 8.145 | 14.088 |
| CPU-Zeit pro Bild (ms) | 0,5 | 1,1 | 17,7 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 264 → 264, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4041 | 19 / 20 | 6.757 / 7.825 | 1,1 | 0 |
| Dschungel | 2474 | 14 / 40 | 3.993 / 14.088 | 0,9 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 40 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.088 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,1 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,2 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
6479 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 40 |
| Dreiecke pro Bild | 6.563 | 8.145 | 14.088 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,7 | 50,3 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 260 → 260, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4041 | 19 / 20 | 6.757 / 7.825 | 0,7 | 0 |
| Dschungel | 2438 | 13 / 40 | 3.486 / 14.088 | 0,6 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 40 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.088 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,7 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,2 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
6479 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 40 |
| Dreiecke pro Bild | 6.563 | 8.145 | 14.088 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,1 | 15,7 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 260 → 260, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4041 | 19 / 20 | 6.757 / 7.825 | 1,1 | 0 |
| Dschungel | 2438 | 13 / 40 | 3.486 / 14.088 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 40 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.088 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,1 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,2 | 2 | eingehalten |
