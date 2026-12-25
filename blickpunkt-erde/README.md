# Blickpunkt Erde

Zoombare Himmelskarte und Startseite von [wiegero.com](https://wiegero.com/). Du schaust von der Erde
in den echten Sternenhimmel. Die ersten Bilder des Nancy Grace Roman Space Telescope (Dezember 2026)
liegen dort an ihrer wahren Stelle, in wahrer Größe und Drehung, daneben ältere Aufnahmen derselben Orte.

Kein Framework, kein Build. Aus dem Projektverzeichnis starten:

```sh
node skate-3d/tools/serve.mjs
```

Dann [die Startseite öffnen](http://127.0.0.1:4173/) (WebGL 2).

## Dateien

| Datei | Inhalt |
| --- | --- |
| `../index.html` | Gerüst, Menü, Quellen-Dialog |
| `data.js` | Ziele mit allen Texten, Lage jedes Bildes |
| `js/core.js` | Rechnen auf der Himmelskugel, Kamera, Flugbahnen |
| `js/gl.js` | Shader, Texturen, Nachladen |
| `js/scene.js` | Himmel, Sterne, Bildebenen, Beschriftung |
| `js/astronaut.js` | Astronaut, Triebwerk, Staub |
| `js/space.js` | Abstände in 3D |
| `js/ui.js` | Karte, Regler, Reise, Gesten, Menü |
| `js/sound.js` | Klang, im Browser erzeugt |
| `js/main.js` | Bildschleife und Start |
| `img/` | Bildebenen; `_a` Übersicht, `_b` bis `_d` feinere Stufen |
| `stars1.json`, `stars2.json` | Sterne bis V 7,5 und bis V 8,7: je 8 Byte, Richtung (int16 × 3), Helligkeit, Farbe |
| `sky.json` | Sternbilder, Sternnamen, genaue Sterne um die Ziele. Ein sechster Wert in `names` setzt den Namen so viele Grad über die Mitte (Kleine Magellansche Wolke) |
| `astronaut.json` | Netz, Gelenke und zwei Posen der Figur |

## Ein Ziel ergänzen

1. Bild als `img/<name>.webp` ablegen.
2. In `data.js` unter `L` die Lage eintragen: `[ra0, de0, ox, oy, ux, uy, vx, vy, Breite, Höhe, Bogensekunden je Pixel, Stufe]`.
   Gerechnet wird in der Tangentialebene um `(ra0, de0)`, in Bogensekunden, mit ξ nach Osten und η nach Norden.
   Der Bildpunkt `(u, v)` liegt bei `o + u·U + v·V`, `u` läuft nach rechts, `v` nach unten, beide von 0 bis 1.
3. Unter `T` das Ziel mit Texten eintragen.
4. Quelle im Dialog `#inf` nennen, dann `node --test skate-3d/tools/homepage.test.mjs`.

## Wie die Lage bestimmt wurde

Die sechs großen Roman-Bilder sind an Sternen aus Gaia DR3 nachgemessen. Mittlere Abweichung:

| Bild | Sterne | Abweichung |
| --- | --- | --- |
| Carinanebel | 96 | 0,54″ |
| Orionnebel | 82 | 0,63″ |
| Große Magellansche Wolke | 14 | 0,33″ |
| Zentrum der Milchstraße | 22 | 1,84″ |
| Abell 3128 | 6 | etwa 0,1″ |
| Fornax A | 2 und zwei Galaxienkerne | etwa 0,3″ |

Geschätzt ist nur die Bildgröße bei Beta Carinae (Blickfeld des Koronagrafen, etwa 4″).

Das Umgebungsfoto der Kleinen Magellanschen Wolke (`x_smc`, ESO/VISTA VMC, eso1714a) ist an 321 Sternen aus Gaia DR3 und
Hipparcos ausgerichtet: Abweichung 4,1″ bei 10,4″ je Pixel.

## Quellen und Lizenzen

Die vollständige Liste steht im Dialog „Über diese Karte“ auf der Seite. Sie muss mit den Bildern übereinstimmen,
denn einige Umgebungsfotos stehen unter CC BY oder CC BY-SA. Schriften: Red Hat Display und Red Hat Text (OFL), siehe `fonts/`.
Privates Projekt, keine Verbindung zu NASA, ESA oder STScI.
