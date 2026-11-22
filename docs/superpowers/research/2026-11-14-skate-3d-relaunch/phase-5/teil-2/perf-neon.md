# Performance (2026-11-22, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in neon (Kurs-Bot, 30 s in der Welt).

### desk (1440×900), CPU-Drosselung ×1
7306 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.388 | 13.328 | 17.585 |
| CPU-Zeit pro Bild (ms) | 0,2 | 1,0 | 46,7 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 268 → 268, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 4539 | 24 / 27 | 12.776 / 13.592 | 1,0 | 0 |
| Dünen | 2767 | 14 / 41 | 4.070 / 17.585 | 1,4 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 17.585 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,3 | 2 | eingehalten |

### desk (1440×900), CPU-Drosselung ×4
7306 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.388 | 13.328 | 17.585 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,2 | 14,5 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 268 → 268, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 4539 | 24 / 27 | 12.776 / 13.592 | 1,3 | 0 |
| Dünen | 2767 | 14 / 41 | 4.070 / 17.585 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 17.585 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,3 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
7312 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.384 | 13.320 | 17.535 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,8 | 48,5 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 268 → 268, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 4539 | 24 / 27 | 12.768 / 13.586 | 0,7 | 0 |
| Dünen | 2773 | 14 / 41 | 4.060 / 17.535 | 1,1 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 17.535 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,8 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,3 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
7312 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.384 | 13.320 | 17.535 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,2 | 16,9 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 268 → 268, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 4539 | 24 / 27 | 12.768 / 13.586 | 1,2 | 0 |
| Dünen | 2773 | 14 / 41 | 4.060 / 17.535 | 0,9 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 17.535 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,4 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
7277 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.384 | 13.318 | 17.571 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,8 | 50,0 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 264 → 264, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 4539 | 24 / 27 | 12.766 / 13.586 | 0,8 | 0 |
| Dünen | 2738 | 13 / 41 | 3.502 / 17.571 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 17.571 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,8 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,4 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
7277 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.384 | 13.318 | 17.571 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,2 | 15,4 |

Shader-Programme: 26 im Menü, 26 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 264 → 264, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 4539 | 24 / 27 | 12.766 / 13.586 | 1,2 | 0 |
| Dünen | 2738 | 13 / 41 | 3.502 / 17.571 | 1,0 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 17.571 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,4 | 2 | eingehalten |
