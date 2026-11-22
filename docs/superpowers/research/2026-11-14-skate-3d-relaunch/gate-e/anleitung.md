# Gate E: Engel-Modus – Anleitung zum Ausprobieren

Stand 2026-11-22, Zweig `feat/skate-3d-relaunch`. Erste spielbare Fassung des Engel-Abschnitts (Spezifikation Abschnitt 16).

## Adressen

- Rechner: <http://127.0.0.1:4173/skate-3d/>
- Handy im selben WLAN: der Server auf Port 4180, also `http://<IP des Rechners>:4180/skate-3d/`
- Immer dieselbe Strecke: `?seed=3892833116` anhängen
- Zum Vergleich der alte Sturz ohne Engel: `?angel=off`

Falls das Handy eine alte Fassung zeigt: Seite neu laden (bei Safari lange auf das Neuladen-Symbol drücken), notfalls `?v=engel` anhängen.

## Ablauf

1. Normal skaten, bis du stürzt.
2. **Übergang (2,2 s):** Die Figur richtet sich auf, legt das Brett ab, bekommt Flügel und einen Heiligenschein und steigt mit Flügelschlag auf. Ab 1,7 s zerfällt das Skate-Bild in Pixel-Raster und gibt den Himmel frei, das Bild steht senkrecht.
3. **Überspringen:** Ab 0,4 s nach dem Sturz bis zum Beginn des Shooters bringt dich Leertaste, Enter oder Tippen auf den Hinweis unten sofort zur Ergebniskarte. Ein zweiter Druck startet den nächsten Lauf (im Test 0,43 s nach dem Sturz).
4. **Shooter:** Die Figur fliegt nach oben, die Welt zieht nach unten vorbei. Sie schießt von selbst aus beiden Händen. Du musst nur ausweichen und zielen.
5. Ein Treffer beendet den Abschnitt. Nach 0,8 s kommt die Karte: groß die Summe, darunter „Skate … + Engel … · Abschüsse · Flugzeit · beste Kette“ und wodurch du getroffen wurdest.

## Steuerung im Shooter

| Rechner                           | Handy                                                                                                                  |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| W A S D oder Pfeiltasten: fliegen | Finger irgendwo hinlegen und ziehen: die Figur folgt der Bewegung des Fingers (relativ, der Finger verdeckt sie nicht) |
| P: Pause                          | Pause-Knopf oben rechts                                                                                                |
| Feuer läuft von selbst            | Feuer läuft von selbst                                                                                                 |

Die ersten 1,5 s ist die Figur unverwundbar (sie blinkt).

## Was du siehst

- **Gegner** aus der Dschungelwelt: Ranken-Knoten (grüne Dornenkugel, ein Treffer, in Reihen), Ruinenbrocken (Sandsteinblock, fünf Treffer), Steingötze ab 10 s (Steinkopf, schwebt und schießt magenta Kugeln, ab 40 s in Fächern aus drei), dunkle Geister ab 22 s (folgen dir, solange sie über dir sind).
- **Feuerstufen:** ab 25 Abschüssen fächert das Feuer auf, ab 50 schießt die Figur schneller.
- **Kette:** Abschüsse mit höchstens 1,2 s Abstand bilden eine Kette. Ab 5 gibt es ×2, ab 10 ×3, ab 15 ×4 (Anzeige „KETTE ×n“ über der Figur). Ein Gegner, der unten entwischt, bricht die Kette.
- **Himmel:** wird mit der Flughöhe heller. Die Höhe in Metern steht oben links unter den Engel-Punkten.

## Belege in diesem Ordner

- `uebergang-desk.png`, `uebergang-land.png`, `uebergang-phone.png`: Bildfolge des Übergangs bei 0,2 / 0,75 / 1,1 / 1,45 / 1,75 / 1,9 / 2,05 / 2,3 s nach dem Sturz; `uebergang/` enthält die Einzelbilder bei 1440×900.
- `shooter-<größe>-4s|15s|30s.png`: Shooter bei 1440×900 (desk), 844×390 (land) und 390×844 (phone), geflogen von einem Ausweich-Bot über die Tasten.
- `karte-<größe>.png`: Ergebniskarte mit Summe.
- `labor-engel.txt`: Labor mit 30 Seeds (Überlebenszeit und Punkte der Bots).
- `perf-engel.md`: Render-Budget im Engel-Abschnitt.

Neu aufnehmen: `node skate-3d/tools/capture/angel-frames.mjs --out <ordner>`.

## Zahlen aus Labor und Tests

- „Steht still“ stirbt nach etwa 17 s. Ein Bot mit grober Reaktion (0,25 s) überlebt im Median 68 s am Rechner und quer am Handy, 93 s hochkant. Ein feiner Bot (0,1 s) schafft 80 s, hochkant 259 s, weil die Gegner im hohen Feld länger zu sehen sind.
- Punkte: Eine Minute Flug bringt im Labor etwa 11 000 Engel-Punkte. Ein früher Sturz mit 15 Skate-Punkten und 33 s Flug ergab in den Aufnahmen 3255 bis 4185 Punkte in Summe.
- Budget: höchstens 30 Draw-Calls (Grenze 90), CPU p95 0,9 ms bei ×4-Drosselung (Grenze 20 ms), keine Shader-Links im Spiel.

## Fragen an dich

1. **Übergang:** Erkennst du, dass deine Figur zum Engel wird und das Spiel in die Senkrechte geht? Sind 2,2 s zu lang, zu kurz oder richtig? Passt das Zerfallen des Bildes in Pixel?
2. **Fliegen:** Folgt die Figur gut auf WASD oder Pfeile und auf den Finger? Ist sie zu schnell oder zu träge? Sind Flügelschlag und Heiligenschein gut so?
3. **Schießen:** Fühlt sich das Dauerfeuer gut an? Soll es mehr knallen (dichter, breiter, lauter)?
4. **Gegner:** Erkennst du die vier Arten, und passen sie zur Dschungelwelt? Sind die magenta Kugeln der Götzen gut genug zu sehen?
5. **Schwierigkeit und Länge:** Wie lange hast du durchgehalten? Ein Engel-Abschnitt soll bei einem Menschen etwa eine Minute dauern. Soll er kürzer, länger, leichter oder schwerer sein? Hochkant am Handy ist er derzeit leichter als am Rechner. Soll das so bleiben?
6. **Punkte:** Die Engel-Punkte übertreffen die Skate-Punkte oft deutlich (eine Minute Flug etwa 11 000). Soll der Engel-Anteil kleiner werden, damit gutes Skaten wichtiger bleibt?
7. **Überspringen:** Reicht der Hinweis unten, und ist der Weg zum nächsten Lauf schnell genug?

## Bekannt und noch nicht gebaut

- Eigene Töne für den Engel fehlen; bisher klingen nur die vorhandenen Sturz- und Treffer-Geräusche.
- Der Tages-Geist bleibt ein Skate-Geist und zeigt keinen Engel-Flug.
- Hochkant am Handy liegt die Engel-Anzeige oben links dicht unter dem Logo.
- Die Feinarbeit an der Figur ist offen: Drehung zur Kamera und Größe der Flügel.
