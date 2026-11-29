# Performance (2026-11-28, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7.

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×1
3837 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 18 | 22 | 30 |
| Dreiecke pro Bild | 4.556 | 5.418 | 9.805 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,3 | 13,8 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 114 Quellen gestartet, davon 24 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.805 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,3 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,7 | 2 | eingehalten |

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×4
3837 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 18 | 22 | 30 |
| Dreiecke pro Bild | 4.556 | 5.418 | 9.805 |
| CPU-Zeit pro Bild (ms) | 0,3 | 0,9 | 46,5 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 161 Quellen gestartet, davon 36 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.805 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,5 | 2 | eingehalten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×1
2726 Bilder vom Sturz über den Übergang bis zur Karte, 42,4 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 17 | 21 | 30 |
| Dreiecke pro Bild | 4.341 | 5.308 | 9.955 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,2 | 56,8 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 85 Quellen gestartet, davon 18 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.955 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,7 | 2 | eingehalten |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×4
2726 Bilder vom Sturz über den Übergang bis zur Karte, 42,4 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 17 | 21 | 30 |
| Dreiecke pro Bild | 4.341 | 5.308 | 9.955 |
| CPU-Zeit pro Bild (ms) | 0,2 | 0,9 | 43,4 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 114 Quellen gestartet, davon 24 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 9.955 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 2,5 | 2 | überschritten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×1
2733 Bilder vom Sturz über den Übergang bis zur Karte, 42,5 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 17 | 20 | 29 |
| Dreiecke pro Bild | 4.049 | 4.970 | 8.849 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,1 | 34,6 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 89 Quellen gestartet, davon 18 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.849 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,1 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 1,5 | 2 | eingehalten |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×4
2733 Bilder vom Sturz über den Übergang bis zur Karte, 42,5 s Shooter mit Ausweich-Bot (vorher getroffen).

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 17 | 20 | 29 |
| Dreiecke pro Bild | 4.049 | 4.970 | 8.849 |
| CPU-Zeit pro Bild (ms) | 0,3 | 0,9 | 50,7 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 123 Quellen gestartet, davon 28 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 8.849 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 0,9 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter ab 10 s) | 2,0 | 2 | überschritten |
