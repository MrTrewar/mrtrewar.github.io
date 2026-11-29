# Performance (2026-11-28, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7.

### desk (1440×900), CPU-Drosselung ×1
3846 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 29 |
| Dreiecke pro Bild | 7.893 | 8.615 | 10.913 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,6 | 68,0 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 192 → 192, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 143 Quellen gestartet, davon 21 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3846 | 23 / 29 | 7.893 / 10.913 | 0,6 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.913 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,6 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -4,0 | 2 | eingehalten |

### desk (1440×900), CPU-Drosselung ×4
3846 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 29 |
| Dreiecke pro Bild | 7.893 | 8.615 | 10.913 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,3 | 45,5 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 192 → 192, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 177 Quellen gestartet, davon 39 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3846 | 23 / 29 | 7.893 / 10.913 | 1,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 10.913 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,3 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,2 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
3735 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 29 |
| Dreiecke pro Bild | 7.889 | 8.653 | 11.061 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,3 | 51,2 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 196 → 196, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 144 Quellen gestartet, davon 17 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3735 | 23 / 29 | 7.889 / 11.061 | 0,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 11.061 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,3 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -3,1 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
3735 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 29 |
| Dreiecke pro Bild | 7.889 | 8.653 | 11.061 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,2 | 46,8 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 196 → 196, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 188 Quellen gestartet, davon 38 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 3735 | 23 / 29 | 7.889 / 11.061 | 1,2 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 11.061 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,0 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
4062 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 28 |
| Dreiecke pro Bild | 7.657 | 8.675 | 9.955 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,3 | 50,9 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 204 → 204, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 149 Quellen gestartet, davon 19 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4062 | 23 / 28 | 7.657 / 9.955 | 0,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 28 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.955 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,3 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -3,4 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
4062 Bilder in zwei Läufen vom Start bis zur Endkarte, Ägypten nicht erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 24 | 28 |
| Dreiecke pro Bild | 7.657 | 8.675 | 9.955 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,3 | 45,4 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 204 → 204, Texturen 24 → 24 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 203 Quellen gestartet, davon 43 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Dschungel | 4062 | 23 / 28 | 7.657 / 9.955 | 1,3 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 28 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.955 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,3 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,4 | 2 | eingehalten |
