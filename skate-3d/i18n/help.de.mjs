// Text of the "Steuerung & Boards" dialog. Terms are line segments around <br>.
export const HELP = {
  eyebrow: "KENNE DEINE LINE.",
  title: ["STEUERUNG", "& BOARDS."],
  closeLabel: "Hilfe schließen",
  intro:
    "Automatisch vorwärts. Mit A/D fährst du im Bild nach vorn und zurück, auch in der Luft. Tempo, Absprung und jeden Trick steuerst du: halten baut auf, loslassen fängt.",
  controlsTitle: "01 / DIE STEUERUNG",
  controls: [
    {
      term: ["D / Pfeil rechts", "Touch: →"],
      text: "Nach vorn und pushen: halten bewegt dich sofort im Bild nach rechts, bis 45 % über das Grundtempo, loslassen rollt aus und die Kamera holt dich zurück. In der Luft: streckt den Sprung um bis zu 15 % (solange du hältst). Auf einer Rail: Nosegrind. Mit Flip: Pop Shuvit, mit Grab: Nosegrab.",
    },
    {
      term: ["A / Pfeil links", "Touch: ←"],
      text: "Zurück und bremsen: halten bewegt dich im Bild nach links, bis 50 % unter das Grundtempo, und verbraucht den Trick-Schub. In der Luft: kürzt den Sprung um bis zu 15 %. Auf einer Rail: 5-0. Mit Flip: Heelflip, mit Grab: Melon.",
    },
    {
      term: ["SPACE", "Touch: SPRUNG"],
      text: "Springen. In der Luft weiter halten: Spin. Loslassen rastet auf die nächste halbe Drehung ein; eine ungerade Zahl landet switch.",
    },
    {
      term: ["W / Pfeil hoch", "Touch: FLIP"],
      text: "Tippen: ein Flip. Halten dreht weiter; beim Loslassen dreht das Board über die Hälfte zum nächsten ganzen Flip, sonst zurück.",
    },
    {
      term: ["S / Pfeil runter", "Touch: GRAB"],
      text: "Grab halten, ab 0,25 Sekunden gibt es Punkte. Auf einer Rail gehalten: Boardslide. Flip und Grab nur nacheinander, ein Spin geht mit beiden.",
    },
    {
      term: ["Landen"],
      text: "Vor dem Aufsetzen loslassen. Zuletzt in den letzten 0,2 Sekunden losgelassen: PERFECT. Noch gehalten oder schief: BAIL. Ein Bail bremst und kostet die offene Combo, der Run geht weiter.",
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
      term: ["Push-Lücke"],
      text: "Orange Pfeile am Ende einer Plattform: Die Lücke dahinter ist ohne Pushen zu weit. Vorher pushen halten und spät abspringen. Es gibt keinen unsichtbaren Boden.",
    },
    {
      term: ["Bremssteine"],
      text: "Blaue Steine und ein kurzes blaues Ziel: Ungebremst fliegst du darüber. Vor dem ersten Stein bremsen halten und gebremst von Stein zu Stein springen.",
    },
    {
      term: ["Kurzes Ziel"],
      text: "Gelbe Streifen markieren kurze Plattformen ohne Pflicht-Eingabe. Früher abspringen; ein später Sprung geht über das Ziel hinaus.",
    },
    {
      term: ["Rails & Routen"],
      text: "Von oben auf einer Rail landen, dann grindest du automatisch mit Funken: 100 Punkte zum Einstieg und 70 pro Sekunde, die obere Rail das 1,5-Fache. Vor dem Ende rechtzeitig abspringen, ein Trick beim Absprung hängt an die Combo an.",
    },
    {
      term: ["Tempo & Etappen"],
      text: "Alle 520 Meter beginnt eine Etappe mit höherem Grundtempo, von 47 bis 68 km/h, und die Landeflächen werden kürzer. FLOW und FIRE legen 5 und 10 % drauf. Jeder gelandete Trick gibt Schub (PERFECT 8 %, sauber 5 %, SKETCHY 2 %, höchstens 8 %), der langsam abklingt; ohne Tricks fällst du aufs Grundtempo zurück.",
    },
    {
      term: ["Combo & Flow"],
      text: "Jeder Trick und jeder Grind ist ein Glied, bis ×12. Wiederholte Tricks zählen weniger. 1,0 Sekunden nach einer Landung ohne neuen Trick wird die Combo gesichert. Saubere Landungen füllen die Flow-Leiste, sie leert sich um 5 pro Sekunde; voll gibt es 8 Sekunden SPECIAL mit Specials und doppelten Punkten.",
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
