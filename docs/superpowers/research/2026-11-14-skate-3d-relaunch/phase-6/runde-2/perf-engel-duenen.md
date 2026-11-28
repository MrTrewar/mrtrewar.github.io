# Performance (2026-11-28, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in dunes (Kurs-Bot, 30 s in der Welt).

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×1
4540 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 17 | 21 | 26 |
| Dreiecke pro Bild | 4.649 | 5.420 | 8.497 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,3 | 56,2 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 186 Quellen gestartet, davon 28 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 26 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.497 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,3 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 2,3 | 2 | überschritten |

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×4
4540 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 17 | 21 | 26 |
| Dreiecke pro Bild | 4.649 | 5.420 | 8.497 |
| CPU-Zeit pro Bild (ms) | 0,3 | 0,9 | 47,3 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 243 Quellen gestartet, davon 44 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 26 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.497 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 2,0 | 2 | eingehalten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×1
2310 Bilder vom Sturz über den Übergang bis zur Karte, 35,5 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 16 | 21 | 26 |
| Dreiecke pro Bild | 4.475 | 5.340 | 8.645 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,2 | 55,4 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 86 Quellen gestartet, davon 17 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 26 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.645 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 2,1 | 2 | überschritten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×4
2310 Bilder vom Sturz über den Übergang bis zur Karte, 35,5 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 16 | 21 | 26 |
| Dreiecke pro Bild | 4.475 | 5.340 | 8.645 |
| CPU-Zeit pro Bild (ms) | 0,4 | 1,0 | 46,4 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 108 Quellen gestartet, davon 24 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 26 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.645 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 3,7 | 2 | überschritten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×1
1887 Bilder vom Sturz über den Übergang bis zur Karte, 28,4 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 17 | 21 | 25 |
| Dreiecke pro Bild | 4.131 | 5.742 | 7.539 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,0 | 42,9 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 83 Quellen gestartet, davon 15 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 25 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 7.539 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 4,1 | 2 | überschritten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×4
1887 Bilder vom Sturz über den Übergang bis zur Karte, 28,4 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 17 | 21 | 25 |
| Dreiecke pro Bild | 4.131 | 5.742 | 7.539 |
| CPU-Zeit pro Bild (ms) | 0,4 | 1,0 | 46,8 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 110 Quellen gestartet, davon 23 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 25 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 7.539 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 3,7 | 2 | überschritten |
