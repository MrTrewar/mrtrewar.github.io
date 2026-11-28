# Performance (2026-11-28, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in neon (Kurs-Bot, 30 s in der Welt).

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×1
3288 Bilder vom Sturz über den Übergang bis zur Karte, 51,8 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 18 | 25 | 30 |
| Dreiecke pro Bild | 4.131 | 4.893 | 14.334 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,3 | 13,4 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 114 Quellen gestartet, davon 20 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.334 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,3 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 2,2 | 2 | überschritten |

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×4
3288 Bilder vom Sturz über den Übergang bis zur Karte, 51,8 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 18 | 25 | 30 |
| Dreiecke pro Bild | 4.131 | 4.893 | 14.334 |
| CPU-Zeit pro Bild (ms) | 0,3 | 1,0 | 46,3 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 148 Quellen gestartet, davon 29 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.334 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 2,4 | 2 | überschritten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×1
616 Bilder vom Sturz über den Übergang bis zur Karte, 7,2 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 27 | 30 |
| Dreiecke pro Bild | 3.846 | 11.906 | 14.480 |
| CPU-Zeit pro Bild (ms) | 0,1 | 0,3 | 14,3 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 34 Quellen gestartet, davon 7 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.480 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,3 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | – | 2 | überschritten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×4
616 Bilder vom Sturz über den Übergang bis zur Karte, 7,2 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 13 | 27 | 30 |
| Dreiecke pro Bild | 3.846 | 11.906 | 14.480 |
| CPU-Zeit pro Bild (ms) | 0,4 | 1,1 | 45,5 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 42 Quellen gestartet, davon 9 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.480 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,1 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | – | 2 | überschritten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×1
3952 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 25 | 29 |
| Dreiecke pro Bild | 3.904 | 4.528 | 13.372 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,2 | 46,0 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 142 Quellen gestartet, davon 27 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.372 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,5 | 2 | eingehalten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×4
3952 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 19 | 25 | 29 |
| Dreiecke pro Bild | 3.904 | 4.528 | 13.372 |
| CPU-Zeit pro Bild (ms) | 0,4 | 1,0 | 45,9 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 193 Quellen gestartet, davon 38 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.372 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,6 | 2 | eingehalten |
