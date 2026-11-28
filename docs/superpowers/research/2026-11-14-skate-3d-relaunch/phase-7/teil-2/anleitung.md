# Phase 7, Teil 2 (erster Abschnitt): App, Offline-Start, Impressum und Datenschutz

Stand 2026-11-28, Zweig `feat/skate-3d-relaunch` (nur lokal, nicht gepusht). Rangliste und Statistik sind nicht Teil dieses Abschnitts.

Was neu ist:

1. **Eigene App für `/skate-3d/`:** eigenes Manifest (Name JUNGLE RIDE, Icons im Stil des Favicons, Querformat) und ein Service Worker, der nur unter `/skate-3d/` arbeitet. Nach einem Besuch startet das Spiel ohne Netz.
2. **Hinweis auf neue Fassung:** Gibt es eine neue Fassung, lädt der Browser sie im Hintergrund. „NEUE FASSUNG BEREIT · NEU LADEN“ erscheint nur auf dem Startbildschirm und der Ergebniskarte, nie im Lauf, im Sturz oder im Engelflug.
3. **Impressum und Datenschutz** als Gerüst im Stil des Spiels, mit gelbem Banner „Entwurf – Angaben fehlen, nicht veröffentlichen“, solange eine Angabe fehlt. Vom Startbildschirm aus ist es ein Klick, von der Karte aus zwei (MENÜ, dann der Link). Das Wurzel-`manifest.json` ist unverändert.

## So probierst du es aus

**Wichtig vorab:** Ein Service Worker bleibt in deinem Browser, bis du ihn entfernst (siehe unten). Für 127.0.0.1:4173 gilt das in deinem normalen Chrome-Profil. Wenn du das nicht willst, nimm ein Gastprofil oder ein Inkognito-Fenster.

**Installieren.**

- Chrome am Rechner: http://127.0.0.1:4173/skate-3d/ öffnen und in der Adressleiste auf das Installieren-Symbol klicken.
- Android (Chrome): Menü → „Zum Startbildschirm hinzufügen“ bzw. „App installieren“.
- iPhone (Safari): Teilen → „Zum Home-Bildschirm“.

Achtung: Der Service Worker läuft nur unter `https://` oder auf `localhost`/`127.0.0.1`. Über das WLAN mit `http://192.168.…` lädt das Spiel normal, aber ohne Offline-Start und ohne Fehler. Auf dem Handy geht der Offline-Start also erst auf wiegero.com nach der Veröffentlichung.

**Offline testen.**

1. Das Spiel einmal laden und kurz warten, bis der Service Worker alle Dateien gespeichert hat.
2. DevTools → Network → „Offline“, oder den Flugmodus einschalten.
3. Neu laden: Startbildschirm, Lauf, Engelflug, Karte und beide Rechtsseiten gehen, auch mit `?seed=`, `?world=` und `?angel=off`.

Gym-Tracker, Shared Board und die Startseite `/` sind nicht betroffen und gehen offline wie vorher nicht. Bilder: `bilder/offline-start.png`, `offline-lauf.png`, `offline-engel.png`.

**Update-Hinweis.** Ohne neue Fassung siehst du ihn nicht. Wie er aussieht: `bilder/<größe>-intro-update.png` und `bilder/<größe>-card-update.png` (desk, land, phone) sowie `hinweis-start.png` und `hinweis-karte.png` aus dem echten Update im Test. NEU LADEN lädt die neue Fassung; Rekorde und Missionen bleiben.

**Service Worker wieder entfernen.** Jeder der drei Wege reicht:

- http://127.0.0.1:4173/skate-3d/?sw=off aufrufen. Das entfernt nur diesen Worker und die `jr-`-Speicher.
- DevTools → Application → Service Workers → „Unregister“, danach Application → Storage → „Clear site data“. Achtung: Das löscht auch Rekorde und Einstellungen dieser Adresse.
- `chrome://serviceworker-internals` → beim Eintrag `127.0.0.1:4173/skate-3d/` auf „Unregister“.

**Falle beim Entwickeln.** Nach jeder Änderung an einer Spieldatei muss `node skate-3d/tools/pwa/precache.mjs` laufen. Sonst bekommt ein Browser mit Worker die alte Fassung aus dem Speicher. Der Test `pwa-precache.test.mjs` schlägt fehl, solange die Liste veraltet ist. Mess- und Testwerkzeuge (Playwright, Puppeteer) schalten den Worker ab; mit `?sw=on` lässt er sich dort erzwingen.

**Rechtsseiten.** Die Texte stehen in `skate-3d/i18n/legal*.de.mjs`. Nach einer Änderung bauen `node skate-3d/tools/legal/build.mjs` die HTML-Seiten neu. `node skate-3d/tools/legal/check.mjs` ist die Freigabe-Prüfung: Sie listet jede fehlende Angabe und endet mit Fehler, solange eine fehlt. Bilder: `bilder/<größe>-impressum.png`, `bilder/<größe>-datenschutz.png`.

## Diese Angaben musst du liefern (14 Stellen)

Die Liste stammt aus `check.mjs`. Ich habe nichts eingetragen und nichts aus Git oder anderen Dateien übernommen.

**Impressum (`impressum.html`)**

1. Vor- und Nachname
2. Straße und Hausnummer
3. Postleitzahl und Ort
4. E-Mail-Adresse
5. Weiterer Kontaktweg, falls gewünscht oder nötig (zum Beispiel Telefon)
6. Name und Anschrift der verantwortlichen Person, falls diese Angabe nötig ist (bitte klären)
7. Datum der Veröffentlichung

**Datenschutz (`datenschutz.html`)**

8. Name und Anschrift des Verantwortlichen
9. E-Mail-Adresse
10. Angaben zum Hosting bei GitHub Pages: Rechtsgrundlage, Speicherdauer bei GitHub, Grundlage der Übermittlung in die USA
11. Rechtsgrundlage der Speicherung im Browser (Local Storage)
12. Eigene Datenschutzerklärung für die anderen Seiten (2D-Klassiker, Training, Shared Board), die Supabase, Google Fonts, jsDelivr und cdnjs laden, oder ein Hinweis darauf
13. Name und Anschrift der zuständigen Aufsichtsbehörde
14. Datum der Veröffentlichung

Das Gerüst ist keine Rechtsberatung. Bitte lass die fertigen Texte prüfen.

## Was der Datenschutztext sagt, und wie es geprüft ist

- Das Spiel speichert nur im Local Storage: 7 Einträge schreibt es, 3 ältere liest es nur. Der Test vergleicht die Liste mit den Schlüsseln im Code und prüft, dass nur die bekannten Module schreiben.
- Die Spielmodule enthalten kein `fetch`, kein XHR, kein `sendBeacon`, keinen WebSocket, keine Cookies, kein `sessionStorage`, keine IndexedDB und kein Supabase (Test über alle Module außer Texten und `vendor/`).
- Der Offline-Speicher (`jr-…`) enthält nur Spieldateien.
- TEILEN geht über die Teilen-Funktion des Geräts.
- Die anderen Seiten der Domain laden Supabase und weitere Dienste. Das steht offen im Text; ihre Erklärung ist Platzhalter 12.

## Abweichungen

- **Worker in Messwerkzeugen aus:** Unter Playwright und Puppeteer (`navigator.webdriver`) registriert sich der Worker nicht, außer mit `?sw=on`. So können alte Speicher Suiten, Audit und Perf nicht täuschen. Die PWA-Suite schaltet ihn ausdrücklich ein.
- **Karte scrollt mit Hinweis:** Bei 390×844 macht die Ergebniskarte dem Hinweis Platz und scrollt dann um etwa 70 px; NOCHMAL bleibt oben sichtbar. Das passiert nur, solange eine neue Fassung wartet. Das Audit erlaubt es nur in diesem Zustand; sonst gilt weiter: keine Kartenscrolls bei 390×844.
- **Links doppelt im Code:** Impressum und Datenschutz stehen auf großen Fenstern in der Fußzeile, sonst am Ende der Startbildschirm-Links. Im HTML gibt es sie zweimal; CSS zeigt je Größe eine Stelle.
- **Texte vorgeladen:** Auch `i18n/legal*.de.mjs` liegt im Offline-Speicher, obwohl das Spiel sie zur Laufzeit nicht braucht (wenige KB).

## Fragen an dich

1. Brauchst du ein Impressum (§ 5 DDG / § 18 MStV)? Die Landesmedienanstalt Niedersachsen legt die Ausnahme für rein private Seiten eng aus und rät im Zweifel dazu. Welche Aufsichtsbehörde ist für dich zuständig?
2. Welche Rechtsgrundlagen nennst du für das Hosting und den Local Storage? Laut Bericht (Abschnitt 7) braucht ein Speicher, den der Spieler selbst auslöst, kein Banner, gehört aber in die Erklärung.
3. Sollen 2D-Klassiker, Training und Shared Board eine eigene Erklärung bekommen, oder reicht ein Hinweis?
4. Soll das alte Wurzel-`manifest.json` des 2D-Spiels bleiben? Der Bericht rät, es zurückzuziehen; ich habe es nicht angefasst.
5. Sollen die Lizenztexte (`vendor/*.txt`) auch offline verfügbar sein? Bisher sind sie nur online erreichbar.

## Abnahme-Zahlen

- Node-Tests: 556/556 grün.
- Browser-Suiten side, angel, ui, audio, homepage, meta und die neue pwa grün.
- UI-Audit: „Alle Regeln erfüllt.“ in desk, land, phone und small, mit den neuen Zuständen `card-update`, `intro-update`, `impressum` und `datenschutz`. Kleinste Schrift 12 px, niedrigster Kontrast 4,80 (land, wie vorher), sonst ≥ 5,53.
- Perf (Fahrt, desk/land/phone × 1/4), alles im Budget: ≤ 29 Draw-Calls, ≤ 10,7k Dreiecke, 0 Shader-Links, CPU p95 ≤ 3,6 ms bei ×4. Die 3,6 ms bei land ×4 maß bei einer Wiederholung 1,3 ms. Ergebnis: `perf-fahrt.md`.

## Was nicht geprüft ist

- Nur in Chromium ohne Fenster getestet; nicht in Safari, Firefox oder auf echten Geräten. Gerade iOS geht erst unter https auf wiegero.com.
- Der laufende Server auf 4173 liefert `.webmanifest` bis zu seinem Neustart als `application/octet-stream` (er läuft noch mit der alten Typen-Liste, und ich beende ihn nicht). Ob Chrome das Manifest dort annimmt, habe ich nicht geprüft. Nach einem Neustart von `serve.mjs` stimmt der Typ; GitHub Pages liefert den richtigen Typ.

## Quellen

Bericht `berichte/plattform-audio-leaderboard-recht.md`, Abschnitte 4 (PWA) und 7 (Recht): MDN „Using Service Workers“, MDN CacheStorage, web.dev „Service worker lifecycle“, GitHub-Pages-Grenzen, WebKit ITP, § 25 TDDDG, DSK OH Digitale Dienste, Art. 4 und 13 DSGVO, § 5 DDG und der NLM-Leitfaden Impressumspflicht 2024.

## Belege

- `bilder/`: Rechtsseiten, Hinweis auf Start und Karte in desk/land/phone, Offline-Start/-Lauf/-Engel, Hinweis aus dem echten Update.
- `perf-fahrt.md`.
