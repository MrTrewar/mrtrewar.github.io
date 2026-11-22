// All user-facing German text of Jungle Ride. Placeholders: {name}.
// Pure symbols (arrows, ×, II) stay in the markup. Title, meta description and
// the <noscript> notice stay in index.html because they must work without JavaScript.
import { ANGEL } from "./angel.de.mjs";
import { DEATH, RESULT } from "./card.de.mjs";
import { BOARDS, HELP } from "./help.de.mjs";
import { CUES, CUES_TOUCH, HUD, KEYS, LAYOUT, TOUCH } from "./hud.de.mjs";
import { SETTINGS } from "./settings.de.mjs";
import { TRICKS } from "./tricks.de.mjs";
import { COUNTDOWN, TUTORIAL } from "./tutorial.de.mjs";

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
    footerLeftSegments: ["", " WILLKOMMEN IM DSCHUNGEL"],
    footerRightSegments: ["FAHREN. ENTDECKEN. NOCHMAL. ", ""],
    footerCount: "01 / ∞",
  },
  toolbar: {
    settings: "EINSTELLUNGEN",
    settingsTitle: "Ton, Bewegung, Assist und Tasten",
    pauseSegments: ["PAUSE ", ""],
    pauseRunning: "PAUSE II",
    pauseTitle: "Pause (P oder Escape)",
  },
  intro: {
    eyebrowSegments: ["", " SEITENANSICHT / JUNGLE RIDE 04"],
    titleSegments: ["AB IN DEN", "", ""],
    titleAccent: "DSCHUNGEL.",
    copy: [
      "Dein Board. Dein Rhythmus. Deine Fahrt.",
      "Spring über Schluchten, lande auf Plattformen",
      " und erreiche Neonstadt und Pharaonentempel.",
    ],
    modeGroup: "Spielmodus",
    endlessSegments: ["ENDLOS ", ""],
    endlessHint: "FINDE DEINE LINE",
    dailySegments: ["TAGESLINE ", ""],
    dailyHint: "REKORD ALS SCHATTEN",
    endlessInfo:
      "Orange Pfeile: ohne Pushen zu weit. Blaue Steine: ohne Bremsen zu weit. Tricks geben Tempo.",
    dailyInfo:
      "Tagesline {day} (UTC). Gleicher Kurs. Dein Rekord fährt als Schatten mit.",
    loading: "STRECKE WIRD GELADEN",
    ready: "LOSFAHREN",
    readyTutorial: "ERSTE LINE STARTEN",
    bestSegments: ["DEIN REKORD", ""],
    // Start-screen quick help (three lines); {action} becomes the current key cap (keyboard) or
    // the touch button.
    quickLabel: "Kurzanleitung",
    quick: [
      "{brake} {push} bewegen, auch in der Luft · Pfeile: {push} · Steine: {brake}",
      "{jump} springt · halten = Spin · auf Rail landen = Grind",
      "Luft: {flip} Flip / {grab} Grab halten, vor dem Landen loslassen",
    ],
    quickTouch: [
      "{brake} {push} bewegen, auch in der Luft",
      "{jump} springt · halten = Spin · Rail = Grind",
      "Luft: {flip} / {grab} halten, vor dem Landen loslassen",
    ],
    extrasLabel: "Spielhilfe und weitere Projekte",
    helpToggle: "STEUERUNG",
    boardsToggle: "BOARDS",
    tutorialToggle: "ERSTE LINE",
    classic: "2D-KLASSIKER",
    training: "TRAINING",
    sharedBoard: "SHARED BOARD",
    loadStatus: "3D-Modell und Dschungel werden vorbereitet ...",
    loadReady: "BEREIT.",
  },
  hud: HUD,
  cues: CUES,
  cuesTouch: CUES_TOUCH,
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
    settings: "EINSTELLUNGEN",
    restart: "NEU STARTEN",
    skip: "ÜBERSPRINGEN",
    menu: "MENÜ",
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
    names: { rails: "FLUSS", perfect: "ABENDROT", risky: "BLÜTE" },
    challenges: {
      rails: "3 Rails in einem Lauf",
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
  boardsDialog: BOARDS,
  settings: SETTINGS,
  tutorial: TUTORIAL,
  countdown: COUNTDOWN,
  // Display names of the worlds (levels.mjs ids).
  worlds: {
    jungle: "DSCHUNGELRUINEN",
    city: "NEONVIERTEL",
    egypt: "PHARAONENDÜNEN",
  },
  tricks: TRICKS,
  angel: ANGEL,
});
