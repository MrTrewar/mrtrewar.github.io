// Text of the "Steuerung & Boards" dialog. Terms are line segments around <br>.
export const HELP = {
  eyebrow: "KENNE DEINE LINE.",
  title: ["STEUERUNG", "& BOARDS."],
  closeLabel: "Hilfe schließen",
  intro:
    "Automatisch vorwärts. Absprung, Flugweite und Landefläche bestimmst du.",
  controlsTitle: "01 / DIE STEUERUNG",
  controls: [
    {
      term: ["A / D", "Links / Rechts"],
      text: "Taste oder Touch-Pfeil halten: Skater direkt bewegen, auch in der Luft und auf Rails. Loslassen stoppt den Versatz, nicht die automatische Fahrt. Kein Spurwechsel und keine Rückzentrierung.",
    },
    {
      term: ["SPACE / Pfeil hoch", "Touch: TRICK"],
      text: "Springen mit einem zufälligen Trick: alle 19 Varianten, davon 10 Specials. Kein normaler Sprung, keine direkte Trick-Wiederholung. Specials brauchen keine zusätzliche Taste.",
    },
    {
      term: ["SHIFT + SPACE", "Touch: PRO"],
      text: "Optional nur Specials wählen, auch mit SHIFT + Pfeil hoch. Zum Beispiel 900, McTwist, Superman oder Christ Air. Pro-Tricks brauchen 0,94 Sekunden Flugzeit; eine zu frühe Landung verliert die offene Combo.",
    },
    {
      term: ["E", "Touch: LAND"],
      text: "Optionaler PERFECT-Bonus: einmal pro Sprung innerhalb der letzten 0,16 Sekunden vor dem Aufsetzen drücken und kontrolliert, nicht direkt an der Kante landen. +80 Grundpunkte. Normale Landungen brauchen keine Taste.",
    },
    {
      term: ["P / ESC", "Button: PAUSE"],
      text: "Pausieren und weiterfahren. Auch Tabwechsel oder Fokusverlust pausiert. Neustart ausschließlich per Button im Pause- oder Endmenü. R startet niemals neu.",
    },
    {
      term: ["Button: SOUND"],
      text: "Sprünge, Grinds und Explosionen ein- oder ausschalten. Sound ist zunächst aus.",
    },
  ],
  courseTitle: "02 / DIE STRECKE LESEN",
  course: [
    {
      term: ["Kurzes Ziel"],
      text: "Gelbe Streifen markieren kurze Plattformen. Früher abspringen oder mit A / Links die Flugweite verkürzen. Ein später Sprung kann über das Ziel hinausgehen.",
    },
    {
      term: ["Weiter Transfer"],
      text: "Später abspringen und bei Bedarf mit D / Rechts die Weite verlängern. Nicht jede Lücke lässt sich mit demselben Timing springen. Es gibt keinen unsichtbaren Boden.",
    },
    {
      term: ["Rails & Routen"],
      text: "Von oben auf einer Rail landen, dann grindest du automatisch mit Funken. Absprung und Flugweite entscheiden zwischen unterer Plattform und oberer Rail. Du balancierst automatisch, musst aber rechtzeitig wieder abspringen. Rote City-Lichter markieren Kanten, nicht die Lücken dazwischen.",
    },
    {
      term: ["Tempo & Sicht"],
      text: "Automatisch von rund 31 auf 130 km/h in etwa 18 Sekunden. Die Kamera zeigt mehr Strecke voraus und zoomt mit dem Tempo heraus. A / D bleibt direkt, die Kamera zieht dich nicht zur Mitte zurück.",
    },
    {
      term: ["Combo sichern"],
      text: "Flips und Grabs: 100 Grundpunkte, Specials: 220. Tricks und Grinds sammeln eine offene Combo bis ×8. Zum Sichern 0,65 Sekunden ruhig auf einer Plattform ausrollen. Ein Sturz verliert nur die offene Combo.",
    },
    {
      term: ["Drei Welten"],
      text: "Dschungel ab Start, Neonstadt ab 3.000 und Pyramiden ab 10.000 gesicherten Punkten. Die Anzeige zählt erst fehlende Punkte, dann die Sekunden bis zum Wechsel. Mindestens 3 Sekunden Countdown; die Neonstadt bleibt mindestens 8 Sekunden. Pause hält den Countdown an. Nach Ägypten geht der Run endlos weiter.",
    },
  ],
  boardsTitle: "03 / DEINE BOARDS",
  boardsIntro:
    "ORIGINAL ist sofort verfügbar. Weitere Farben schaltest du mit diesen Challenges frei. Jede Anforderung gilt innerhalb eines einzigen Runs, nicht über mehrere Runs verteilt.",
  boardsOutro:
    "Die Freischaltung erfolgt am Run-Ende. Danach kannst du die Farbe hier auswählen. Alle Boards sind rein kosmetisch: gleiches Tempo, gleiche Sprungweite, gleiche Punkte.",
  recordsTitle: "04 / REKORDE & TAGESLINE",
  recordsDaily:
    "Endlos hat pro Run eine neue Strecke. Die Tagesline bleibt am selben UTC-Tag gleich; dein bester abgeschlossener Tages-Run erscheint beim nächsten Versuch als Ghost.",
  recordsLocal:
    "Am Run-Ende kannst du deinen Namen eintragen. Die tatsächlich erreichte Punktzahl wird unverändert übernommen. Beide Modi haben getrennte lokale Top 5. Rekorde, Ghost und Boards bleiben nur in diesem Browser gespeichert, sofern Browser-Speicher erlaubt ist. Kein globales Leaderboard.",
  close: "ZURÜCK ZUM MENÜ",
};
