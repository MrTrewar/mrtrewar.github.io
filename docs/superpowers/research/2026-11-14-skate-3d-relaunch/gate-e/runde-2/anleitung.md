# Engel-Modus Runde 2 – Anleitung zum Ansehen (2026-11-23)

Dein Feedback vom 2026-11-23 war: mehr Gegner, Engel ohne Flügel, der Hals sieht merkwürdig aus, dazu Power-ups für die Schussrate, und das Spiel soll nicht leicht sein. Diese Runde setzt das um.

## Was neu ist

1. **Engel ohne Flügel.** Die weißen Federfächer sind weg. Der Engel fliegt nur mit den Armen: Sie schlagen weit aus (von −52° bis +72°), die Unterarme ziehen nach, und der Körper hebt sich bei jedem Schlag ein Stück. Der kleine Pixel-Heiligenschein bleibt.
   - Bilder: `uebergang/uebergang-nah-ohne-fluegel.png` (Nahansicht), `uebergang/uebergang-desk.png`, `-land.png`, `-phone.png` (ganze Bildfolge), `hals/flap-strip.png`.
2. **Hals.** Die Streckung des Rumpfs aus Gate B Runde 4 reichte bis zum Kopf und machte das Stück zwischen Kragen und Kinn zu lang und zu dünn. Jetzt endet sie am Kragen, der Kragen ist breiter und der Bart sitzt auf dem Kragen wie im Sprite. Gesicht, Bart, Kopfhörer und Größe (57 px) sind unverändert.
   - Bilder: `hals/hals-vorher.png` und `hals/hals-nachher.png` (Nahansicht und Spielgröße), `hals/likeness-nachher.png`.
3. **17 Gegnerarten.** Zwei Arten gibt es in jeder Welt, dazu fünf eigene pro Welt. Welche du triffst, hängt von der Welt ab, in der du stürzt. Es sind alles eigene Figuren, keine bekannten Film- oder Spielfiguren und keine Marken.
   - Bilder: `galerie/galerie-<welt>-desk.png` (Spielgröße), `galerie/gross-<welt>.png` (vergrößert).
4. **Angriffe werden angekündigt.** Große oder plötzliche Angriffe zeigen vorher, wo es gefährlich wird:
   - ein blinkendes rotes Band mit Pfeil (U-Bahn, Roller, Rakete),
   - eine gestrichelte Linie (Tukan, Roboter-Jet, Laser-Pyramide beim Laden),
   - ein Licht über dem Gegner (Drohne, Sphinx).

   Während der Warnung trifft der Gegner nicht. Gegnergeschosse sind rund oder sehen aus wie Essen, eine Banane oder ein Stein, damit man sie nicht mit deinen goldenen Federn verwechselt.
   - Bilder: `galerie/warnungen-<welt>-desk.png`.

5. **Power-ups** (siehe unten). Feuerrate und Streuung siehst du oben links im Anzeigeblock, zum Beispiel „FEUER 2/3 · STREU 1/3 · SCHILD“. Beim Einsammeln erscheint kurz eine Ansage.
6. **Wellen.** Die Wellen werden mit der Zeit dichter, ab 45 s kommen oft zwei Gruppen gleichzeitig. Bei 16 s, 38 s, 60 s und dann alle 22 s erscheint ein großer Gegner, angekündigt mit „ACHTUNG · …“. Solange er da ist, kommen weniger andere Gegner.
7. **Punkte** sind begrenzt: In Runde 1 brachte eine Flugminute etwa 11 000 Punkte, jetzt bringt eine gute Minute 2 000–4 500 (Gegner 8–90, große 250–400; die Kette steigt alle 8 Abschüsse bis ×3). Das ist das untere Ende einer guten Skate-Minute (3 000–13 000): Der Engel zählt, überholt das Skaten aber nicht.

## Direkt in eine Welt springen

Der Engel-Shooter läuft immer in der Welt, in der du stürzt.

- **Dschungel:** `http://127.0.0.1:4173/skate-3d/` → START.
- **Neon:** `http://127.0.0.1:4173/skate-3d/?world=neon` → START.
- **Dünen:** `http://127.0.0.1:4173/skate-3d/?world=dunes` → START.

Dann einfach nichts drücken: Nach etwa 17 s stürzt du an der ersten Push-Lücke und steigst als Engel in dieser Welt auf. Auf dem Handy geht es genauso über den Server auf Port 4180, mit `?world=neon` oder `?world=dunes` hinter `/skate-3d/`.

## Power-ups

Abgeschossene Gegner lassen manchmal ein Kästchen fallen. Große Gegner lassen immer eines fallen, zähe Gegner öfter als kleine. Flieg hinein, um es einzusammeln.

| Kästchen                            | Wirkung                                                                                                                                                                 |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hellblau mit zwei Pfeilen nach oben | **Schnellfeuer:** Die Feuerrate steigt in drei Stufen (Abstand zwischen zwei Salven 0,15 → 0,12 → 0,095 → 0,075 s).                                                     |
| Grün mit drei Strahlen              | **Streuschuss:** 2 → 4 → 6 → 8 Federn pro Salve, fächerförmig.                                                                                                          |
| Lila mit Ring                       | **Schild:** Fängt einen Treffer ab. Danach bist du kurz unverwundbar, verlierst aber je eine Stufe Feuer und Streuung. Um den Engel siehst du einen gestrichelten Ring. |

Jede Stufe sinkt nach 12 s ohne neues Kästchen derselben Art wieder um eins. Ein Kästchen auf Stufe 3 bringt 100 Punkte („VOLL · +100“).

## Gegner je Welt

| Welt      | Gegner                         | Muster                                                                              | Punkte |
| --------- | ------------------------------ | ----------------------------------------------------------------------------------- | ------ |
| alle      | Ruinenbrocken                  | fällt gerade nach unten                                                             | 20     |
| alle      | Geist (ab 22 s)                | folgt dir, solange er über dir ist                                                  | 15     |
| Dschungel | Ranken-Knoten                  | Reihen und Säulen, pendeln                                                          | 8      |
| Dschungel | Steingötze                     | schwebt, schießt gezielt, ab 40 s im Dreierfächer                                   | 40     |
| Dschungel | Tukan                          | setzt sich oben ab, zeigt 0,75 s eine Linie, dann Sturzflug                         | 25     |
| Dschungel | Lianen-Schlange                | hängt von oben, spuckt Gift                                                         | 30     |
| Dschungel | **Bananen-Affe** (groß)        | wirft Bananen im Bogen                                                              | 250    |
| Neon      | Drohne                         | schwebt, blinkt 0,6 s, dann eine Salve aus drei Blitzen                             | 30     |
| Neon      | Roller-Fahrer                  | Band und Pfeil 0,7 s, dann quert er auf deiner Höhe                                 | 45     |
| Neon      | Imbisswagen                    | schwebt, wirft Burger, Döner und Pizza im Dreierfächer                              | 90     |
| Neon      | U-Bahn                         | unzerstörbar; Band 1,3 s in deiner Spur, dann rauscht sie durch                     | 0      |
| Neon      | **Patrouillen-Roboter** (groß) | schießt 5 s lang Blitze, verwandelt sich mit Linie in einen Jet und stürzt auf dich | 400    |
| Dünen     | Skarabäus                      | Schwarm im Zickzack                                                                 | 8      |
| Dünen     | Obelisk                        | Dreierfächer aus Steinen nach unten                                                 | 50     |
| Dünen     | Rakete                         | Säule 1,0 s markiert, dann steigt sie von unten auf                                 | 35     |
| Dünen     | **Laser-Pyramide** (groß)      | dreht sich, Ladelinie 1,2 s, dann Laser 0,55 s                                      | 300    |
| Dünen     | **Sphinx** (groß)              | leuchtet 0,5 s, dann eine Sandwelle aus 9 Kugeln mit einer Lücke                    | 350    |

## Wie schwer ist es? (Labor, 30 Seeds, Median in Sekunden)

Gemessen wurden fünf Bots:

- **still:** bewegt sich nie;
- **grob:** entscheidet nur alle 0,25 s neu;
- **fein:** entscheidet alle 0,1 s neu.

Grob und fein liefen jeweils einmal mit Power-ups (sie sammeln die Kästchen ein) und einmal ohne (es fällt nichts herunter). Die Werte stehen in der Reihenfolge 1440×900 / 844×390 / 390×844. Die Rohdaten liegen in `messungen/labor-engel-runde-2.txt`.

| Welt      | still              | grob mit     | grob ohne    | fein mit     | fein ohne    | Punkte/min (fein)     |
| --------- | ------------------ | ------------ | ------------ | ------------ | ------------ | --------------------- |
| Dschungel | 10,0 / 11,0 / 10,2 | 50 / 48 / 42 | 43 / 41 / 41 | 56 / 59 / 53 | 45 / 45 / 44 | 3 000 / 2 900 / 4 500 |
| Neon      | 10,4 / 10,4 / 9,3  | 34 / 23 / 37 | 30 / 24 / 41 | 53 / 55 / 48 | 38 / 47 / 44 | 1 800 / 2 100 / 2 500 |
| Dünen     | 7,1 / 7,1 / 8,5    | 32 / 41 / 31 | 30 / 28 / 23 | 60 / 53 / 55 | 44 / 40 / 42 | 2 900 / 3 000 / 4 900 |

Die Ziele waren:

- still unter 10 s,
- grob etwa 30–50 s,
- fein etwa 50–90 s.

Nicht ganz erreicht ist Folgendes:

- Im Dschungel und in Neon überlebt der stille Bot etwa 10 s, also knapp über dem Ziel.
- In Neon stirbt der grobe Bot bei 844×390 schon nach 23 s.
- Der feine Bot liegt überall am unteren Ende des Zielbereichs.

Power-ups verlängern den Flug um etwa 5–15 s. Hochkant bringt mehr Punkte pro Minute, weil dort mehr Gegner gleichzeitig im Bild sind; die Überlebenszeit ist ähnlich.

## Fragen an dich

1. **Schwierigkeit:** Mit schneller Reaktion fliegt man jetzt etwa 50–60 s, mit langsamer etwa 30–50 s. Ohne Bewegung ist nach rund 10 s Schluss. Ist das „nicht leicht“ genug, oder soll es noch härter werden (Ziel für schnelle Spieler eher 40 s) oder etwas leichter?
2. **Neon** ist für langsame Spieler im Querformat 844×390 am härtesten (Essen und Blitze). Soll ich das angleichen, oder darf jede Welt ihren eigenen Schwierigkeitsgrad haben?
3. **Power-ups:** Sind 12 s pro Stufe gut, oder sollen sie länger halten? Fehlt dir eine Art, zum Beispiel ein Kästchen, das alle Gegner im Bild trifft?
4. **Gegner-Optik:** Erkennst du alle Gegner in der Galerie? Ist etwas zu klein oder unklar, zum Beispiel der Tukan oder die Drohne?
5. **Punkte:** Eine gute Flugminute bringt 2 000–4 500 Punkte. Passt das zum Skate-Teil?
6. **Hals und Arme:** Sieht der Hals jetzt richtig aus? Liest sich das Fliegen nur mit den Armen gut?
7. Wolken, Baumkronen und Ranken am Rand sind in allen Welten noch die aus dem Dschungel. Soll das Neon und die Dünen eigene Ränder bekommen (zum Beispiel Hochhauskanten oder Felsen)?
