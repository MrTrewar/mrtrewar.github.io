// Builds the large blocks that used to sit in index.html (phase 4): in-game display, touch
// buttons, pause and help dialogs, result card. Runs before applyStrings() fills the texts.
import { buildCardView } from "./card-view.mjs";
import { buildDialogViews } from "./dialog-view.mjs";
import { buildHudView } from "./hud-view.mjs";
import { buildTouchView } from "./touch-view.mjs";

export function buildViews(root = document.querySelector("main")) {
  if (document.getElementById("hud")) return;
  buildHudView(root);
  buildDialogViews(root);
  buildCardView(root);
  buildTouchView(root);
}
