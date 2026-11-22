# Performance (2026-11-22, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7.

### desk (1440×900), CPU-Drosselung ×1
5615 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 14 | 24 | 31 |
| Dreiecke pro Bild | 4.444 | 8.601 | 10.619 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,3 | 62,7 |

Shader-Programme: 34 im Menü, 34 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 195 → 195, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 5615 | 14 / 31 | 4.444 / 10.619 | 1,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 31 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.619 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,3 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,4 | 2 | eingehalten |

### desk (1440×900), CPU-Drosselung ×4
5615 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 14 | 24 | 31 |
| Dreiecke pro Bild | 4.444 | 8.601 | 10.619 |
| CPU-Zeit pro Bild (ms) | 0,5 | 1,3 | 16,7 |

Shader-Programme: 34 im Menü, 34 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 195 → 195, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 5615 | 14 / 31 | 4.444 / 10.619 | 1,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 31 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.619 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,3 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,5 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
5917 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 14 | 24 | 31 |
| Dreiecke pro Bild | 4.404 | 8.527 | 10.767 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,0 | 48,8 |

Shader-Programme: 34 im Menü, 34 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 195 → 195, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 5917 | 14 / 31 | 4.404 / 10.767 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 31 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.767 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,5 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
5917 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 14 | 24 | 31 |
| Dreiecke pro Bild | 4.404 | 8.527 | 10.767 |
| CPU-Zeit pro Bild (ms) | 0,4 | 1,1 | 19,1 |

Shader-Programme: 34 im Menü, 34 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 195 → 195, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 5917 | 14 / 31 | 4.404 / 10.767 | 1,1 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 31 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.767 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,1 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,6 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
5432 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 24 | 30 |
| Dreiecke pro Bild | 3.826 | 8.463 | 9.661 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,8 | 51,7 |

Shader-Programme: 34 im Menü, 34 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 199 → 199, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 5432 | 13 / 30 | 3.826 / 9.661 | 0,8 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.661 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,8 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -1,3 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
5432 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 24 | 30 |
| Dreiecke pro Bild | 3.826 | 8.463 | 9.661 |
| CPU-Zeit pro Bild (ms) | 0,4 | 1,2 | 16,8 |

Shader-Programme: 34 im Menü, 34 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 199 → 199, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 5432 | 13 / 30 | 3.826 / 9.661 | 1,2 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.661 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -1,3 | 2 | eingehalten |
