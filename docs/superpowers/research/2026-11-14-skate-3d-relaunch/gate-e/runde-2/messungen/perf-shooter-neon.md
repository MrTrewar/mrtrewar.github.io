# Performance (2026-11-23, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in neon (Kurs-Bot, 30 s in der Welt).

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×1
2940 Bilder vom Sturz über den Übergang bis zur Karte, 46,0 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 14 | 22 | 30 |
| Dreiecke pro Bild | 3.853 | 4.590 | 14.334 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,5 | 55,7 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.334 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,5 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,1 | 2 | eingehalten |

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×4
2940 Bilder vom Sturz über den Übergang bis zur Karte, 46,0 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 14 | 22 | 30 |
| Dreiecke pro Bild | 3.853 | 4.590 | 14.334 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,9 | 16,3 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.334 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,7 | 2 | eingehalten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×1
2255 Bilder vom Sturz über den Übergang bis zur Karte, 34,6 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 19 | 30 |
| Dreiecke pro Bild | 3.764 | 4.886 | 14.480 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,1 | 60,6 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.480 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,1 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,4 | 2 | eingehalten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×4
2255 Bilder vom Sturz über den Übergang bis zur Karte, 34,6 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 19 | 30 |
| Dreiecke pro Bild | 3.764 | 4.886 | 14.480 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,9 | 19,0 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.480 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,9 | 2 | eingehalten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×1
3547 Bilder vom Sturz über den Übergang bis zur Karte, 56,1 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 17 | 23 | 29 |
| Dreiecke pro Bild | 3.610 | 4.324 | 13.372 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,4 | 50,7 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.372 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,4 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,8 | 2 | eingehalten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×4
3547 Bilder vom Sturz über den Übergang bis zur Karte, 56,1 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 17 | 23 | 29 |
| Dreiecke pro Bild | 3.610 | 4.324 | 13.372 |
| CPU-Zeit pro Bild (ms) | 0,3 | 0,9 | 18,1 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.372 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,6 | 2 | eingehalten |
