# Performance (2026-11-27, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in dunes (Kurs-Bot, 30 s in der Welt).

### desk (1440×900), CPU-Drosselung ×1
6092 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 22 | 39 |
| Dreiecke pro Bild | 7.247 | 8.255 | 14.202 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,0 | 65,6 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 261 → 261, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4070 | 19 / 21 | 7.355 / 8.257 | 1,0 | 0 |
| Dschungel | 2022 | 12 / 39 | 4.204 / 14.202 | 0,6 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 39 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.202 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,1 | 2 | eingehalten |

### desk (1440×900), CPU-Drosselung ×4
6092 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 22 | 39 |
| Dreiecke pro Bild | 7.247 | 8.255 | 14.202 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,2 | 18,3 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 261 → 261, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4070 | 19 / 21 | 7.355 / 8.257 | 1,2 | 0 |
| Dschungel | 2022 | 12 / 39 | 4.204 / 14.202 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 39 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.202 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,1 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
5828 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 41 |
| Dreiecke pro Bild | 7.235 | 8.209 | 13.920 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,6 | 50,1 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 273 → 273, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4058 | 19 / 23 | 7.307 / 8.255 | 0,7 | 0 |
| Dschungel | 1770 | 12 / 41 | 4.096 / 13.920 | 0,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.920 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,6 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,5 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
5828 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 41 |
| Dreiecke pro Bild | 7.235 | 8.209 | 13.920 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,1 | 17,8 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 273 → 273, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4058 | 19 / 23 | 7.307 / 8.255 | 1,1 | 0 |
| Dschungel | 1770 | 12 / 41 | 4.096 / 13.920 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.920 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,1 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,5 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
5842 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 41 |
| Dreiecke pro Bild | 7.233 | 8.173 | 13.920 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,7 | 56,6 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 281 → 281, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4061 | 19 / 23 | 7.305 / 8.255 | 0,8 | 0 |
| Dschungel | 1781 | 13 / 41 | 3.851 / 13.920 | 0,5 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.920 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,7 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,5 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
5842 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in dunes.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 23 | 41 |
| Dreiecke pro Bild | 7.233 | 8.173 | 13.920 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,1 | 16,8 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 281 → 281, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dünen | 4061 | 19 / 23 | 7.305 / 8.255 | 1,2 | 0 |
| Dschungel | 1781 | 13 / 41 | 3.851 / 13.920 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.920 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,1 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,5 | 2 | eingehalten |
