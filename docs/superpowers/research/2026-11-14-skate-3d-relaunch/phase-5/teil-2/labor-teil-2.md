# Labor Phase 5 Teil 2 (2026-11-22)

Gemessen mit `node skate-3d/tools/lab/report.mjs` (200 Seeds, Regelversion ride-v5) nach Schritt 0
(Trick-Balance: Schub-Abbau 3 → 1,2 %/s, Flow PERFECT/CLEAN +18/+10 → +28/+16). Die Welten aus
Teil 2 ändern die Simulation nicht (`sim-golden` nur in Schritt 0 neu aufgenommen; der Welt-Versatz
`?world=` gilt nur für Mess- und Aufnahmeläufe). Prüfer: 12.789 Sprünge, Pflicht-Eingaben 45,1 %,
kleinstes Fenster 317 ms, alle Garantien erfüllt.

## Ziel vs. Teil 1 vs. jetzt

| Kennzahl | Ziel | Teil 1 | jetzt | Status |
| --- | --- | --- | --- | --- |
| Überleben σ 80 ms (Median) | 60–150 s | 181,2 s | 300,0 s (Obergrenze) | verfehlt (siehe unten) |
| Überleben σ 120 ms (Median) | 30–80 s | 34,7 s | 50,6 s | erreicht |
| Überleben σ 160 ms (Median) | 10–40 s | 20,6 s | 23,6 s | erreicht |
| Erste Etappe geschafft, σ 120 ms | 40–70 % | 49,5 % | 64,0 % | erreicht |
| Nur springen (Median) | ≤ 20 s | 18,2 s | 18,2 s | erreicht |
| Pflicht-Eingaben | 40–60 % | 42,2 % | 42,2 % | erreicht |
| Kleinstes Sprungfenster | ≥ 300 ms | 317 ms | 317 ms | erreicht |
| Tempo ohne Tricks / Trick-Bot (σ 80) | ≤ 85 % (Teil 1: ≤ 95 %) | 94,0 % | 81,4 % | erreicht |
| SPECIAL je Etappe, Trick-Bots σ 120 (Median) | ≥ 1 | 0 | 1,6 | erreicht |
| Nahkante bei Fire (p10) | ≥ 0,8 s | 0,85 s | 0,85 s | erreicht |
| Push-Pfeile bei Fire (kleinster Wert) | ≥ 0,8 s | 0,93 s | 0,93 s | erreicht |
| Unverschuldete Trick-Abbrüche | 0 | 0 | 0 | erreicht |
| Reaktion A/D | ≤ 200 ms | 67 ms | 67 ms | erreicht |
| Anteil Flugzeit | 40–50 % | 45,3 % | 46,8 % | erreicht |
| Längster Grind (Median je Lauf) | 2–4 s | 2,25 s | 2,10 s | erreicht |

SPECIAL je Trick-Bot (σ 120): hold 1,70, release 1,70, push 0,85 je Etappe (der Push-Bot landet nur
CLEAN); zusammen Median 1,6.

**σ 80 verfehlt.** Mit Cruise-Tempo starben 111 von 147 Läufen an Push-Lücken; jetzt bringt der
Trick-Schub den Bot meist auf Fire, Push-Lücken sind auf Cruise-Tempo bemessen, er kommt durch
(136 von 200 Läufen bis zur Obergrenze). Jede Einstellung mit Tempo ohne Tricks ≤ 88 % ergab im
Versuch σ 80 ≈ 300 s; engere Etappen (Anteil enger Lücken, Verschärfung je Etappe) änderten nichts.
Das ist die Folge von „Tricks bringen Tempo“; σ 80 lag schon an Gate C bei 267 s und ist vom
Nutzer nach Phase 9 verschoben.

## Vollständiger Bericht

# Labor-Bericht (Regelversion ride-v5)

Messungen: windows 1.1 s, survival 7.9 s, tricks 9.5 s, movement 2.1 s.

## Zielwerte aus Abschnitt 11

| Kennzahl | Ziel v5 | Stand Phase 3 (Gate C) | Gemessen | Status |
| --- | --- | --- | --- | --- |
| Überleben, Bot mit σ 80 ms (Median) | 60,00 s bis 150,00 s | 300 s | 300,00 s | verfehlt |
| Überleben, Bot mit σ 120 ms (Median) | 30,00 s bis 80,00 s | 130 s | 50,61 s | erreicht |
| Überleben, Bot mit σ 160 ms (Median) | 10,00 s bis 40,00 s | 38 s | 23,62 s | erreicht |
| Erste Etappe geschafft, Bot mit σ 120 ms | 40,0 % bis 70,0 % | 83 % | 64,0 % | erreicht |
| Überleben, Bot der nur springt (Median) | höchstens 20,00 s | 300 s (kam überall durch) | 18,16 s | erreicht |
| Anteil der Sprünge, die Push oder Bremse brauchen | 40,0 % bis 60,0 % | 0 % | 42,2 % | erreicht |
| Kleinstes Sprungfenster mit der richtigen Eingabe, jede Flow-Stufe | mindestens 300 ms | 317 ms (ohne Eingabe) | 317 ms | erreicht |
| Tempo ohne Tricks im Verhältnis zum Trick-Bot (σ 80 ms) | höchstens 85,0 % | 100 % (Tricks gaben kein Tempo) | 81,4 % | erreicht |
| SPECIAL je Etappe, Trick-Bots mit σ 120 ms (Median) | mindestens 1,0 je Etappe | – (Teil 1: 0) | 1,6 je Etappe | erreicht |
| Nahkante im Bild vor dem Absprung bei Fire, freie Sprünge und Bremssteine (p10) | mindestens 0,80 s | 0,87 s | 0,85 s | erreicht |
| Push-Pfeile im Bild vor der Absprungkante bei Fire (kleinster Wert) | mindestens 0,80 s | entfällt | 0,93 s | erreicht |
| Vom Spieler unverschuldete Trick-Abbrüche | höchstens 0,0 % | 0 % | 0,0 % | erreicht |
| Reaktion: Tastendruck bis die Figur 1 Spiel-Pixel pro Bild wandert (A/D am Boden, langsamster Fall) | höchstens 200 ms | entfällt (Figur stand fest im Bild) | 67 ms | erreicht |
| Weg im Bild nach 1 s D bei 13 m/s, Anteil der Bildbreite (nur dokumentiert) | – | 0 % | 11,0 % | dokumentiert |
| Vorschau-Verlust durch den Versatz bei Fire im Lauf, Bot σ 80 ms (p90, nur dokumentiert) | – | entfällt | 0,05 s | dokumentiert |
| Anteil Flugzeit (nur dokumentiert) | 40,0 % bis 50,0 % | 54,8 % | 46,8 % | erreicht (hängt von Phase 5 ab) |
| Längster Grind, Median je Lauf (nur dokumentiert) | 2,00 s bis 4,00 s | 2,28 s | 2,10 s | erreicht (hängt von Phase 5 ab) |
