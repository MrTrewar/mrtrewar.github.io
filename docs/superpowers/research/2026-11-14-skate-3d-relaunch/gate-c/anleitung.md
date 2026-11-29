# Gate C: Spielgefühl – Anleitung zum Anspielen

## Dritte Vorlage (Stand 2026-11-22, freie Bewegung)

Die zweite Vorlage wurde am 2026-11-22 nicht freigegeben: „Der Spieler ist nicht frei beweglich, sondern das stoppt so merkwürdig. Also wenn ich A drücke, dann habe ich eigentlich gar keine Bewegung. Und D. Und bei D ist dieses Anpuschen ist auch relativ unbeweglich.“ Grund: Die Kamera fuhr mit dem Push mit, die Figur stand fest im Bild. Starten wie unten (Rechner `http://127.0.0.1:4173/skate-3d/`, Handy über die WLAN-Adresse); feste Strecke mit `?seed=3892833116`.

### Was neu ist

| | 2. Vorlage | jetzt |
| --- | --- | --- |
| A/D am Boden | Figur steht fest bei 30 %, nur der Hintergrund wird schneller/langsamer | Figur fährt sichtbar nach vorn (D) oder zurück (A): erstes Spiel-Pixel pro Bild nach 67 ms, 1 s D = 11 % der Bildbreite, nach 3 s 18 %; A bei Fire höchstens bis zur 10-%-Grenze |
| Wirkung von Push/Bremse | volle Wirkung nach 0,13 s | nach 0,09 s (D) / 0,10 s (A); Werte ×1,45 / ×0,5 unverändert |
| Loslassen | – | die Figur rollt aus und die Kamera holt sie weich zurück (halbe Strecke nach 0,9 s am Start, 0,3 s bei Fire) |
| Bildbereich | fest 30 → 15 % je nach Tempo | Ruhepunkt weiter 30 → 15 %, bewegen zwischen 10 % und 65 % mit weichen Rändern |
| In der Luft | nur die beim Absprung gehaltene Taste wirkte 0,25 s, sonst nur Trick-Varianten | **Luftsteuerung**: D streckt, A kürzt den Sprung um bis zu 15 %, solange du hältst; mit Flip/Grab bleiben es zugleich die Varianten |
| Push-Lücken, Bremssteine | Markierung, Pflicht-Eingabe | unverändert Pflicht: nur in der Luft D drücken reicht nicht für eine Push-Lücke, nur in der Luft A nicht für Bremssteine |
| Kurzhilfe, Hilfe | – | „A/D bewegen, auch in der Luft“ |

Bildfolgen (je 0,05 s, rote Linie = Startpunkt der Figur): `bilder/gate-c-3-desk-d-halten.png`, `bilder/gate-c-3-desk-a-halten.png`, `bilder/gate-c-3-land-d-halten.png`, `bilder/gate-c-3-land-a-halten.png`, Zahlen dazu in `bilder/gate-c-3-bewegung.json`. Neu erzeugen: `node skate-3d/tools/capture/move-frames.mjs --out <ordner>`.

### Warum zurückrollen statt stehen bleiben

Nach dem Loslassen ist das Bodentempo in 0,1 s wieder das Fahrtempo. So stimmen die Sprungweiten freier Sprünge, egal wo die Figur im Bild steht, die Vorschau nach vorn kommt zurück und die Kamera ändert ihr Tempo nur stetig (kein Ruck). Bliebe die Figur stehen, wäre sie nach jedem Push weiter vorn und sähe bei Fire das nächste Ziel zu spät.

### Selbst angespielt (Browser, Seed 3892833116, 1440×900 und 844×390)

- D gehalten: Die Figur wandert sofort nach rechts, A nach links (Bildfolgen oben); die Welt läuft ruhig weiter, kein Flackern. Rest-Ausgleich geprüft: Spielebene höchstens 0,92 Geräte-Pixel neben dem exakten Scroll, 0 Bilder über 1 Pixel daneben.
- Nur Leertaste an jeder Kante: Sturz nach 16,8 s bei 214 m (erste Push-Lücke), wie in der 2. Vorlage.
- Leertaste und D nur in der Luft: Sturz nach 15,5 s bei 217 m, ebenfalls an der ersten Push-Lücke.
- Markierungs-Bot mit Tricks: nach 60 s noch im Spiel, 791 m (2. Vorlage 797 m).

### Fragen für Gate C (3. Vorlage)

1. Fühlt sich die Figur jetzt **frei beweglich** an? Reagieren A und D schnell genug, ist der Weg im Bild groß genug?
2. **Loslassen:** Ist das weiche Zurückrollen richtig, oder soll die Figur dort **stehen bleiben**, wo du loslässt (kostet Vorschau bei Fire)?
3. **Luftsteuerung:** Ist ±15 % spürbar und nicht zu stark? Bleiben Push-Lücken und Bremssteine trotzdem eine Aufgabe für den Boden?
4. Bei Fire darf die Figur mit A nur wenig nach hinten (Ruhepunkt 15 %, Grenze 10 %). Reicht das, oder soll die Grenze bei Fire weiter nach links?
5. Offen aus der 2. Vorlage: Der Bot mit σ 80 ms (sehr guter Spieler) überlebt jetzt im Median 267 s (vorher 212 s, Ziel 60–150 s), weil die Luftsteuerung guten Spielern bei Flow und Fire mehr Spielraum gibt. **So lassen** oder **für gute Spieler schwerer** (auf Kosten mittlerer, σ 120 liegt mit 33 s knapp über 30 s)?

### Labor (200 Seeds, `labor-gate-c-3.md`)

| Kennzahl | Ziel | 2. Vorlage | jetzt |
| --- | --- | --- | --- |
| Nur-Springen-Bot, Median | < 20 s | 16,8 s | 16,8 s |
| Bot σ 80 / 120 / 160, Median | 60–150 / 30–80 / 10–40 s | **212** / 35 / 16 s | **267** / 33 / 16 s |
| Erste Etappe bei σ 120 | 40–70 % | 45 % | 42,5 % |
| Sprünge mit Pflicht-Eingabe | 40–60 % | 44,6 % | 44,6 % |
| Kleinstes Fenster mit richtiger Eingabe | ≥ 300 ms | 317 ms | 300 ms (ein freier Präzisionssprung bei Fire; Push-Lücken ≥ 317 ms) |
| Tempo ohne Tricks / mit Tricks | ≤ 95 % | 82 % | 81 % |
| Nahkante bei Fire (frei, Bremssteine) / Push-Pfeile | ≥ 0,8 s | 0,89 / 0,93 s | 0,89 / 0,93 s |
| Unverschuldete Trick-Abbrüche | 0 | 0 | 0 |
| Reaktion A/D (1 Spiel-Pixel pro Bild) | ≤ 200 ms | Figur stand fest | 67 ms |
| Vorschau-Verlust durch den Versatz bei Fire (p90 / höchstens) | dokumentiert | – | 0,00 s / 0,71 s (3,3 % der Sprünge) |
| Flugzeit / längster Grind (nur dokumentiert) | – | 61,8 % / 4,5 s | 61,3 % / 4,6 s |

Ziel der Push-Lücke bei Fire jetzt 0,13 s (Desk) / 0,22 s (844×390) im Bild (vorher 0,22 / 0,31 s), weil die Lücken um die Luftsteuerung länger sind; die Pfeile bleiben 0,93 s vorher sichtbar. Render-Budget: `perf-gate-c-3.txt` (höchstens 27 Draw-Calls, CPU p95 ≤ 1,1 ms bei ×4).

---

## Zweite Vorlage (Stand 2026-11-22, nach der Überarbeitung, nicht freigegeben)

Gate C wurde am 2026-11-22 nicht freigegeben: „Langweilig, zu langsam und man muss ja eigentlich nur Leertaste drücken. Man muss sich gar nicht mehr bewegen.“ Umgesetzt sind die vier beschlossenen Hebel. Starten wie unten unter „Starten“ (Rechner `http://127.0.0.1:4173/skate-3d/`, Handy über die WLAN-Adresse); feste Strecke mit `?seed=3892833116`.

### Was sich geändert hat

| | vorher (1. Vorlage) | jetzt |
| --- | --- | --- |
| Tempo | Start 9,5 m/s (34 km/h) nach 6 s Anlauf, +1,1 je Etappe, Grundtempo höchstens 16 | Start 13 m/s (47 km/h) nach 2 s, +1,5 je Etappe, Grundtempo höchstens 19 (68 km/h); mit Fire und Trick-Schub bis ≈ 22,6 m/s |
| Push / Bremse | ×1,15 / ×0,85, volle Wirkung nach 0,33 s | ×1,45 / ×0,5, volle Wirkung nach 0,13 s; die beim Absprung gehaltene Taste wirkt noch 0,25 s in der Luft |
| Brauche ich Push/Bremse? | nie (jede Lücke ging ohne) | 44,6 % der Sprünge: **Push-Lücken** gehen nur mit Push, **Bremssteine** nur mit Bremse |
| Tricks | nur Punkte | jede gelandete Trick-Landung gibt Tempo: PERFECT +8 %, sauber +5 %, SKETCHY +2 % (höchstens 8 %, klingt ab); Bremsen verbraucht den Schub, Bail löscht ihn |
| Flow | ×1,12 / ×1,25, sinkt erst über 34 | ×1,05 / ×1,10, sinkt immer um 5 pro Sekunde |
| Schwierigkeit | Einrollen 100 m, Ziele fest lang | Einrollen 170 m, dann Zyklen mit Push-Lücke; normale Ziele werden je Etappe kürzer; ab Etappe 3 dichtere Zyklen |
| Kamera | Figur 30 → 22 % | Figur 30 → 15 % (mehr Blick nach vorn bei Fire) |

### Woran man Push- und Brems-Hindernisse erkennt

- **Push-Lücke:** vier orange Pfeile „>“ und eine orange Kante am Ende der Fläche, von der man abspringt. Coach-Zeile unten: „PUSH-LÜCKE: D halten, spät abspringen“. Bild: `bilder/gate-c-2-desk-push-hinweis.png`, `bilder/gate-c-2-land-push-hinweis.png`.
- **Bremssteine:** kurze Steine und ein kurzes Ziel mit blauer Kante und blauen Endbalken. Coach-Zeile: „BREMSSTEINE: A halten, von Stein zu Stein“. Bild: `bilder/gate-c-2-desk-brake-hinweis.png`, `bilder/gate-c-2-land-brake-hinweis.png`.
- Gelbe Streifen (kurzes Ziel) bleiben: früher abspringen, keine Pflicht-Eingabe.

### Steuerung (neu bedeutet: Push und Bremse sind Pflicht an den Markierungen)

| | Tastatur | Touch |
| --- | --- | --- |
| Pushen vor einer Push-Lücke | D halten bis über die Kante | → halten |
| Bremsen vor Bremssteinen, bis hinter das blaue Ziel | A halten | ← halten |
| Sprung, Spin, Flip, Grab, Pause, Neustart | wie unten | wie unten |
| Variante (Heelflip, Melon …) | A oder D erst in der Luft zusammen mit dem Trick drücken: ändert das Tempo nicht mehr | ebenso |

### Selbst angespielt (Browser, Seed 3892833116, 1440×900 und 844×390)

- Nur Leertaste an jeder Kante: Sturz nach 16,8 s bei 214 m (an der ersten Push-Lücke nach dem Einrollen).
- Einfache Eingaben (D halten, wo Pfeile sind; A halten vor Steinen bis hinter das blaue Ziel; Sprung an der Kante, keine Tricks): nach 60 s noch im Spiel, 680 m.
- Markierungs-Bot mit Tricks: nach 60 s noch im Spiel, 797 m (schneller durch den Trick-Schub).

### Fragen für Gate C (2. Vorlage)

1. Ist es jetzt **schnell genug** – und nicht zu schnell?
2. Musst du dich **bewegen**: Fühlen sich Push-Lücken und Bremssteine nötig und fair an?
3. Erkennst du Push-Pfeile und Bremssteine **rechtzeitig**, auch am Handy und bei Fire? (Bei Fire ist das Ziel einer Push-Lücke erst spät im Bild, die Pfeile aber ≥ 0,93 s vorher, siehe unten.)
4. Merkst du, dass **Tricks Tempo geben**, und lohnt es sich?
5. Entscheidung: Der Bot mit σ 80 ms (sehr guter Spieler) überlebt im Median 212 s statt 60–150 s. Schwerer machen ginge nur so, dass auch mittlere Spieler (σ 120 ms) unter 30 s und unter 40 % erste Etappe fallen. **So lassen** oder **für gute Spieler schwerer** (auf Kosten mittlerer)?

### Labor (200 Seeds, `labor-gate-c-2.md`)

| Kennzahl | Ziel | Gemessen |
| --- | --- | --- |
| Nur-Springen-Bot, Median | < 20 s | 16,8 s |
| Guter Bot σ 80 / 120 / 160, Median | 60–150 / 30–80 / 10–40 s | **212** / 35 / 16 s |
| Erste Etappe bei σ 120 | 40–70 % | 45 % |
| Sprünge mit Pflicht-Eingabe | 40–60 % | 44,6 % |
| Kleinstes Fenster mit richtiger Eingabe | ≥ 300 ms | 317 ms |
| Tempo ohne Tricks / mit Tricks | messbar langsamer | 82 % |
| Nahkante bei Fire (frei, Bremssteine) / Push-Pfeile | ≥ 0,8 s | 0,89 s / 0,93 s (Ziel der Push-Lücke 0,22 s, nicht erreichbar im festen Zoom) |
| Unverschuldete Trick-Abbrüche | 0 | 0 |
| Flugzeit / längster Grind (nur dokumentiert) | – | 61,8 % / 4,5 s |

Weitere Belege: `kamera-varianten-gate-c-2.txt` (Vorschau je Kamera und Hindernisart), `perf-gate-c-2.txt` (Render-Budget eingehalten: höchstens 27 Draw-Calls, CPU p95 ≤ 1,3 ms bei ×4).

---

## Erste Vorlage (Phase 3, nicht freigegeben)

Stand 2026-11-22, Branch `feat/skate-3d-relaunch` (Phase 3 fertig, nicht gepusht). Zehn Minuten am Rechner und zehn Minuten am Handy reichen.

## Starten

Am Rechner (vom Repo-Ordner aus):

```sh
node skate-3d/tools/serve.mjs
```

Dann im Browser: <http://127.0.0.1:4173/skate-3d/>

Am Handy im selben WLAN:

```sh
HOST=0.0.0.0 node skate-3d/tools/serve.mjs
ipconfig getifaddr en0          # zeigt die WLAN-Adresse des Macs, z. B. 192.168.178.23
```

Dann auf dem Handy: `http://<WLAN-Adresse>:4173/skate-3d/` (Handy quer halten; hochkant geht auch, ist aber noch nicht angepasst).

Immer dieselbe Strecke: `?seed=3892833116` an die Adresse hängen. Neuer Lauf mit neuer Strecke: ohne `?seed`.

## Steuerung

|                                     | Tastatur                                       | Touch                         |
| ----------------------------------- | ---------------------------------------------- | ----------------------------- |
| Pushen (schneller, weiter springen) | D halten                                       | → halten                      |
| Bremsen (kürzer springen)           | A halten                                       | ← halten                      |
| Sprung                              | Leertaste                                      | SPRUNG                        |
| Spin                                | Leertaste beim Absprung gedrückt halten        | SPRUNG gedrückt halten        |
| Flip                                | in der Luft W halten, vor dem Landen loslassen | FLIP halten                   |
| Grab                                | in der Luft S halten, vor dem Landen loslassen | GRAB halten                   |
| Grind                               | auf einer Rail landen                          | auf einer Rail landen         |
| Variante (Heelflip, Backside …) | D oder A (→/←) zusammen mit dem Trick | → oder ← zusammen mit dem Trick |
| Pause                               | P oder Esc                                     | PAUSE                         |
| Nächster Lauf nach Sturz            | Leertaste oder Enter (ab 0,4 s)                | irgendwo auf die Karte tippen |

Faustregel: **Halten baut den Trick auf, Loslassen fängt ihn.** Wer beim Aufsetzen noch hält, bailt (bremst, stirbt aber nicht). Loslassen in den letzten 0,2 s vor dem Aufsetzen gibt PERFECT.

## Worauf achten

- **Kamera:** Siehst du die nächste Kante früh genug, auch bei Fire (dritte Flow-Stufe, Linien im Bild)? Die Sichtbreite ist fest je Gerät (Rechner 1440×900: 45 Einheiten bei normalem Bildschirm, 36 auf dem Retina-Mac; Handy quer 35–40). Die Figur steht bei Anlauf-Tempo auf 30 % der Breite und wandert mit dem Tempo bis 22 %. Ruckelt die Kamera bei der Landung (sie rastet senkrecht ein)?
- **Sturz und Neustart:** Fühlt sich der Sturz (0,9 s, drei Explosionen) kurz genug an? Kommst du mit Leertaste/Tippen sofort weiter? Im Namensfeld der Rangliste darf keine Taste einen Lauf starten.
- **Saft:** Treffer-Stopp bei PERFECT (2–4 Bilder Standbild mit kurzem Stoß), Landestaub, Geschwindigkeitslinien ab Fire, Punkte, die neben der Figur aufsteigen, Brettspur in der Deckfarbe ab Flow, blinkendes Rail-Ende (letzte 0,6 s eines Grinds). Zu viel, zu wenig, störend?
- **Combo-Anzeige:** Während eines Tricks steht dort jetzt, was eine saubere Landung brächte (statt „+0").
- **Bekannt und nicht Teil von Gate C:** Bei 844×390 fliegt die Figur im Sprung unter das Score-Panel, Ansagen oben rechts doppeln sich, die Oberfläche ist behelfsmäßig (alles Phase 4). Beim Spin zeigt die Figur bei 225° kurz den Hinterkopf im Profil (`bilder/spin-360-stufen.png`).

## Fragen für Gate C

Aus dem Plan:

1. Fühlt sich **Pushen und Bremsen** besser an als der freie Versatz von früher?
2. Ist **Halten und Loslassen** (Flip, Grab, Spin) verständlich, auch ohne den Hilfe-Dialog?
3. Ist das **Tempo** richtig (Anlauf, Steigerung je Etappe, Fire)?

Zusätzlich aus dieser Sitzung (Abweichung von der Spezifikation, siehe Plan):

4. Passt die **Sichtbreite**? Die Spezifikation nennt 34–46 Einheiten; gewählt ist je Gerät die schmalste ganzzahlige Stufe in diesem Bereich (Figur so groß wie möglich). Auf dem Retina-Mac sind das 36 Einheiten (Figur 142 CSS-px, Vorschau bei Fire 0,87 s), auf einem normalen Bildschirm 45 (Figur 114 px, Vorschau 1,24 s). Hochkant und 844×390 bei Verhältnis 1 bleiben bis Phase 4 bei der alten Regel (24–26 Einheiten).

Nach der Antwort: Werte im Labor nachstellen (`node skate-3d/tools/lab/report.mjs`). Bei Ablehnung von Pushen und Bremsen baut Phase 3 den freien Versatz mit halber Wirkung als Alternative ein und legt erneut vor.

## Belege in diesem Ordner

- `bilder/` – Aufnahmen bei 1440×900 (Verhältnis 1), 844×390 und 390×844 (Verhältnis 3), Seed 3892833116: Start mit Kurzhilfe, Live-Punkte, Landestaub, Fire-Linien und Brettspur, Rail-Ende, PERFECT-Treffer-Stopp, PERFECT-Punkte, Sturz, Ergebniskarte; `spin-360-stufen.png` (Frontside-Spin in 45°-Stufen). Neu erzeugen: `node skate-3d/tools/capture/gate-c.mjs --out <ordner> --scale desk=1,land=3,phone=3`.
- `labor-phase-3.md` – voller Laborbericht (200 Seeds) gegen Abschnitt 11.
- `kamera-varianten.txt` – Vorschau bei Fire je Sichtbreite und Vorhalt (`node skate-3d/tools/lab/camera-variants.mjs`).
- `perf-phase3.txt` – Render-Budget auf drei Größen, Drosselung ×1 und ×4.
- Keine Videos: `ffmpeg` ist auf dem Rechner nicht installiert.
