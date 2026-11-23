# Performance (2026-11-23, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in dunes (Kurs-Bot, 30 s in der Welt).

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×1
3198 Bilder vom Sturz über den Übergang bis zur Karte, 50,3 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 14 | 18 | 26 |
| Dreiecke pro Bild | 4.205 | 5.176 | 7.963 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,4 | 59,2 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 26 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 7.963 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,4 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,2 | 2 | eingehalten |

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×4
3198 Bilder vom Sturz über den Übergang bis zur Karte, 50,3 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 14 | 18 | 26 |
| Dreiecke pro Bild | 4.205 | 5.176 | 7.963 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,9 | 15,0 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 26 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 7.963 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,8 | 2 | eingehalten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×1
3330 Bilder vom Sturz über den Übergang bis zur Karte, 52,5 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 15 | 19 | 26 |
| Dreiecke pro Bild | 4.261 | 5.259 | 8.111 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,7 | 57,7 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 26 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.111 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,7 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,0 | 2 | eingehalten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×4
3330 Bilder vom Sturz über den Übergang bis zur Karte, 52,5 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 15 | 19 | 26 |
| Dreiecke pro Bild | 4.261 | 5.259 | 8.111 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,9 | 18,9 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 26 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.111 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,7 | 2 | eingehalten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×1
1915 Bilder vom Sturz über den Übergang bis zur Karte, 28,9 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 20 | 25 |
| Dreiecke pro Bild | 3.861 | 5.214 | 7.005 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,0 | 46,9 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 25 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 7.005 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,8 | 2 | eingehalten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×4
1915 Bilder vom Sturz über den Übergang bis zur Karte, 28,9 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 20 | 25 |
| Dreiecke pro Bild | 3.861 | 5.214 | 7.005 |
| CPU-Zeit pro Bild (ms) | 0,3 | 1,0 | 20,7 |

Shader-Programme: 28 im Menü, 28 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 25 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 7.005 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,1 | 2 | eingehalten |
