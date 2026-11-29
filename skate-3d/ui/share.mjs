// TEILEN on the result card (spec 12). When the card is filled, the run is summed up and its image
// card drawn ahead (ui/share-card.mjs), so the click can share at once: a browser allows a share
// only right after the gesture. The click walks the chain of meta/share.mjs and the card says which
// way was taken (`#share-status`, `data-route` for the tests). Nothing leaves the browser except
// through the share sheet or the clipboard the player picks.
import { $ } from "../app/dom.mjs";
import { session } from "../app/session.mjs";
import { dayOf } from "../meta/daily.mjs";
import {
  cardTexts,
  shareFileName,
  shareRun,
  shareSummary,
  shareText,
} from "../meta/share.mjs";
import { bestCombo } from "./best-combo.mjs";
import { t } from "./i18n.mjs";
import { renderShareCard } from "./share-card.mjs";

const prepared = { summary: null, file: null, round: 0, busy: false };

function showRoute(route) {
  const status = $("share-status");
  status.textContent = route ? t(`share.routes.${route}`) : "";
  if (route) status.dataset.route = route;
  else delete status.dataset.route;
}

// Called when the result card is filled. result: the booked result (score), run: the skate run.
export function prepareShare(result, run) {
  const summary = shareSummary({
    daily: Boolean(session.runDaily),
    day: session.runDaily?.day ?? dayOf(new Date()),
    distance: run.distance,
    stage: run.stage + 1,
    combo: bestCombo(),
    score: result.score,
  });
  const round = prepared.round + 1;
  Object.assign(prepared, { summary, file: null, round });
  $("share").disabled = false;
  showRoute(null);
  renderShareCard(cardTexts(summary))
    .then((blob) => {
      if (!blob || prepared.round !== round) return;
      prepared.file = new File([blob], shareFileName(summary), {
        type: "image/png",
      });
    })
    .catch(() => {});
}

// The click on TEILEN: the image when it is ready, else the text, else the clipboard.
export async function shareResult() {
  const { summary, file, round } = prepared;
  if (!summary || prepared.busy) return;
  prepared.busy = true;
  const route = await shareRun(globalThis.navigator, {
    text: shareText(summary),
    title: t("share.title"),
    file,
  });
  prepared.busy = false;
  if (prepared.round === round) showRoute(route);
}

// The PNG of the current card (for the capture tools), or null while it is being drawn.
export const sharedFile = () => prepared.file;
