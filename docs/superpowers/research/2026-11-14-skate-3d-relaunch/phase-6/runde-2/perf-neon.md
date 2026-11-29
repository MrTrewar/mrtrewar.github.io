# Performance (2026-11-28, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in neon (Kurs-Bot, 30 s in der Welt).

### desk (1440×900), CPU-Drosselung ×1
5584 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.611 | 13.286 | 18.123 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,8 | 74,1 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 277 → 277, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 238 Quellen gestartet, davon 27 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 3949 | 24 / 27 | 12.888 / 13.560 | 0,9 | 0 |
| Dünen | 1635 | 13 / 41 | 4.454 / 18.123 | 0,6 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.123 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,8 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -1,0 | 2 | eingehalten |

### desk (1440×900), CPU-Drosselung ×4
5584 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.611 | 13.286 | 18.123 |
| CPU-Zeit pro Bild (ms) | 0,7 | 1,8 | 52,7 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 277 → 277, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 303 Quellen gestartet, davon 64 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 3949 | 24 / 27 | 12.888 / 13.560 | 1,8 | 0 |
| Dünen | 1635 | 13 / 41 | 4.454 / 18.123 | 1,6 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.123 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,8 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | -0,0 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×1
5490 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.624 | 13.279 | 18.111 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,5 | 59,5 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 277 → 277, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 211 Quellen gestartet, davon 24 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 3895 | 24 / 27 | 12.892 / 13.552 | 0,6 | 0 |
| Dünen | 1595 | 13 / 41 | 4.614 / 18.111 | 0,2 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.111 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,5 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,4 | 2 | eingehalten |

### land (844×390), CPU-Drosselung ×4
5490 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 41 |
| Dreiecke pro Bild | 12.624 | 13.279 | 18.111 |
| CPU-Zeit pro Bild (ms) | 0,6 | 1,3 | 52,3 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 277 → 277, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 266 Quellen gestartet, davon 54 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 3895 | 24 / 27 | 12.892 / 13.552 | 1,3 | 0 |
| Dünen | 1595 | 13 / 41 | 4.614 / 18.111 | 1,1 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 41 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.111 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,3 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,5 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×1
5446 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 39 |
| Dreiecke pro Bild | 12.722 | 13.262 | 18.109 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,7 | 51,7 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 273 → 273, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 217 Quellen gestartet, davon 24 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 3931 | 24 / 27 | 12.874 / 13.564 | 0,7 | 0 |
| Dünen | 1515 | 12 / 39 | 4.250 / 18.109 | 0,5 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 39 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.109 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,7 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,1 | 2 | eingehalten |

### phone (390×844), CPU-Drosselung ×4
5446 Bilder in zwei Läufen vom Start bis zur Endkarte, Start in neon.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 23 | 25 | 39 |
| Dreiecke pro Bild | 12.722 | 13.262 | 18.109 |
| CPU-Zeit pro Bild (ms) | 0,7 | 1,8 | 55,4 |

Shader-Programme: 28 im Menü, 28 nach dem Lauf (0 während des Spiels gelinkt). Lebende WebGL-Puffer 273 → 273, Texturen 30 → 31 (zweiter Lauf: nach 10 s → Ende der Fahrt).
Ton: Kontext running, 284 Quellen gestartet, davon 63 Noten der Musik.

| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |
| --- | --- | --- | --- | --- | --- |
| Neonstadt | 3931 | 24 / 27 | 12.874 / 13.564 | 1,8 | 0 |
| Dünen | 1515 | 12 / 39 | 4.250 / 18.109 | 1,5 | 0 |

| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 39 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 18.109 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,8 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf) | 0,0 | 2 | eingehalten |
