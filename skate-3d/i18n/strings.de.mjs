// All user-facing German text of Jungle Ride. Placeholders: {name}.
// Pure symbols (arrows, ×, II) stay in the markup. Title, meta description and
// the <noscript> notice stay in index.html because they must work without JavaScript.
import { ANGEL } from "./angel.de.mjs";
import { DEATH, RESULT } from "./card.de.mjs";
import { HELP } from "./help.de.mjs";
import { CUES, HUD, KEYS, LAYOUT, TOUCH } from "./hud.de.mjs";
import { TRICKS } from "./tricks.de.mjs";

const deepFreeze = (value) => {
  if (value && typeof value === "object")
    Object.values(value).forEach(deepFreeze);
  return Object.freeze(value);
};

export const STRINGS = deepFreeze({
  page: {
    canvasLabel:
      "3D-Skate-Strecke in Seitenansicht durch tropische Dschungelruinen",
    homeLabel: "Zur Website",
    brandIcon: "J/",
    brandSegments: ["", " JUNGLE RIDE ", ""],
    edition: "PIXEL / 3D",
    footerLeftSegments: ["", " WELCOME TO THE JUNGLE"],
    footerRightSegments: ["SKATE. EXPLORE. REPEAT. ", ""],
    footerCount: "01 / ∞",
  },
  toolbar: {
    soundOn: "SOUND AN",
    soundOff: "SOUND AUS",
    soundTitle: "Sound umschalten",
    pauseSegments: ["PAUSE ", ""],
    pauseRunning: "PAUSE II",
    pauseTitle: "Pause (P oder Escape)",
  },
  intro: {
    eyebrowSegments: ["", " SIDE SCROLL / JUNGLE RIDE 04"],
    titleSegments: ["INTO THE", "", ""],
    titleAccent: "JUNGLE.",
    copy: [
      "Dein Board. Dein Rhythmus. Dein Run.",
      "Spring über Schluchten, lande auf Plattformen",
      " und erreiche Neonstadt und Pharaonentempel.",
    ],
    modeGroup: "Spielmodus",
    endlessSegments: ["ENDLOS ", ""],
    endlessHint: "FINDE DEINE LINE",
    dailySegments: ["TAGESLINE ", ""],
    dailyHint: "DEIN REKORD-GHOST",
    endlessInfo:
      "Orange Pfeile: ohne Pushen zu weit. Blaue Steine: ohne Bremsen zu weit. Tricks geben Tempo.",
    dailyInfo: "Tagesline {day} (UTC). Gleicher Kurs. Dein Rekord als Ghost.",
    loading: "STRECKE WIRD GELADEN",
    ready: "RUN STARTEN",
    bestSegments: ["DEIN REKORD", ""],
    // Start-screen quick help (three lines per device); [key] is drawn as a key cap.
    quickLabel: "Kurzanleitung",
    quickKeys: [
      "[A] [D] bewegen, auch in der Luft · Pfeile: [D] · Steine: [A]",
      "[SPACE] springt · halten = Spin · auf Rail landen = Grind",
      "Luft: [W] Flip / [S] Grab halten, vor dem Landen loslassen",
    ],
    quickTouch: [
      "[←] [→] bewegen, auch in der Luft",
      "[SPRUNG] springt · halten = Spin · Rail = Grind",
      "Luft: [FLIP] / [GRAB] halten, vor dem Landen loslassen",
    ],
    extrasLabel: "Spielhilfe und weitere Projekte",
    helpToggle: "STEUERUNG & BOARDS",
    classic: "2D-KLASSIKER",
    training: "TRAINING",
    sharedBoard: "SHARED BOARD",
    loadStatus: "3D-Modell und Dschungel werden vorbereitet ...",
    loadReady: "BEREIT FÜR DEINE ERSTE LINE.",
  },
  hud: HUD,
  cues: CUES,
  keys: KEYS,
  layout: LAYOUT,
  callouts: {
    quality: "{quality} +{points}",
    banked: "GESICHERT +{points}",
    stage: "ETAPPE {stage} +{points}",
  },
  pause: {
    label: "Spiel pausiert",
    eyebrow: "EINMAL DURCHATMEN",
    title: "PAUSE.",
    text: "Deine Line wartet auf dich.",
    resumeSegments: ["WEITERFAHREN ", ""],
    restart: "NEUEN RUN STARTEN",
    menu: "MODUS & BOARDS",
  },
  result: RESULT,
  error: {
    eyebrow: "START NICHT MÖGLICH",
    title: "KURZER STOPP.",
    reload: "ERNEUT LADEN",
    classic: "ZUM 2D-SPIEL",
    loadFailed:
      "Die 3D-Version konnte nicht geladen werden. Öffne sie über die lokale Vorschau oder einen Webserver und verwende einen Browser mit WebGL 2.",
  },
  touch: TOUCH,
  boards: {
    original: "ORIGINAL",
    unlocked: "FREIGESCHALTET",
    locked: "NOCH GESPERRT",
    status: "Aktives Board: {name}. Gleiche Fahrwerte bei jeder Farbe.",
    optionsLabel: "Freigeschaltete Boardfarben",
    challenges: {
      rails: "3 Rails in einem Run",
      perfect: "5 perfekte Landungen",
      risky: "3 Specials landen",
    },
  },
  deathTips: DEATH,
  // Kept for sim/run.mjs (run.deathReason); the card shows deathTips with the current keys.
  death: {
    gap: "In die Schlucht gestürzt. Vor dem Absprung mit D pushen oder mit A bremsen, in der Luft mit A/D nachkorrigieren.",
  },
  help: HELP,
  tricks: TRICKS,
  angel: ANGEL,
});
