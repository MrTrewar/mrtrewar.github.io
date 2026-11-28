// The three active missions as a list (spec 12): on the start screen before the run and on the
// result card with what the run added. Texts: i18n/missions.de.mjs.
import { $ } from "../app/dom.mjs";
import { session } from "../app/session.mjs";
import { missionStatus } from "../meta/missions.mjs";
import { t } from "./i18n.mjs";

function missionRow(mission) {
  const row = document.createElement("li");
  row.classList.toggle("done", mission.done);
  row.dataset.mission = mission.id;
  row.style.setProperty("--share", String(mission.value / mission.target));
  const name = document.createElement("span");
  if (mission.fresh && !mission.done) {
    const fresh = document.createElement("i");
    fresh.textContent = t("missions.fresh");
    name.append(fresh, " ");
  }
  name.append(t(`missions.labels.${mission.id}`));
  const value = document.createElement("b");
  value.textContent = mission.done
    ? t("missions.done")
    : t("missions.value", { value: mission.value, target: mission.target });
  row.append(name, value);
  return row;
}

function fill(list, rows) {
  if (rows.length) {
    list.replaceChildren(...rows.map(missionRow));
    return;
  }
  const done = document.createElement("li");
  done.className = "done";
  done.textContent = t("missions.allDone");
  list.replaceChildren(done);
}

// Start screen: the active set as it stands before the next run.
export function renderStartMissions() {
  const { progress } = session.missions;
  $("mission-level").textContent = t("missions.level", {
    level: progress.level,
  });
  fill($("mission-list"), missionStatus(progress));
}

// Result card: the set that was active in the run, with the run counted.
export function renderCardMissions() {
  const report = session.missionRun?.report;
  fill(
    $("final-missions"),
    report ? report.rows : missionStatus(session.missions.progress),
  );
}
