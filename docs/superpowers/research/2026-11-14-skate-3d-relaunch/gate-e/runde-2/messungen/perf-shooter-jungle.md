# Performance (2026-11-23, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in jungle (Kurs-Bot, 30 s in der Welt).

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×1
2591 Bilder vom Sturz über den Übergang bis zur Karte, 40,1 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 17 | 30 |
| Dreiecke pro Bild | 4.060 | 4.810 | 9.805 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,5 | 58,3 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.805 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,5 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,0 | 2 | eingehalten |

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×4
2591 Bilder vom Sturz über den Übergang bis zur Karte, 40,1 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 17 | 30 |
| Dreiecke pro Bild | 4.060 | 4.810 | 9.805 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,9 | 16,4 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.805 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,5 | 2 | eingehalten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×1
2780 Bilder vom Sturz über den Übergang bis zur Karte, 43,3 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 16 | 30 |
| Dreiecke pro Bild | 4.032 | 4.874 | 9.955 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,3 | 47,6 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.955 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,3 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,0 | 2 | eingehalten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×4
2780 Bilder vom Sturz über den Übergang bis zur Karte, 43,3 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 16 | 30 |
| Dreiecke pro Bild | 4.032 | 4.874 | 9.955 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,9 | 20,5 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.955 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,6 | 2 | eingehalten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×1
1277 Bilder vom Sturz über den Übergang bis zur Karte, 18,3 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 23 | 29 |
| Dreiecke pro Bild | 3.654 | 7.351 | 8.849 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,2 | 50,5 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.849 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,2 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,7 | 2 | eingehalten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×4
1277 Bilder vom Sturz über den Übergang bis zur Karte, 18,3 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 23 | 29 |
| Dreiecke pro Bild | 3.654 | 7.351 | 8.849 |
| CPU-Zeit pro Bild (ms) | 0,2 | 1,0 | 17,9 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.849 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,7 | 2 | eingehalten |
