# Performance (2026-11-28, ./app/main.mjs)

Grafik: ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version). Chrome ohne Fenster, Seed 7, Start in neon (Kurs-Bot, 30 s in der Welt).

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×1
4642 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot, Schild vom Werkzeug nachgefüllt.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 17 | 23 | 30 |
| Dreiecke pro Bild | 4.357 | 5.395 | 14.334 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,2 | 14,0 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 174 Quellen gestartet, davon 30 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.334 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter 10–60 s hochgerechnet) | 1,9 | 2 | nicht belastbar (zu kurzes Fenster), siehe tools/perf/angel-heap.mjs |

### Engel-Abschnitt desk (1440×900), CPU-Drosselung ×4
4642 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot, Schild vom Werkzeug nachgefüllt.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 17 | 23 | 30 |
| Dreiecke pro Bild | 4.357 | 5.395 | 14.334 |
| CPU-Zeit pro Bild (ms) | 0,5 | 1,8 | 44,2 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 300 Quellen gestartet, davon 68 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.334 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,8 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter 10–60 s hochgerechnet) | 1,8 | 2 | nicht belastbar (zu kurzes Fenster), siehe tools/perf/angel-heap.mjs |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×1
4117 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot, Schild vom Werkzeug nachgefüllt.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 18 | 24 | 30 |
| Dreiecke pro Bild | 4.312 | 5.166 | 14.480 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,2 | 28,8 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 167 Quellen gestartet, davon 29 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.480 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,2 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter 10–60 s hochgerechnet) | 1,5 | 2 | nicht belastbar (zu kurzes Fenster), siehe tools/perf/angel-heap.mjs |

### Engel-Abschnitt land (844×390), CPU-Drosselung ×4
4117 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot, Schild vom Werkzeug nachgefüllt.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 18 | 24 | 30 |
| Dreiecke pro Bild | 4.312 | 5.166 | 14.480 |
| CPU-Zeit pro Bild (ms) | 0,5 | 1,4 | 48,6 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 242 Quellen gestartet, davon 51 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 30 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 14.480 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,4 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter 10–60 s hochgerechnet) | 1,4 | 2 | nicht belastbar (zu kurzes Fenster), siehe tools/perf/angel-heap.mjs |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×1
4169 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot, Schild vom Werkzeug nachgefüllt.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 20 | 25 | 29 |
| Dreiecke pro Bild | 4.064 | 4.842 | 13.372 |
| CPU-Zeit pro Bild (ms) | 0,1 | 1,1 | 44,2 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 159 Quellen gestartet, davon 29 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.372 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,1 | 20 | nicht bewertet |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter 10–60 s hochgerechnet) | 1,4 | 2 | nicht belastbar (zu kurzes Fenster), siehe tools/perf/angel-heap.mjs |

### Engel-Abschnitt phone (390×844), CPU-Drosselung ×4
4169 Bilder vom Sturz über den Übergang bis zur Karte, 60,0 s Shooter mit Ausweich-Bot, Schild vom Werkzeug nachgefüllt.

| Größe | Median | p95 | Maximum |
| --- | --- | --- | --- |
| Draw-Calls pro Bild | 20 | 25 | 29 |
| Dreiecke pro Bild | 4.064 | 4.842 | 13.372 |
| CPU-Zeit pro Bild (ms) | 0,4 | 1,0 | 53,7 |

Shader-Programme: 28 im Menü, 28 an der Karte.
Ton: Kontext running, 212 Quellen gestartet, davon 43 Noten der Musik.

| Budget | Wert | Grenze | Ergebnis |
| --- | --- | --- | --- |
| Draw-Calls pro Bild (Maximum) | 29 | 90 | eingehalten |
| Dreiecke pro Bild (Maximum) | 13.372 | 60.000 | eingehalten |
| Shader-Programme im Spiel gelinkt | 0 | 0 | eingehalten |
| CPU-Zeit pro Bild p95 (ms, Drosselung ×4) | 1,0 | 20 | eingehalten |
| JS-Speicherzuwachs (MB pro Spielminute, Shooter 10–60 s hochgerechnet) | 1,1 | 2 | nicht belastbar (zu kurzes Fenster), siehe tools/perf/angel-heap.mjs |
