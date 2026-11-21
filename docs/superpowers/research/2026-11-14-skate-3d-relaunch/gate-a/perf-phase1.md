# Performance (2026-11-21, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7.

### desk (1440×900), CPU-Drosselung ×1
4377 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 85 | 137 | 147 |
| Dreiecke pro Bild | 19.318 | 57.620 | 60.302 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,4 | 9,7 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 638 → 666, Texturen 98 → 98 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 1868 | 64 / 66 | 7.157 / 7.629 | 0,3 | 0 |
| Neonstadt | 1437 | 119 / 147 | 56.270 / 60.302 | 0,5 | 0 |
| Ägypten | 1072 | 90 / 116 | 19.914 / 28.206 | 0,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 147 | 90 | überschritten |
| Dreiecke pro Bild (Maximum) | 60.302 | 60.000 | überschritten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,4 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,9 | 2 | eingehalten |

### desk (1440×900), CPU-Drosselung ×4
4377 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 85 | 137 | 147 |
| Dreiecke pro Bild | 19.318 | 57.620 | 60.302 |
| CPU-Zeit pro Bild (ms) | 0,9 | 2,0 | 20,1 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 638 → 666, Texturen 98 → 98 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 1868 | 64 / 66 | 7.157 / 7.629 | 1,2 | 0 |
| Neonstadt | 1437 | 119 / 147 | 56.270 / 60.302 | 2,3 | 0 |
| Ägypten | 1072 | 90 / 116 | 19.914 / 28.206 | 1,4 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 147 | 90 | überschritten |
| Dreiecke pro Bild (Maximum) | 60.302 | 60.000 | überschritten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 2,0 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,9 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
4377 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 83 | 132 | 143 |
| Dreiecke pro Bild | 19.218 | 56.664 | 59.370 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,4 | 8,3 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 638 → 666, Texturen 98 → 98 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 1868 | 64 / 66 | 7.157 / 7.629 | 0,3 | 0 |
| Neonstadt | 1437 | 116 / 143 | 56.038 / 59.370 | 0,5 | 0 |
| Ägypten | 1072 | 87 / 114 | 19.722 / 27.726 | 0,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 143 | 90 | überschritten |
| Dreiecke pro Bild (Maximum) | 59.370 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,4 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,9 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
4377 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 83 | 132 | 143 |
| Dreiecke pro Bild | 19.218 | 56.664 | 59.370 |
| CPU-Zeit pro Bild (ms) | 0,9 | 1,9 | 27,1 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 638 → 666, Texturen 98 → 98 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 1868 | 64 / 66 | 7.157 / 7.629 | 1,2 | 0 |
| Neonstadt | 1437 | 116 / 143 | 56.038 / 59.370 | 2,2 | 0 |
| Ägypten | 1072 | 87 / 114 | 19.722 / 27.726 | 1,4 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 143 | 90 | überschritten |
| Dreiecke pro Bild (Maximum) | 59.370 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,9 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
4377 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 82 | 133 | 142 |
| Dreiecke pro Bild | 19.218 | 56.624 | 59.282 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,4 | 18,3 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 642 → 670, Texturen 98 → 98 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 1868 | 64 / 66 | 7.157 / 7.629 | 0,3 | 0 |
| Neonstadt | 1437 | 119 / 142 | 55.506 / 59.282 | 0,5 | 0 |
| Ägypten | 1072 | 88 / 110 | 19.632 / 26.910 | 0,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 142 | 90 | überschritten |
| Dreiecke pro Bild (Maximum) | 59.282 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,4 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,9 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
4377 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 82 | 133 | 142 |
| Dreiecke pro Bild | 19.218 | 56.624 | 59.282 |
| CPU-Zeit pro Bild (ms) | 0,9 | 2,0 | 21,1 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 642 → 670, Texturen 98 → 98 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 1868 | 64 / 66 | 7.157 / 7.629 | 1,3 | 0 |
| Neonstadt | 1437 | 119 / 142 | 55.506 / 59.282 | 2,3 | 0 |
| Ägypten | 1072 | 88 / 110 | 19.632 / 26.910 | 1,6 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 142 | 90 | überschritten |
| Dreiecke pro Bild (Maximum) | 59.282 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 2,0 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,9 | 2 | eingehalten |
