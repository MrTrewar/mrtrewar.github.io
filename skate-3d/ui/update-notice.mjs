// Note "new version ready" with a reload button (phase 7 part 2, spec 12). It shows only on the
// start screen and on the result card, never in a run, a fall, the angel flight, a pause or the
// 3-2-1, and not while a dialog lies over the start screen. The reload itself is
// app/service-worker.mjs applyUpdate; this module only decides when the player may see it.
export const NOTICE_STATES = Object.freeze(["intro", "over"]);

export const noticeVisible = ({ offered, state, dialogOpen }) =>
  offered && NOTICE_STATES.includes(state) && !dialogOpen;

export class UpdateNotice {
  // lookup(id) → element (document.getElementById in the game).
  constructor(lookup) {
    this.lookup = lookup;
    this.apply = null;
    this.check = null;
    this.state = null;
    this.started = false;
  }

  // apply(): starts the reload once the player asks for it.
  offer(apply) {
    this.apply = apply;
  }

  // check(): asks the browser for a new version; called whenever the start screen appears.
  setCheck(check) {
    this.check = check;
  }

  // Every frame, with the session state and whether a dialog is open.
  sync(state, dialogOpen = false) {
    if (state === "intro" && this.state !== "intro") this.check?.();
    this.state = state;
    const visible = noticeVisible({
      offered: Boolean(this.apply) && !this.started,
      state,
      dialogOpen,
    });
    const box = this.lookup("update-notice");
    if (box && box.hidden === visible) box.hidden = !visible;
  }

  // The button: reloads only outside a run, and only once.
  reload() {
    if (!this.apply || this.started) return false;
    if (!NOTICE_STATES.includes(this.state)) return false;
    this.started = true;
    this.lookup("update-reload").disabled = true;
    this.apply();
    return true;
  }
}

const notice = new UpdateNotice((id) => globalThis.document.getElementById(id));

export const offerUpdate = (apply) => notice.offer(apply);
export const setUpdateCheck = (check) => notice.setCheck(check);
export const syncUpdateNotice = (state, dialogOpen) =>
  notice.sync(state, dialogOpen);

export function wireUpdateNotice() {
  notice
    .lookup("update-reload")
    .addEventListener("click", () => notice.reload());
}
