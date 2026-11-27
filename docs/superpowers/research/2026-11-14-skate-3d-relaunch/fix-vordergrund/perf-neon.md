# Performance (2026-11-27, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in neon (Kurs-Bot, 30 s in der Welt).

### desk (1440×900), CPU-Drosselung ×1
5871 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.566 | 13.200 | 18.231 |
| CPU-Zeit pro Bild (ms) | 0,2 | 1,0 | 94,5 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 277 → 277, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 4301 | 24 / 27 | 12.764 / 13.406 | 1,1 | 0 |
| Dünen | 1570 | 12 / 41 | 4.428 / 18.231 | 0,4 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.231 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,5 | 2 | eingehalten |

### desk (1440×900), CPU-Drosselung ×4
5871 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.566 | 13.200 | 18.231 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,2 | 17,2 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 277 → 277, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 4301 | 24 / 27 | 12.764 / 13.406 | 1,2 | 0 |
| Dünen | 1570 | 12 / 41 | 4.428 / 18.231 | 1,1 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.231 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,2 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
5552 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.544 | 13.290 | 18.769 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,6 | 84,0 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 277 → 277, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 3916 | 24 / 27 | 12.892 / 13.634 | 0,7 | 0 |
| Dünen | 1636 | 13 / 41 | 4.442 / 18.769 | 0,2 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.769 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,6 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,1 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
5552 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.544 | 13.290 | 18.769 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,1 | 17,0 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 277 → 277, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 3916 | 24 / 27 | 12.892 / 13.634 | 1,2 | 0 |
| Dünen | 1636 | 13 / 41 | 4.442 / 18.769 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.769 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,1 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,1 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
5710 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.573 | 13.192 | 18.217 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,7 | 53,5 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 273 → 273, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 4301 | 24 / 27 | 12.754 / 13.396 | 0,8 | 0 |
| Dünen | 1409 | 12 / 41 | 3.976 / 18.217 | 0,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.217 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,7 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,2 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
5710 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.573 | 13.192 | 18.217 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,2 | 15,5 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 273 → 273, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 4301 | 24 / 27 | 12.754 / 13.396 | 1,2 | 0 |
| Dünen | 1409 | 12 / 41 | 3.976 / 18.217 | 1,2 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.217 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,2 | 2 | eingehalten |
