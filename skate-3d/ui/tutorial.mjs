// Display of the "Erste Line" (spec 10): lesson count and title in the band, one sentence with the
// current keys (in the dock on handheld screens), a short "NOCHMAL" after a fall, the skip button
// next to PAUSE. The flow lives in app/tutorial-flow.mjs.
import { $ } from "../app/dom.mjs";
import { LESSONS } from "../meta/tutorial.mjs";
import { fillWithKeys } from "./help.mjs";
import { t } from "./i18n.mjs";

const shown = { key: "" };

export function showTutorialUi(on) {
  if (on) document.body.dataset.tutorial = "on";
  else delete document.body.dataset.tutorial;
  $("tutorial-block").hidden = !on;
  $("tutorial-skip").hidden = !on;
  $("pause-restart").textContent = on ? t("pause.skip") : t("pause.restart");
  shown.key = "";
}

// notice: "retry" after a fall, "clean" when the flip lesson had no clean landing, else null.
export function showLesson(lesson, notice = null) {
  const key = `${lesson}|${notice}`;
  if (shown.key === key) return;
  shown.key = key;
  const { id } = LESSONS[lesson];
  const title = t(`tutorial.lessons.${id}.title`);
  $("tutorial-count").textContent = t("tutorial.count", {
    index: lesson + 1,
    total: LESSONS.length,
  });
  $("tutorial-title").textContent = title;
  const text =
    notice === "clean"
      ? t("tutorial.retryClean")
      : notice === "retry"
        ? t("tutorial.retry", { title })
        : t(`tutorial.lessons.${id}.text`);
  fillWithKeys($("tutorial-text"), text);
  $("tutorial-block").dataset.notice = notice ?? "";
}

// Key texts changed in the settings: draw the sentence again.
export function refreshLesson() {
  shown.key = "";
}
