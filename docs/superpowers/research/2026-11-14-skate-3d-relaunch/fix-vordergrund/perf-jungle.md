# Performance (2026-11-27, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in jungle (Kurs-Bot, 30 s in der Welt).

### desk (1440×900), CPU-Drosselung ×1
6313 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in jungle.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 43 |
| Dreiecke pro Bild | 8.109 | 12.734 | 19.251 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,9 | 100,8 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 289 → 289, Texturen 32 → 33 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4345 | 23 / 24 | 8.149 / 8.893 | 1,0 | 0 |
| Neonstadt | 1968 | 12 / 43 | 3.752 / 19.251 | 0,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 43 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 19.251 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,3 | 2 | eingehalten |

### desk (1440×900), CPU-Drosselung ×4
6313 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in jungle.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 43 |
| Dreiecke pro Bild | 8.109 | 12.734 | 19.251 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,2 | 15,4 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 289 → 289, Texturen 32 → 33 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4345 | 23 / 24 | 8.149 / 8.893 | 1,2 | 0 |
| Neonstadt | 1968 | 12 / 43 | 3.752 / 19.251 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 43 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 19.251 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,3 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
6313 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in jungle.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 43 |
| Dreiecke pro Bild | 8.107 | 12.726 | 19.237 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,7 | 83,3 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 289 → 289, Texturen 32 → 33 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4345 | 23 / 24 | 8.147 / 8.891 | 0,8 | 0 |
| Neonstadt | 1968 | 12 / 43 | 3.738 / 19.237 | 0,2 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 43 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 19.237 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,7 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,3 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
6313 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in jungle.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 43 |
| Dreiecke pro Bild | 8.107 | 12.726 | 19.237 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,1 | 18,3 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 289 → 289, Texturen 32 → 33 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4345 | 23 / 24 | 8.147 / 8.891 | 1,2 | 0 |
| Neonstadt | 1968 | 12 / 43 | 3.738 / 19.237 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 43 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 19.237 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,1 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,3 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
6305 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in jungle.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 45 |
| Dreiecke pro Bild | 8.025 | 13.108 | 20.233 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,7 | 53,0 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 289 → 297, Texturen 32 → 33 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4035 | 23 / 27 | 8.239 / 8.939 | 0,7 | 0 |
| Neonstadt | 2270 | 12 / 45 | 3.298 / 20.233 | 0,7 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 45 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 20.233 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,7 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,2 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
6305 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in jungle.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 45 |
| Dreiecke pro Bild | 8.025 | 13.108 | 20.233 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,2 | 17,4 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 289 → 297, Texturen 32 → 33 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4035 | 23 / 27 | 8.239 / 8.939 | 1,2 | 0 |
| Neonstadt | 2270 | 12 / 45 | 3.298 / 20.233 | 1,2 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 45 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 20.233 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,2 | 2 | eingehalten |
