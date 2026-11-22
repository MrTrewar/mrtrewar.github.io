# Gate C: Spielgefühl – Anleitung zum Anspielen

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
