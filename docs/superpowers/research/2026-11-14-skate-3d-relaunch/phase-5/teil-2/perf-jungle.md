# Performance (2026-11-22, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in jungle (Kurs-Bot, 30 s in der Welt).

### desk (1440×900), CPU-Drosselung ×1
7056 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in jungle.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 44 |
| Dreiecke pro Bild | 7.835 | 12.656 | 18.553 |
| CPU-Zeit pro Bild (ms) | 0,2 | 1,0 | 58,2 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 276 → 276, Texturen 32 → 33 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4709 | 23 / 25 | 7.955 / 8.577 | 1,0 | 0 |
| Neonstadt | 2347 | 14 / 44 | 4.000 / 18.553 | 1,1 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 44 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.553 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,2 | 2 | eingehalten |

### desk (1440×900), CPU-Drosselung ×4
7056 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in jungle.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 44 |
| Dreiecke pro Bild | 7.835 | 12.656 | 18.553 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,2 | 20,0 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 276 → 276, Texturen 32 → 33 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4709 | 23 / 25 | 7.955 / 8.577 | 1,3 | 0 |
| Neonstadt | 2347 | 14 / 44 | 4.000 / 18.553 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 44 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.553 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,2 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
7063 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in jungle.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 44 |
| Dreiecke pro Bild | 7.833 | 12.650 | 18.543 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,8 | 48,6 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 276 → 276, Texturen 32 → 33 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4709 | 23 / 25 | 7.951 / 8.573 | 0,8 | 0 |
| Neonstadt | 2354 | 14 / 44 | 3.960 / 18.543 | 0,5 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 44 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.543 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,8 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,3 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
7063 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in jungle.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 44 |
| Dreiecke pro Bild | 7.833 | 12.650 | 18.543 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,1 | 17,5 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 276 → 276, Texturen 32 → 33 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4709 | 23 / 25 | 7.951 / 8.573 | 1,2 | 0 |
| Neonstadt | 2354 | 14 / 44 | 3.960 / 18.543 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 44 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.543 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,1 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,3 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
7031 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in jungle.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 44 |
| Dreiecke pro Bild | 7.833 | 12.648 | 18.539 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,8 | 51,2 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 272 → 272, Texturen 32 → 33 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4709 | 23 / 25 | 7.951 / 8.573 | 0,8 | 0 |
| Neonstadt | 2322 | 12 / 44 | 3.460 / 18.539 | 0,5 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 44 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.539 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,8 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,3 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
7031 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in jungle.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 44 |
| Dreiecke pro Bild | 7.833 | 12.648 | 18.539 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,2 | 16,5 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 272 → 272, Texturen 32 → 33 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4709 | 23 / 25 | 7.951 / 8.573 | 1,2 | 0 |
| Neonstadt | 2322 | 12 / 44 | 3.460 / 18.539 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 44 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.539 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,3 | 2 | eingehalten |
