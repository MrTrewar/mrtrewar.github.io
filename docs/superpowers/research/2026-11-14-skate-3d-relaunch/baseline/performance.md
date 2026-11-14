# Performance (2026-11-14, ./game.js)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7.

### desk (1440×900), CPU-Drosselung ×1
2180 Bilder vom Start bis zur Endkarte, Ägypten erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 267 | 317 | 346 |
| Dreiecke pro Bild | 154.630 | 265.916 | 277.372 |
| CPU-Zeit pro Bild (ms) | 0,5 | 0,8 | 26,2 |

Shader-Programme: 12 im Menü, 20 nach dem Lauf (8 während des Spiels gelinkt). Lebende WebGL-Puffer 425 → 781, Texturen 47 → 118 (nach 10 s → Ende der Fahrt).

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 346 | 90 | überschritten |
| Dreiecke pro Bild (Maximum) | 277.372 | 60.000 | überschritten |
| Shader-Programme im Spiel gelinkt | 8 | 0 | überschritten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,8 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute) | 3,3 | 2 | überschritten |

### desk (1440×900), CPU-Drosselung ×4
2180 Bilder vom Start bis zur Endkarte, Ägypten erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 267 | 317 | 346 |
| Dreiecke pro Bild | 154.630 | 265.916 | 277.372 |
| CPU-Zeit pro Bild (ms) | 2,4 | 4,1 | 45,6 |

Shader-Programme: 12 im Menü, 20 nach dem Lauf (8 während des Spiels gelinkt). Lebende WebGL-Puffer 425 → 781, Texturen 47 → 118 (nach 10 s → Ende der Fahrt).

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 346 | 90 | überschritten |
| Dreiecke pro Bild (Maximum) | 277.372 | 60.000 | überschritten |
| Shader-Programme im Spiel gelinkt | 8 | 0 | überschritten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 4,1 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute) | 3,3 | 2 | überschritten |

### land (844×390), CPU-Drosselung ×1
2180 Bilder vom Start bis zur Endkarte, Ägypten erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 268 | 316 | 346 |
| Dreiecke pro Bild | 154.562 | 265.916 | 277.372 |
| CPU-Zeit pro Bild (ms) | 0,6 | 0,9 | 21,6 |

Shader-Programme: 12 im Menü, 20 nach dem Lauf (8 während des Spiels gelinkt). Lebende WebGL-Puffer 425 → 769, Texturen 47 → 118 (nach 10 s → Ende der Fahrt).

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 346 | 90 | überschritten |
| Dreiecke pro Bild (Maximum) | 277.372 | 60.000 | überschritten |
| Shader-Programme im Spiel gelinkt | 8 | 0 | überschritten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute) | 2,7 | 2 | überschritten |

### land (844×390), CPU-Drosselung ×4
2180 Bilder vom Start bis zur Endkarte, Ägypten erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 268 | 316 | 346 |
| Dreiecke pro Bild | 154.562 | 265.916 | 277.372 |
| CPU-Zeit pro Bild (ms) | 2,6 | 4,7 | 55,9 |

Shader-Programme: 12 im Menü, 20 nach dem Lauf (8 während des Spiels gelinkt). Lebende WebGL-Puffer 425 → 769, Texturen 47 → 118 (nach 10 s → Ende der Fahrt).

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 346 | 90 | überschritten |
| Dreiecke pro Bild (Maximum) | 277.372 | 60.000 | überschritten |
| Shader-Programme im Spiel gelinkt | 8 | 0 | überschritten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 4,7 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute) | 2,8 | 2 | überschritten |

### phone (390×844), CPU-Drosselung ×1
2180 Bilder vom Start bis zur Endkarte, Ägypten erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 268 | 318 | 347 |
| Dreiecke pro Bild | 154.630 | 265.916 | 277.372 |
| CPU-Zeit pro Bild (ms) | 0,6 | 0,9 | 27,2 |

Shader-Programme: 12 im Menü, 20 nach dem Lauf (8 während des Spiels gelinkt). Lebende WebGL-Puffer 425 → 781, Texturen 47 → 118 (nach 10 s → Ende der Fahrt).

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 347 | 90 | überschritten |
| Dreiecke pro Bild (Maximum) | 277.372 | 60.000 | überschritten |
| Shader-Programme im Spiel gelinkt | 8 | 0 | überschritten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute) | 2,9 | 2 | überschritten |

### phone (390×844), CPU-Drosselung ×4
2180 Bilder vom Start bis zur Endkarte, Ägypten erreicht.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 268 | 318 | 347 |
| Dreiecke pro Bild | 154.630 | 265.916 | 277.372 |
| CPU-Zeit pro Bild (ms) | 2,6 | 4,4 | 50,2 |

Shader-Programme: 12 im Menü, 20 nach dem Lauf (8 während des Spiels gelinkt). Lebende WebGL-Puffer 425 → 781, Texturen 47 → 118 (nach 10 s → Ende der Fahrt).

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 347 | 90 | überschritten |
| Dreiecke pro Bild (Maximum) | 277.372 | 60.000 | überschritten |
| Shader-Programme im Spiel gelinkt | 8 | 0 | überschritten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 4,4 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute) | 2,9 | 2 | überschritten |
