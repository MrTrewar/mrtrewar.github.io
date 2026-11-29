# Phase 6, Runde 2: mehr Musik, mehr Power-ups, leiseres Feuer

Stand 2026-11-28, Zweig `feat/skate-3d-relaunch` (nicht gepusht). Antwort auf deine Rückmeldung nach der Hörprobe: „ja mehr auswhal und die powerups sollten früher kommen und sollte deutlich merh geben auch schilde etc und der fuer sound ist zu laut“.

Was neu ist, in einem Satz je Punkt:

1. **Musik:** elf Stücke statt vier (drei je Welt, zwei für den Engel), jedes 16 Takte lang, und das Spiel wechselt das Stück bei jedem Lauf und an jedem Etappentor.
2. **Power-ups im Engel-Flug:** das erste nach 2 bis 4 Sekunden (vorher im Mittel nach 5 bis 12), in den ersten 10 Sekunden zwei statt höchstens eines, danach im Schnitt alle 5 bis 6 Sekunden, neun Arten statt drei, der Schild stapelt bis drei.
3. **Feuer-Sound:** das eigene Dauerfeuer ist 11 bis 12 dB leiser und wird mit höherer Schussrate nicht mehr lauter.

## Adressen

Der Server läuft auf Port 4173 (Rechner und Handy im selben WLAN).

| Was                          | Rechner                                             | Handy                                                  |
| ---------------------------- | --------------------------------------------------- | ------------------------------------------------------ |
| Hörprobe-Seite               | http://127.0.0.1:4173/skate-3d/tools/audio/lab.html | http://192.168.0.92:4173/skate-3d/tools/audio/lab.html |
| Spiel                        | http://127.0.0.1:4173/skate-3d/                     | http://192.168.0.92:4173/skate-3d/                     |
| Spiel direkt in Neon / Dünen | `…/skate-3d/?world=neon`, `…/skate-3d/?world=dunes` | gleich                                                 |

Der Engel-Flug beginnt nach jedem Sturz. Am schnellsten: starten und in die erste Lücke fahren.

## 1. Musik

| Welt          | Stück          | Tempo | Takt | Tonart               | Länge    |
| ------------- | -------------- | ----- | ---- | -------------------- | -------- |
| Dschungel     | Kronendach     | 160   | 4/4  | D-Dorisch            | 16 Takte |
| Dschungel     | Lianenschwung  | 150   | 12/8 | A-Dorisch            | 16 Takte |
| Dschungel     | Wasserfall     | 172   | 4/4  | G-Dorisch            | 16 Takte |
| Neon District | Nachtlinie     | 100   | 4/4  | a-Moll               | 16 Takte |
| Neon District | Leuchtreklame  | 112   | 4/4  | d-Moll               | 16 Takte |
| Neon District | Regen auf Glas | 92    | 12/8 | e-Moll               | 16 Takte |
| Pharaoh Dunes | Karawane       | 110   | 4/4  | E-Phrygisch          | 16 Takte |
| Pharaoh Dunes | Sonnenbarke    | 122   | 4/4  | A-Phrygisch-Dominant | 16 Takte |
| Pharaoh Dunes | Skarabäus-Tanz | 104   | 12/8 | D-Phrygisch          | 16 Takte |
| Engel         | Aufwind        | 144   | 4/4  | G-Lydisch            | 16 Takte |
| Engel         | Himmelsleiter  | 152   | 4/4  | D-Lydisch            | 16 Takte |

- Kronendach, Nachtlinie, Karawane und Aufwind sind die vier Stücke der ersten Hörprobe, jetzt auf 16 Takte verlängert. Die sieben anderen sind neu. Alles ist selbst geschrieben, nichts ist nachgespielt.
- **Aufbau:** Jedes Stück hat zwei Teile (A und B, je 8 Takte) mit eigenen Akkorden, eigenem Bass und eigener Melodie. Am Ende jedes vierten Takts kommt ein Fill, und beim zweiten Durchgang läuft eine zweite Fassung der Melodie. Kein Block von vier Takten kommt unverändert wieder, auch nicht bei Cruise (nur Bass und Schlagzeug).
- **Wechsel:** Je Welt geht es reihum. Jeder neue Lauf, jedes Etappentor und jeder Engel-Flug nimmt das nächste Stück der Welt, nie zweimal dasselbe hintereinander. Der Wechsel passiert am Taktstrich. Nur der Lauf direkt vom Startbild behält dessen Stück, damit dort wie bisher nur der Filter aufgeht. Mit welchem Stück es nach dem Laden losgeht, hängt am Seed des ersten Laufs; die Spielregeln merken davon nichts.
- Flow-Kopplung, SPECIAL, Kopfhörer-Filter und die stillen Stellen (Pause, 3-2-1, Sturz, Karte, verdeckter Tab) gelten für alle Stücke gleich.
- **Hörprobe-Seite:** Unter „Stücke“ stehen alle elf, nach Welt sortiert, mit Titel, Tempo, Takt, Tonart und Länge. Die Statuszeile zeigt Stück, Teil (A/B) und Takt. Bild: `bilder/hoerprobe-seite.png`.

## 2. Power-ups im Engel-Flug

| Art          | Form auf dem Feld                | Wirkung                                          | Dauer oder Stufen                              |
| ------------ | -------------------------------- | ------------------------------------------------ | ---------------------------------------------- |
| Schnellfeuer | Kachel mit Doppelwinkel, Cyan    | Salven folgen schneller (0,15 → 0,075 s)         | 3 Stufen; nach 12 s ohne Nachschub eine zurück |
| Streuschuss  | Kachel mit Fächer, Grün          | 2 → 4 → 6 → 8 Federn je Salve                    | 3 Stufen; nach 12 s eine zurück                |
| Schild       | Wappenschild, Violett            | fängt einen Treffer, danach 1 s sicher           | stapelt bis 3; ein Ring je Lage um die Figur   |
| Begleiter    | Köpfchen mit Flügeln und Schein  | fliegt neben dem Engel und feuert mit            | bis 2; 14 s ab dem letzten Einsammeln          |
| Durchschlag  | Pfeil durch einen Balken         | Federn fliegen durch Gegner hindurch             | 8 s                                            |
| Zielsuche    | rundes Visier, Türkis            | Federn lenken auf den nächsten Gegner            | 8 s                                            |
| Schockwelle  | achtzackiger Stern, Gelb         | löscht alle Geschosse, 8 Schaden an jedem Gegner | sofort                                         |
| Zeitlupe     | Sanduhr, Hellblau                | Gegner und ihre Geschosse laufen halb so schnell | 5 s                                            |
| Punkte ×2    | sechseckige Münze mit „×2“, Gold | doppelte Abschusspunkte                          | 10 s                                           |

Neu sind sechs Arten (Begleiter, Durchschlag, Zielsuche, Schockwelle, Zeitlupe, Punkte ×2) und der stapelbare Schild. Jede Art hat eine eigene Form, nicht nur eine eigene Farbe.

- **Wann sie fallen:** Eine Uhr schaltet den nächsten Abschuss scharf: erstmals nach 2,2 s, dann nach 4,5 s, danach je 6 s nach dem letzten Abwurf. Schießt du 1,8 s lang nichts ab, fällt ein Geschenk von oben. Große Gegner werfen immer etwas ab, die Hälfte davon einen Schild. Das erste Power-up ist Feuer oder Streuung, das zweite ein Schild. Danach entscheidet ein fester, vom Seed abhängiger Zufall nach Gewicht (Feuer, Streuung, Schild am häufigsten). Was schon voll ist, kommt seltener und bringt 100 Punkte; ein voller Schild fällt nicht.
- **Gemessen** (200 Seeds je Welt und Feldgröße, Bots; Vergleich mit den alten Regeln in `labor-engel.md`):

  | Messgröße                                | vorher         | nachher       |
  | ---------------------------------------- | -------------- | ------------- |
  | erstes Power-up, Median                  | 4,7 bis 11,9 s | 2,4 bis 3,0 s |
  | erstes Power-up im langsamsten Zehntel   | 15 bis 24 s    | 2,8 bis 3,7 s |
  | erstes Power-up spätestens               | manchmal nie   | 4,0 s         |
  | Flüge ganz ohne Power-up (von 200)       | 4 bis 66       | 0             |
  | Power-ups in den ersten 10 s             | 0,3 bis 1,2    | 2,0 bis 2,1   |
  | Power-ups in den ersten 20 s             | 1,0 bis 2,8    | 3,4 bis 3,8   |
  | mittlerer Abstand über einen langen Flug | 4 bis 18 s     | 5,1 bis 6,0 s |
  | Arten                                    | 3              | 9             |

  Das zweite Power-up liegt spätestens nach 10,5 s auf dem Feld. Ehrlich dazu: Der Gewinn liegt am Anfang, in der Verlässlichkeit und in Neon (dort vorher alle 11 bis 18 s). Wer im Dschungel oder in den Dünen lange überlebte, bekam auch vorher schon alle 4 bis 7 s eins, nur ohne Schild-Stapel und in drei Arten. Wenn es noch mehr sein sollen, ist das ein einzelner Wert (Frage 4).

- **Anzeige:** Beim Einsammeln eine kurze Ansage über dem Feld. Unter dem Engel-Punktestand steht je laufender Art ein Chip mit Zeichen, Name und Stufe oder Restzeit; im Hochformat nur Zeichen und Wert. Bilder: `bilder/power-jungle-*.png` (alle neun Formen, Schildringe, Begleiter, Federn), `bilder/schockwelle-jungle-*.png`, `bilder/hud-alle-powerups-*.png`, Flugbilder aus allen drei Welten in `bilder/flug/`.
- **Töne:** sechs neue, kurze Einsammel-Töne, nach Gehör (A-bewertet) alle leiser als der bisherige Power-up-Ton. Der Schild klingt mit jeder Lage etwas höher. Auf der Hörprobe-Seite unter „Effekte Engel“.

### Es ist nicht leichter geworden

Du hattest gesagt, das Engelspiel soll nicht leicht sein. Mehr Power-ups machen stärker, deshalb kommen die Wellen dichter (alle 0,75 s statt 1,05 s am Anfang, bis 0,3 s), die Gegner werden mit der Zeit bis 80 % schneller, halten mehr aus, und die großen kommen früher (nach 12 s, dann alle 18 s). Die Ziele sind dieselben wie vorher: Wer still steht, lebt unter 10 s; ein grober Spieler (Reaktion 0,25 s) im Median 30 bis 50 s; ein feiner (0,1 s) 50 bis 90 s.

Labor mit 200 Seeds, Median der Überlebenszeit in Sekunden, „ohne“ = der Bot bekommt nie ein Power-up:

| Welt      | Größe    | still | grob mit | grob ohne | fein mit | fein ohne | Punkte je Minute (grob · fein) |
| --------- | -------- | ----- | -------- | --------- | -------- | --------- | ------------------------------ |
| Dschungel | 1440×900 | 7,2   | 38,7     | 21,9      | 55,4     | 32,1      | 2145 · 2210                    |
| Dschungel | 844×390  | 7,3   | 37,3     | 21,0      | 58,6     | 33,4      | 2724 · 2737                    |
| Dschungel | 390×844  | 7,6   | 40,6     | 19,7      | 53,1     | 26,2      | 3664 · 3843                    |
| Neon      | 1440×900 | 8,6   | 31,3     | 18,4      | 59,2     | 22,5      | 1698 · 2318                    |
| Neon      | 844×390  | 8,6   | 31,3     | 18,8      | 54,2     | 24,1      | 1741 · 2388                    |
| Neon      | 390×844  | 8,3   | 45,6     | 21,1      | 66,5     | 27,8      | 2879 · 3315                    |
| Dünen     | 1440×900 | 8,0   | 42,9     | 21,9      | 61,8     | 32,5      | 2704 · 2723                    |
| Dünen     | 844×390  | 8,0   | 33,9     | 18,9      | 56,9     | 29,1      | 2877 · 2837                    |
| Dünen     | 390×844  | 8,1   | 42,4     | 20,8      | 53,7     | 27,5      | 3917 · 4064                    |

Alle 27 Zielwerte sind getroffen. Wer die Power-ups liegen lässt, lebt nur halb so lang: Einsammeln lohnt sich, ist aber Pflicht. Die Punkte liegen bei 1 700 bis 4 100 je Flugminute (Ziel 2 000 bis 5 000); nur der grobe Bot in Neon im Querformat liegt mit rund 1 700 knapp darunter. Ganze Tabelle mit dem schwächsten Zehntel und den Todesursachen: `labor-engel.md`.

Im Browser geflogen (Ausweich-Bot mit 0,2 s Reaktion, fester Seed), Sekunden bis zum Treffer bei 1440×900 / 844×390 / 390×844: Dschungel 24 / 28 / 27, Neon 7 / 25 / 25, Dünen 24 / 28 / 38. Ein früher Tod wie in Neon am Rechner kommt vor (im Labor überlebt dort jeder zehnte grobe Flug weniger als 10 s).

## 3. Feuer-Sound

Gemessen wie in der ersten Runde (Effekte 80 %, nach dem Limiter), „A“ ist die Bewertung nach dem Gehör:

| Was                                  | vorher             | nachher            |
| ------------------------------------ | ------------------ | ------------------ |
| Dauerfeuer, Start (Stufe 0)          | −34,0 dB (A −33,1) | −45,6 dB (A −45,7) |
| Dauerfeuer, höchste Rate (Stufe 3)   | −37,1 dB (A −36,3) | −48,4 dB (A −48,0) |
| ein einzelner Tick                   | −35,3 dB (A −34,4) | −44,0 dB (A −44,1) |
| Ton beim Aufstieg auf FLOW und FEUER | −23,6 dB (A −24,4) | −25,5 dB (A −26,3) |

- Zum Vergleich, unverändert: Treffer −34,8 dB (A −34,1), Abschuss −23,7 dB (A −31,6), Landung −15,9 dB (A −33,6). Das Feuer liegt jetzt nach Gehör mindestens 10 dB unter jedem dieser Töne.
- Es klingt höchstens ein Tick je Salve, ab Stufe 2 nur bei jeder zweiten. Mehr Federn (Streuschuss, Begleiter) machen es nicht lauter.
- Weil mit „Feuer“ auch der Ton beim Wechsel in die Flow-Stufe FEUER gemeint sein könnte, ist der um 2 dB zurückgenommen. Er war aber nicht auffällig laut.
- Alle Werte: `pegel.md`, Abschnitt „Vorher und nachher“.

## Worauf achten

- Ist das Dauerfeuer jetzt leise genug, oder soll es ganz weg (dann hört man nur Treffer und Abschüsse)?
- Hörst du beim Stückwechsel am Etappentor einen Bruch, oder passt der Wechsel?
- Erkennst du die neun Power-ups auf dem Handy auf einen Blick? Welche Form ist unklar?
- Sind die Ringe um die Figur bei drei Schilden gut zu lesen, oder verdecken sie zu viel?
- Fühlt sich der Flug so schwer an wie vorher, leichter oder schwerer?

## Fragen an dich

1. **Feuer:** Meintest du das Dauerfeuer des Engels (jetzt 11 bis 12 dB leiser) oder den Ton beim Aufstieg auf die Stufe FEUER in der Fahrt (jetzt 2 dB leiser)? Passt es so?
2. **Stücke:** Welches der elf gefällt dir am wenigsten, welches am besten? Die Stücke im 12/8-Takt (Lianenschwung, Regen auf Glas, Skarabäus-Tanz) schwingen anders als der Rest: gut als Abwechslung oder fremd?
3. **Wechsel:** Soll das Stück an jedem Etappentor wechseln (so ist es jetzt), oder nur von Lauf zu Lauf?
4. **Häufigkeit:** Zwei Power-ups in den ersten 10 Sekunden, danach im Schnitt alle 5 bis 6 Sekunden: richtig, zu viel oder noch zu wenig? Über einen langen Flug ist das im Dschungel und in den Dünen etwa so oft wie vorher. Mehr geht mit einem Wert, dann müssen aber auch die Gegner noch einmal nachziehen.
5. **Arten:** Fehlt dir eine Art (zum Beispiel Bombe zum Auslösen, Magnet, Extraleben)? Ist eine überflüssig?
6. **Schwierigkeit:** Die Wellen sind dichter, damit es mit den Power-ups nicht leichter wird. Ohne Einsammeln leben die Bots nur etwa 20 bis 30 s. Ist das der richtige Druck?
7. **Einsammel-Töne:** Bei so vielen Power-ups klingt oft etwas. Zu viel?
8. **Anzeige im Hochformat:** Mit acht laufenden Arten nimmt die Anzeige oben drei Zeilen ein (`bilder/hud-alle-powerups-phone.png`). Stört das, oder ist es so in Ordnung, weil es selten vorkommt?

## Technik und Belege

- Abnahme: 385 Node-Tests grün (`sim-golden` unverändert, die Fahrt ist nicht angefasst); side-, angel-, ui-, audio- und homepage-browser laufen durch; UI-Audit „Alle Regeln erfüllt.“ in allen drei Welten und vier Größen, jetzt mit dem Zustand „alle Power-ups aktiv“.
- `pegel.md` (`skate-3d/tools/audio/levels.mjs`): Pegel aller elf Stücke über die ganze Form, aller 47 Effekte, des Dauerfeuers je Stufe, dazu vorher und nachher.
- `musik-cpu.md` (`skate-3d/tools/audio/music-cost.mjs`): CPU-Zeit der Musik je Stück, höchstens 0,49 ms je Sekunde Musik, bei vierfacher Drosselung 1,83 ms.
- `labor-engel.md` (`skate-3d/tools/lab/angel-report.mjs --seeds 200 --md`): die Tabelle oben mit schwächstem Zehntel, Abstand der Power-ups und Todesursachen.
- `perf-engel-dschungel.md`, `perf-engel-neon.md`, `perf-engel-duenen.md` (`skate-3d/tools/perf/run.mjs --scene angel`): im Shooter höchstens 30 Draw-Calls (Grenze 90), 14 480 Dreiecke (Grenze 60 000), CPU p95 höchstens 1,1 ms bei vierfacher Drosselung (Grenze 20), keine Shader-Links.
- `perf-dschungel.md`, `perf-neon.md`, `perf-duenen.md`: die Fahrt mit der neuen Musik, alle Zeilen eingehalten (höchstens 41 Draw-Calls, CPU p95 höchstens 1,8 ms).
- **Eine Zeile in den Shooter-Berichten steht auf „überschritten“:** der Speicherzuwachs, in 11 von 18 Messungen (1,5 bis 4,1 MB je Minute, Grenze 2). Das war schon in der ersten Runde so (1,5 bis 3,7). Die Zeile rechnet aus einem Fenster von 20 bis 50 s hoch, in dem auch die Messproben des Werkzeugs und die Ergebniskarte liegen. `speicher-engel.md` (neues Werkzeug `skate-3d/tools/perf/angel-heap.mjs`) misst deshalb fünf Minuten Flug am Stück: 0,2 bis 0,3 MB je Minute in allen drei Welten, also kein Leck. Die Zeile im Perf-Werkzeug selbst ist noch nicht berichtigt. In Neon bei 844×390 wurde der Bot schon nach 7 s getroffen; die Perf-Messung deckt dort nur diese 7 s ab (1440×900 und 390×844: 52 und 60 s).
- Die Spezifikation hat zwei datierte Nachträge: Abschnitt 9 (Stücke, Wechsel, Dauerfeuer) und der neue Abschnitt 16.9 (Power-ups und Schwierigkeit, Regelsatz `angel-v3`).
