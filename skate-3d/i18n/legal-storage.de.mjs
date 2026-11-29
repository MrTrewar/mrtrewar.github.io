// Every entry Jungle Ride keeps in the browser's Local Storage, for the Datenschutz page. The keys
// must equal the ones in the code (tools/legal-pages.test.mjs imports the constants and compares).
// key: name in the storage (<Bereich> = endless, daily:<day>:<course> or assist:…);
// purpose: what is in it; when: when the game writes it; readOnly: only read, never written.
export const STORAGE = [
  {
    key: "jungle-ride:ride-v5:settings",
    purpose:
      "Einstellungen: Ton an oder aus, Lautstärke von Effekten und Musik, Vibration, reduzierte Bewegung, Assist.",
    when: "wenn du eine Einstellung änderst",
  },
  {
    key: "jungle-ride:ride-v5:keys",
    purpose: "Deine eigene Tastenbelegung.",
    when: "wenn du eine Taste neu belegst",
  },
  {
    key: "jungle-ride:ride-v5:tutorial",
    purpose: "Dass du die „Erste Line“ gefahren oder übersprungen hast.",
    when: "nach der Ersten Line",
  },
  {
    key: "jungle-ride:ride-v5:missions",
    purpose:
      "Missionsfortschritt, Sponsor-Level und deine Wahl von Board, Rollenspur und Startwelt.",
    when: "nach jedem Lauf und wenn du etwas wählst",
  },
  {
    key: "jungle-ride:ride-v5:gap-rule-2:ghost",
    purpose:
      "Dein bester Versuch der Tagesline (Tag, Kurs, Punkte, Distanz und deine Tastendrücke), damit er als Schatten mitfährt.",
    when: "nach einem besseren Versuch in der Tagesline",
  },
  {
    key: "jungle-ride-3d-ride-v5-angel-v1:<Bereich>",
    purpose:
      "Bestenliste dieses Browsers: bis zu fünf Einträge mit dem Namen, den du eingibst, Punkten (gesamt, Skate, Engel) und Distanz; je ein Eintrag für Endlos, für jeden Tag der Tagesline und für Assist-Läufe.",
    when: "wenn du auf der Ergebniskarte einen Namen speicherst",
  },
  {
    key: "jungle-ride:hint:landscape",
    purpose: "Dass der Hinweis aufs Querformat einmal gezeigt wurde.",
    when: "beim ersten Lauf im Hochformat",
  },
  {
    key: "jungle-ride-3d-ride-v5:<Bereich>",
    purpose: "Bestenliste einer älteren Fassung; wird übernommen.",
    readOnly: true,
  },
  {
    key: "jungle-ride:ride-v5:progress",
    purpose: "Freigeschaltete Board-Farben einer älteren Fassung; werden einmal übernommen.",
    readOnly: true,
  },
  {
    key: "jungle-ride:side-jungle-v4:progress",
    purpose: "Freigeschaltete Board-Farben einer noch älteren Fassung; werden einmal übernommen.",
    readOnly: true,
  },
];

// Labels of the list on the page.
export const STORAGE_LABELS = {
  when: "Angelegt: ",
  readOnly: "Nur gelesen, das Spiel schreibt diesen Eintrag nicht mehr.",
};
