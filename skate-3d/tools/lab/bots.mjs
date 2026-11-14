// Perfect-information bots built on tools/course-driver.mjs.
import {
  Run,
  FIXED_STEP,
  planJump,
  recentre,
  ticksUntilLanding,
} from "./course.mjs";
import { attachLedger } from "./ledger.mjs";

// catch() opens a 0.16 s window; pressing 5 ticks (83 ms) before touchdown is safely inside it.
const CATCH_LEAD_TICKS = 5;

export const BOTS = Object.freeze({
  a: Object.freeze({
    label: "a: perfect, lower route",
    wild: false,
    useCatch: false,
  }),
  b: Object.freeze({
    label: "b: perfect, wild rails",
    wild: true,
    useCatch: false,
  }),
  c: Object.freeze({
    label: "c: wild rails + catch",
    wild: true,
    useCatch: true,
  }),
});

// One loop for every scripted bot. `observe` receives the state after each tick.
export function runBot({
  seed,
  wild,
  useCatch = false,
  risky = false,
  seconds,
  observe = null,
}) {
  const events = [];
  const run = new Run(seed, (event) => events.push(event));
  const ledger = attachLedger(run);
  const totalTicks = Math.round(seconds * 60);
  for (let tickIndex = 0; tickIndex < totalTicks && !run.dead; tickIndex++) {
    const plan = planJump(run, wild);
    const pressed = Boolean(plan?.jump);
    if (pressed) run.jump(risky);
    run.steer(recentre(run));
    const descending =
      run.didJump && !run.catchAttempted && run.support === null && run.vy < 0;
    if (
      useCatch &&
      descending &&
      ticksUntilLanding(run, CATCH_LEAD_TICKS, run.axis) !== null
    )
      run.catch();
    ledger.beforeTick();
    events.length = 0;
    const stateBefore = {
      support: run.support,
      rail: run.rail,
      y: run.y,
      speed: run.speed,
    };
    run.tick(FIXED_STEP);
    ledger.afterTick();
    if (observe)
      observe({ run, tickIndex, events, pressed, ledger, plan, stateBefore });
  }
  return { run, ledger };
}
