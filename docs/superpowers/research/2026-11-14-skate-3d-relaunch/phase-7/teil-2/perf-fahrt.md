# Performance (2026-11-28, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7.

### desk (1440×900), CPU-Drosselung ×1
3400 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 29 |
| Dreiecke pro Bild | 7.889 | 8.645 | 10.587 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,6 | 63,7 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 200 → 200, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 151 Quellen gestartet, davon 21 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3400 | 23 / 29 | 7.889 / 10.587 | 0,6 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.587 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,6 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -4,1 | 2 | eingehalten |

### desk (1440×900), CPU-Drosselung ×4
3400 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 29 |
| Dreiecke pro Bild | 7.889 | 8.645 | 10.587 |
| CPU-Zeit pro Bild (ms) | 0,9 | 3,6 | 49,0 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 200 → 200, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 238 Quellen gestartet, davon 79 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3400 | 23 / 29 | 7.889 / 10.587 | 3,6 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.587 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 3,6 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 1,2 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
3571 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 29 |
| Dreiecke pro Bild | 7.773 | 8.571 | 10.737 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,3 | 38,9 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 200 → 200, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 136 Quellen gestartet, davon 19 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3571 | 23 / 29 | 7.773 / 10.737 | 0,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.737 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,3 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -3,8 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
3571 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 29 |
| Dreiecke pro Bild | 7.773 | 8.571 | 10.737 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,4 | 42,9 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 200 → 200, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 184 Quellen gestartet, davon 44 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3571 | 23 / 29 | 7.773 / 10.737 | 1,4 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.737 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,4 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,7 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
3333 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 28 |
| Dreiecke pro Bild | 7.953 | 8.639 | 9.631 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,3 | 48,5 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 204 → 204, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 145 Quellen gestartet, davon 19 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3333 | 23 / 28 | 7.953 / 9.631 | 0,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 28 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.631 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,3 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -4,5 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
3333 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 28 |
| Dreiecke pro Bild | 7.953 | 8.639 | 9.631 |
| CPU-Zeit pro Bild (ms) | 0,7 | 2,2 | 46,0 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 204 → 204, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 204 Quellen gestartet, davon 53 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3333 | 23 / 28 | 7.953 / 9.631 | 2,2 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 28 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.631 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 2,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,8 | 2 | eingehalten |
