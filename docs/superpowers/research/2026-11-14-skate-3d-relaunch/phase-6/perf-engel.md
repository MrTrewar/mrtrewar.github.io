# Performance (2026-11-28, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7.

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×1
2591 Bilder vom Sturz über den Übergang bis zur Karte, 40,1 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 17 | 30 |
| Dreiecke pro Bild | 4.060 | 4.810 | 9.805 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,2 | 15,8 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 75 Quellen gestartet, davon 18 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.805 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,5 | 2 | eingehalten |

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×4
2591 Bilder vom Sturz über den Übergang bis zur Karte, 40,1 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 17 | 30 |
| Dreiecke pro Bild | 4.060 | 4.810 | 9.805 |
| CPU-Zeit pro Bild (ms) | 0,4 | 1,2 | 56,3 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 119 Quellen gestartet, davon 29 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.805 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 2,6 | 2 | überschritten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×1
2780 Bilder vom Sturz über den Übergang bis zur Karte, 43,3 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 16 | 30 |
| Dreiecke pro Bild | 4.032 | 4.874 | 9.955 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,4 | 50,1 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 92 Quellen gestartet, davon 21 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.955 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,4 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 2,1 | 2 | überschritten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×4
2780 Bilder vom Sturz über den Übergang bis zur Karte, 43,3 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 16 | 30 |
| Dreiecke pro Bild | 4.032 | 4.874 | 9.955 |
| CPU-Zeit pro Bild (ms) | 0,3 | 1,0 | 58,8 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 121 Quellen gestartet, davon 29 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.955 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 2,8 | 2 | überschritten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×1
1277 Bilder vom Sturz über den Übergang bis zur Karte, 18,3 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 23 | 29 |
| Dreiecke pro Bild | 3.654 | 7.351 | 8.849 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,3 | 37,6 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 48 Quellen gestartet, davon 11 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.849 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,3 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 3,7 | 2 | überschritten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×4
1277 Bilder vom Sturz über den Übergang bis zur Karte, 18,3 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 23 | 29 |
| Dreiecke pro Bild | 3.654 | 7.351 | 8.849 |
| CPU-Zeit pro Bild (ms) | 0,4 | 1,2 | 46,3 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 73 Quellen gestartet, davon 18 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.849 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 2,8 | 2 | überschritten |
