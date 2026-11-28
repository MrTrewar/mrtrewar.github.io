// Impressum of Jungle Ride (built into skate-3d/impressum.html by tools/legal/build.mjs). Marks as
// in i18n/legal.de.mjs: [[…]] is an entry only the operator can make; nothing here is invented.
// Block kinds: { p: text }, { list: [text] }.
export const IMPRINT = {
  file: "impressum.html",
  title: "Impressum",
  lead: "Wer hinter Jungle Ride auf wiegero.com steht und wie du ihn erreichst.",
  sections: [
    {
      heading: "Anbieter",
      blocks: [
        { p: "[[Vor- und Nachname]]" },
        { p: "[[Straße und Hausnummer]]" },
        { p: "[[Postleitzahl und Ort]]" },
      ],
    },
    {
      heading: "Kontakt",
      blocks: [
        { p: "E-Mail: [[E-Mail-Adresse]]" },
        {
          p: "[[Weiterer Kontaktweg, falls gewünscht oder nötig (zum Beispiel Telefon)]]",
        },
      ],
    },
    {
      heading: "Verantwortlich für den Inhalt",
      blocks: [
        {
          p: "[[Name und Anschrift der verantwortlichen Person, falls eine solche Angabe nötig ist – vom Betreiber zu klären]]",
        },
      ],
    },
    {
      heading: "Über dieses Spiel",
      blocks: [
        {
          p: "Jungle Ride ist ein Skate-Spiel, das im Browser läuft. Es zeigt keine Werbung, hat keine Konten und keine Bezahlinhalte.",
        },
      ],
    },
    {
      heading: "Programme und Schriften",
      blocks: [
        { p: "Das Spiel nutzt fremde Bausteine unter freien Lizenzen:" },
        {
          list: [
            "three.js r180 (MIT-Lizenz) für die 3D-Darstellung",
            "ZzFX 1.4.0 von Frank Force (MIT-Lizenz) für die Klänge",
            "Schriften Sofia Sans Extra Condensed und JetBrains Mono (SIL Open Font License 1.1)",
          ],
        },
        {
          p: "Die Lizenztexte liegen im Ordner `vendor/` des Spiels.",
        },
      ],
    },
  ],
};
