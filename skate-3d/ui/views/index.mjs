// Builds the large blocks that used to sit in index.html (phase 4): in-game display, touch
// buttons, pause, help, boards and settings dialogs, result card, tutorial and countdown. Runs
// before applyStrings() fills the texts.
import { buildCardView } from "./card-view.mjs";
import { buildDialogViews } from "./dialog-view.mjs";
import { buildHudView } from "./hud-view.mjs";
import { buildSettingsView } from "./settings-view.mjs";
import { buildTouchView } from "./touch-view.mjs";
import { buildTutorialView } from "./tutorial-view.mjs";

export function buildViews(root = document.querySelector("main")) {
  if (document.getElementById("hud")) return;
  buildHudView(root);
  buildDialogViews(root);
  buildSettingsView(root);
  buildCardView(root);
  buildTouchView(root);
  buildTutorialView(root);
}
