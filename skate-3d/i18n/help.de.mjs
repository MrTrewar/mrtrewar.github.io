// Text of the help dialog (one screen, spec 10) and the boards dialog. Key caps come from the
// current bindings: `actions` lists the game actions whose keys (or touch buttons) are shown.
export const HELP = {
  eyebrow: "KENNE DEINE LINE.",
  title: "STEUERUNG.",
  closeLabel: "Hilfe schließen",
  controlsTitle: "TASTEN",
  courseTitle: "STRECKE LESEN",
  controls: [
    {
      actions: ["brake", "push"],
      text: "zurück und bremsen, nach vorn und pushen, auch in der Luft",
    },
    { actions: ["jump"], text: "springen · in der Luft halten: Spin" },
    { actions: ["flip"], text: "Flip halten · loslassen fängt das Brett" },
    { actions: ["grab"], text: "Grab halten · auf der Rail: Boardslide" },
    { actions: ["pause"], text: "Pause · weiter nach 3-2-1" },
  ],
  landing:
    "Vor dem Aufsetzen loslassen: spät losgelassen PERFECT, noch gehalten BAIL.",
  course: [
    {
      term: "ORANGE PFEILE",
      text: "Die Lücke schaffst du nur mit Pushen.",
    },
    {
      term: "BLAUE STEINE",
      text: "Gebremst von Stein zu Stein springen.",
    },
    { term: "RAIL", text: "Von oben landen, vor dem Ende abspringen." },
    {
      term: "COMBO",
      text: "1 s nach der Landung gesichert. Volle Flow-Leiste: SPECIAL.",
    },
  ],
  close: "ZURÜCK",
};

export const BOARDS = {
  eyebrow: "DEINE BOARDS",
  title: "BOARDS.",
  closeLabel: "Boards schließen",
  intro:
    "Jeder fertige Missionssatz hebt dein Sponsor-Level und schaltet etwas frei. Alles fährt gleich.",
  close: "ZURÜCK",
};
