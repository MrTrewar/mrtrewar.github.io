# Performance (2026-11-22, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7.

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×1
4220 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 16 | 30 |
| Dreiecke pro Bild | 4.134 | 4.832 | 9.849 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,7 | 60,9 |

Shader-Programme: 34 im Menü, 34 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.849 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,7 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,6 | 2 | eingehalten |

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×4
4220 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 16 | 30 |
| Dreiecke pro Bild | 4.134 | 4.832 | 9.849 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,9 | 35,3 |

Shader-Programme: 34 im Menü, 34 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.849 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,3 | 2 | eingehalten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×1
4216 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 16 | 30 |
| Dreiecke pro Bild | 4.088 | 4.871 | 9.999 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,2 | 70,2 |

Shader-Programme: 34 im Menü, 34 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.999 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,6 | 2 | eingehalten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×4
4216 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 16 | 30 |
| Dreiecke pro Bild | 4.088 | 4.871 | 9.999 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,9 | 30,7 |

Shader-Programme: 34 im Menü, 34 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.999 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,3 | 2 | eingehalten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×1
3899 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 15 | 29 |
| Dreiecke pro Bild | 3.642 | 4.366 | 8.893 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,5 | 61,3 |

Shader-Programme: 34 im Menü, 34 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.893 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,5 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,6 | 2 | eingehalten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×4
3899 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 15 | 29 |
| Dreiecke pro Bild | 3.642 | 4.366 | 8.893 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,9 | 16,5 |

Shader-Programme: 34 im Menü, 34 an der Karte.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.893 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 0,3 | 2 | eingehalten |
