# Jungle Ride: Rush

Endloser 3D-Skater mit drei Welten. Verwendet das Skatermodell, die
Schriften, Three.js und die Trick-Animationen aus dem Nachbarordner
`skate-3d/`. Beide Ordner im selben Webroot lassen.

Aus dem Projektverzeichnis:

```sh
PORT=4187 node skate-3d/tools/serve.mjs
```

[Spiel öffnen](http://127.0.0.1:4187/skate-rush/) (WebGL 2).
Die Pfeile im Startmenü wechseln die Startwelt. Jedes Tor gibt 1000 Punkte
und startet direkt den nächsten Abschnitt. Nach drei Abschnitten beginnt
die nächste Runde mit anderen Abständen und Plattformlängen. Das Grundtempo
steigt pro Runde um 0,7 m/s bis zu einem Zuschlag von 3,5 m/s. Punkte und
Restleben bleiben erhalten. Erst nach drei Stürzen endet der Run.

- A/D oder Pfeiltasten: Tempo drosseln oder pushen, auch in der Luft.
- Leertaste oder Pfeil hoch: Sprung mit zufälligem Trick.
- Shift oder X: ein Luft-Boost mit Spezialtrick pro Flug.
- P oder Escape: Pause. Auf dem Touchscreen die eingeblendeten Tasten nutzen.

Auf türkisen Abschnitten kurz vor der Kante springen und am Scheitelpunkt
boosten. Bei Orange früher abspringen oder bremsen. Der Ring schätzt die
Landung bei aktuellem Tempo. Auf den oberen Rails zählen Kristalle mehr.
Die Top 5 werden lokal im aktuellen Browser gespeichert.

```sh
node --test skate-rush/ride.test.mjs
```

Die Tests simulieren beide Routen von jeder Startwelt aus mit derselben
Physik wie im Browser (120 Schritte pro Sekunde).
