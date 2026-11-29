// Missions around a run (spec 12): counts what the run did from its events, announces a fulfilled
// mission and books the run when it ends (crash, restart or back to the menu). The run is only
// read. The "Erste Line" does not count; assist runs and the daily line do.
import {
  countEvent,
  countSample,
  newCounters,
} from "../meta/mission-counters.mjs";
import { saveMissionState } from "../meta/mission-store.mjs";
import { missionStatus, newlyDone, settleRun } from "../meta/missions.mjs";
import { queueMissionToast, resetMissionToast } from "../ui/mission-toast.mjs";
import { safeStorage, session } from "./session.mjs";

// `counting` false: the start screen's standing run or the tutorial.
export function beginMissionRun(counting) {
  session.missionRun = {
    counters: newCounters(),
    announced: [],
    counting,
    booked: !counting,
    report: null,
  };
  resetMissionToast();
}

function announce(flow) {
  const fulfilled = newlyDone(
    session.missions.progress,
    flow.counters,
    flow.announced,
  );
  if (!fulfilled.length) return;
  flow.announced = [...flow.announced, ...fulfilled];
  fulfilled.forEach(queueMissionToast);
}

const open = (flow) => flow.counting && !flow.booked;

export function onMissionEvent(event) {
  const flow = session.missionRun;
  if (!open(flow)) return;
  flow.counters = countEvent(flow.counters, event);
  announce(flow);
}

// Distance, score and flow stage are read off the run (with the display, every 70 ms).
export function sampleMissions() {
  const flow = session.missionRun;
  const { run } = session;
  if (!open(flow) || !run) return;
  flow.counters = countSample(flow.counters, {
    distance: run.distance,
    score: run.score,
    flowStage: run.flowStage,
  });
  announce(flow);
}

// Books the run once: the rows for the card (the set that was active, with this run counted), the
// finished set and its reward, and whether the progress could be stored.
export function bookMissions() {
  const flow = session.missionRun;
  if (!open(flow)) return flow.report;
  sampleMissions();
  flow.booked = true;
  const before = session.missions.progress;
  const rows = missionStatus(before, flow.counters);
  const { progress, finished, reward } = settleRun(before, flow.counters);
  session.missions = { ...session.missions, progress };
  const saved = safeStorage(
    (storage) => saveMissionState(storage, session.missions),
    false,
  );
  flow.report = Object.freeze({
    rows,
    finished,
    reward,
    level: progress.level,
    saved,
  });
  return flow.report;
}
