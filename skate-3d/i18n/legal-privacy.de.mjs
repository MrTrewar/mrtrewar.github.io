// Datenschutz of Jungle Ride (built into skate-3d/datenschutz.html by tools/legal/build.mjs).
// Describes what the code does (checked by tools/legal-pages.test.mjs: the storage list against
// the keys in the code, no network calls, cookies or other storage in the game modules). Marks as
// in i18n/legal.de.mjs. Block kinds: { p: text }, { list: [text] }, { storage: STORAGE }.
// Sources of the frame: berichte/plattform-audio-leaderboard-recht.md, section 7.
import { STORAGE } from "./legal-storage.de.mjs";

export const PRIVACY = {
  file: "datenschutz.html",
  title: "Datenschutz",
  lead: "Kurz gesagt: Jungle Ride speichert Rekorde, Einstellungen und Fortschritt nur in deinem Browser. Es gibt keine Konten, keine Cookies, keine Nutzungsstatistik, und das Spiel schickt nichts an einen Server. Diese Erklärung gilt nur für Jungle Ride unter wiegero.com/skate-3d/.",
  sections: [
    {
      heading: "Verantwortlich",
      blocks: [
        { p: "[[Name und Anschrift des Verantwortlichen]]" },
        { p: "E-Mail: [[E-Mail-Adresse]]" },
      ],
    },
    {
      heading: "Aufruf der Seite (GitHub Pages)",
      blocks: [
        {
          p: "Die Seite wird von GitHub Pages ausgeliefert, einem Dienst der GitHub, Inc. in den USA. Beim Aufruf erhält GitHub technisch bedingt deine IP-Adresse; nach eigener Angabe protokolliert GitHub die IP-Adressen der Besucher aus Sicherheitsgründen.",
        },
        {
          p: "Rechtsgrundlage, Speicherdauer bei GitHub und Grundlage der Übermittlung in die USA: [[Angaben zum Hosting prüfen und eintragen]]",
        },
      ],
    },
    {
      heading: "Was das Spiel aus dem Netz lädt",
      blocks: [
        {
          p: "Nur seine eigenen Dateien von wiegero.com: Programm, Schriften, Bilder, Figur und Icons. Es bindet keine Dienste Dritter ein, also keine fremden Schriften, keine Werbung, keine Statistik und keine sozialen Netzwerke. Nach dem ersten Laden fragt dein Browser gelegentlich bei wiegero.com nach, ob es eine neue Fassung des Spiels gibt.",
        },
      ],
    },
    {
      heading: "Gespeichert in deinem Browser",
      blocks: [
        {
          p: "Damit Rekorde, Einstellungen und Fortschritt beim nächsten Besuch noch da sind, legt das Spiel diese Einträge im lokalen Speicher deines Browsers (Local Storage) an, jeweils erst, wenn du die Funktion nutzt:",
        },
        { storage: STORAGE },
        {
          p: "Die Einträge verlassen dein Gerät nicht. Du löschst sie, indem du in deinem Browser die Websitedaten von wiegero.com löschst; dann sind auch Rekorde und Fortschritt weg. Safari löscht sie von selbst nach sieben Tagen, an denen du Safari nutzt, ohne die Seite zu besuchen; die App auf dem Home-Bildschirm ist davon ausgenommen.",
        },
        {
          p: "Rechtsgrundlage: [[Rechtsgrundlage der Speicherung im Browser prüfen und eintragen]]",
        },
      ],
    },
    {
      heading: "Offline-Speicher",
      blocks: [
        {
          p: "Damit das Spiel nach dem ersten Laden auch ohne Netz startet, legt dein Browser über einen Service Worker die Dateien des Spiels in einem eigenen Speicher ab (Cache Storage, Name beginnt mit `jr-`). Darin stehen nur die Dateien des Spiels, keine Angaben über dich. Eine neue Fassung lädt der Browser im Hintergrund; das Spiel bietet dann auf dem Startbildschirm und der Ergebniskarte „NEU LADEN“ an. Auch dieser Speicher verschwindet, wenn du die Websitedaten von wiegero.com löschst.",
        },
      ],
    },
    {
      heading: "Teilen",
      blocks: [
        {
          p: "TEILEN auf der Ergebniskarte übergibt eine Bildkarte und einen kurzen Text (Modus und Tag, Distanz, Etappe, beste Combo, Punkte auf der Bildkarte, Link zum Spiel) an die Teilen-Funktion deines Geräts oder kopiert den Text in die Zwischenablage. Dein Name steht nicht darauf. Das Spiel selbst sendet dabei nichts; wohin du teilst, entscheidest du, und dort gelten die Regeln der jeweiligen App.",
        },
      ],
    },
    {
      heading: "Was es nicht gibt",
      blocks: [
        {
          list: [
            "keine Konten und keine Anmeldung",
            "keine Cookies und keine dauerhafte Kennung deines Geräts",
            "keine Nutzungsstatistik, keine Analyse, keine Werbung",
            "keine weltweite Rangliste: die Bestenliste gilt nur in deinem Browser",
          ],
        },
      ],
    },
    {
      heading: "Andere Seiten auf wiegero.com",
      blocks: [
        {
          p: "Die Links 2D-KLASSIKER, TRAINING und SHARED BOARD auf dem Startbildschirm führen zu anderen Teilen von wiegero.com. Diese laden Dienste Dritter (unter anderem die Datenbank Supabase, Schriften von Google Fonts und Programmbibliotheken über jsDelivr und cdnjs) und fallen nicht unter diese Erklärung: [[eigene Datenschutzerklärung für diese Seiten oder einen Hinweis darauf eintragen]]",
        },
      ],
    },
    {
      heading: "Deine Rechte",
      blocks: [
        {
          p: "Nach der Datenschutz-Grundverordnung hast du das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15 bis 21 DSGVO) und das Recht, dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO).",
        },
        {
          p: "Zuständige Aufsichtsbehörde: [[Name und Anschrift der Behörde]]",
        },
      ],
    },
  ],
};
