// Texts of the guided first run "Erste Line" (spec 10) and the pause countdown.
// Key placeholders {push}, {brake}, {jump}, {flip}, {grab} become the current keys or touch buttons.
export const TUTORIAL = {
  name: "ERSTE LINE",
  count: "{index}/{total}",
  skip: "ÜBERSPRINGEN",
  skipLabel: "Erste Line überspringen und frei fahren",
  progress: "Erste Line: {value} Prozent",
  lessons: {
    jump: {
      title: "SPRINGEN",
      text: "Kurz vor der Kante {jump} drücken.",
    },
    push: {
      title: "PUSHEN",
      text: "Orange Pfeile: {push} halten, an der Kante springen.",
    },
    brake: {
      title: "BREMSEN",
      text: "Blaue Steine: {brake} halten, von Stein zu Stein springen.",
    },
    grind: {
      title: "GRINDEN",
      text: "Auf der Rail landen, vor ihrem Ende {jump}.",
    },
    flip: {
      title: "FLIP",
      text: "In der Luft {flip} halten, vor dem Landen loslassen.",
    },
    line: {
      title: "ALLES ZUSAMMEN",
      text: "Pushen, bremsen, grinden: lies die Strecke.",
    },
  },
  retry: "NOCHMAL: {title}",
  retryClean: "NOCHMAL: Flip halten, loslassen, sauber landen.",
  doneLabel: "Erste Line geschafft",
  doneEyebrow: "ERSTE LINE GESCHAFFT",
  doneTitle: "BEREIT.",
  doneText:
    "Ab jetzt zählt jeder Lauf für deine Bestenliste. Die Erste Line findest du jederzeit im Menü.",
  doneStart: "LOSFAHREN",
  doneMenu: "MENÜ",
};

export const COUNTDOWN = {
  label: "Weiter in",
  live: "Weiter in {value}",
};
