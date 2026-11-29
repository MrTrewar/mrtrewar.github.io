// Runs inside the game page (serialised). window.auditFacts() lists every visible text (size,
// colour with inherited opacity, boxes), every visible control and the touch buttons of the
// active layer (an open dialog, else the page; the update note counts with an open dialog).
// window.hideText(on) makes all text transparent for the background screenshot of the contrast
// measurement.
export function installAuditProbe() {
  const style = document.createElement("style");
  style.textContent =
    "*,*::before,*::after{color:transparent!important;text-shadow:none!important;caret-color:transparent!important}";
  document.head.append(style);
  style.disabled = true;
  window.hideText = (on) => {
    style.disabled = !on;
  };
  const opacityOf = (element) => {
    let product = 1;
    for (let node = element; node; node = node.parentElement)
      product *= Number(getComputedStyle(node).opacity);
    return product;
  };
  const shown = (element) => {
    if (element.closest("[hidden],script,style,noscript")) return false;
    const css = getComputedStyle(element);
    return (
      element.getClientRects().length > 0 &&
      css.display !== "none" &&
      css.visibility !== "hidden" &&
      opacityOf(element) >= 0.05
    );
  };
  const name = (element) => {
    const anchor = element.closest("[id]");
    const own =
      element.tagName.toLowerCase() +
      (element.className && typeof element.className === "string"
        ? `.${element.className.split(" ")[0]}`
        : "");
    return anchor && anchor !== element
      ? `#${anchor.id} ${own}`
      : element.id
        ? `#${element.id}`
        : own;
  };
  const clipOf = (element) => {
    const scroller = element.closest(".dialog");
    const view = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    if (!scroller) return view;
    const box = scroller.getBoundingClientRect();
    return {
      left: Math.max(0, box.left),
      top: Math.max(0, box.top),
      right: Math.min(innerWidth, box.right),
      bottom: Math.min(innerHeight, box.bottom),
    };
  };
  const box = (rect) =>
    [rect.left, rect.top, rect.right, rect.bottom].map(Math.round);
  window.auditFacts = () => {
    const modal = [...document.querySelectorAll(".modal-layer")].find(
      (layer) => !layer.hidden,
    );
    const root = modal || document.body;
    // The update note (phase 7 part 2) lies above the card layer, so it counts with the card.
    const note = document.getElementById("update-notice");
    const noteShown = Boolean(note && shown(note));
    const roots = modal && noteShown ? [root, note] : [root];
    const texts = [];
    for (const walkRoot of roots) {
      const walker = document.createTreeWalker(walkRoot, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent.replace(/\s+/g, " ").trim();
        const element = node.parentElement;
        if (!text || !element || !shown(element)) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const clip = clipOf(element);
        const rects = [...range.getClientRects()]
          .map((rect) => {
            const x = Math.max(rect.left, clip.left);
            const y = Math.max(rect.top, clip.top);
            return {
              x,
              y,
              w: Math.min(rect.right, clip.right) - x,
              h: Math.min(rect.bottom, clip.bottom) - y,
            };
          })
          .filter((rect) => rect.w > 0.5 && rect.h > 0.5);
        if (!rects.length) continue;
        const css = getComputedStyle(element);
        texts.push({
          key: name(element),
          text: text.slice(0, 40),
          fontSize: Number.parseFloat(css.fontSize),
          color: css.color,
          opacity: opacityOf(element),
          disabled: Boolean(element.closest("button:disabled")),
          rects,
        });
      }
    }
    const controls = roots
      .flatMap((walkRoot) => [
        ...walkRoot.querySelectorAll("button,a[href],input,[role=button]"),
      ])
      .filter(shown)
      .map((element) => {
        const rect = element.getBoundingClientRect();
        const clip = clipOf(element);
        const scroller = element.closest(".dialog");
        return {
          key: name(element),
          box: box(rect),
          // Inside a scrolling dialog (help) a control is reachable by scrolling.
          scrolls: Boolean(
            scroller && scroller.scrollHeight > scroller.clientHeight + 1,
          ),
          inside:
            rect.left >= clip.left - 0.5 &&
            rect.top >= clip.top - 0.5 &&
            rect.right <= clip.right + 0.5 &&
            rect.bottom <= clip.bottom + 0.5,
        };
      });
    const touch = modal
      ? []
      : [...document.querySelectorAll(".touch-controls button")]
          .filter(shown)
          .map((element) => ({
            key: element.dataset.action,
            box: box(element.getBoundingClientRect()),
          }));
    const card = document.querySelector("#end:not([hidden]) .dialog");
    const cardScrolls = Boolean(
      card && card.scrollHeight > card.clientHeight + 1,
    );
    const retry = card
      ? document.getElementById("retry").getBoundingClientRect()
      : null;
    const retryVisible =
      !retry || (retry.top >= 0 && retry.bottom <= innerHeight);
    const notice = noteShown ? box(note.getBoundingClientRect()) : null;
    return {
      modal: modal?.id || null,
      texts,
      controls,
      touch,
      cardScrolls,
      retryVisible,
      notice,
    };
  };
}
