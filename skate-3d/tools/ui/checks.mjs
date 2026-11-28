// Acceptance rules of phase 4 (spec 10) on measured boxes [left, top, right, bottom] in CSS px.
// Pure, so tools/ui-checks.test.mjs can pin them.
export const RULES = Object.freeze({
  minFont: 12,
  minContrast: 4.5,
  minTouch: 64,
  minJump: 96,
  minGap: 12,
  // In front of the rider: from his back edge to 30 % of the width ahead, head room above.
  frontShare: 0.3,
  headRoom: 0.08,
});

export const overlap = (a, b) =>
  a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

// Distance between two boxes: the larger of the horizontal and the vertical gap.
export const gap = (a, b) =>
  Math.max(a[0] - b[2], b[0] - a[2], a[1] - b[3], b[1] - a[3]);

export function touchIssues(buttons) {
  const issues = [];
  for (const button of buttons) {
    const [left, top, right, bottom] = button.box;
    const least = button.key === "jump" ? RULES.minJump : RULES.minTouch;
    if (right - left < least || bottom - top < least)
      issues.push(`${button.key} ${right - left}×${bottom - top} < ${least}`);
  }
  buttons.forEach((first, index) => {
    for (const second of buttons.slice(index + 1)) {
      const distance = gap(first.box, second.box);
      if (distance < RULES.minGap)
        issues.push(
          `${first.key}/${second.key} Abstand ${distance} < ${RULES.minGap}`,
        );
    }
  });
  return issues;
}

export function frontArea(rider, viewport) {
  const [width, height] = viewport;
  return [
    rider[2],
    rider[1] - height * RULES.headRoom,
    rider[2] + width * RULES.frontShare,
    rider[3],
  ].map(Math.round);
}

// Display parts that cover the rider or the course ahead of him.
export function coverIssues(facts, ignore = () => false) {
  if (!facts.rider) return [];
  const front = frontArea(facts.rider, facts.viewport);
  return facts.panels
    .filter((panel) => !ignore(panel))
    .flatMap((panel) => {
      const name = `${panel.selector} ${panel.id}`.trim();
      if (overlap(panel.box, facts.rider)) return [`${name} über der Figur`];
      if (overlap(panel.box, front)) return [`${name} vor der Figur`];
      return [];
    });
}

export function textIssues(texts) {
  return texts.flatMap((text) => {
    const issues = [];
    if (text.fontSize < RULES.minFont)
      issues.push(`${text.key} "${text.text}" ${text.fontSize}px`);
    if (
      !text.disabled &&
      text.contrast !== null &&
      text.contrast < RULES.minContrast
    )
      issues.push(
        `${text.key} "${text.text}" Kontrast ${text.contrast.toFixed(2)}`,
      );
    return issues;
  });
}

// The update note (phase 7 part 2) lies above the start screen and the card; nothing else that
// shows may sit under it. facts.notice is its box or null, texts carry rects, controls a box.
const IN_NOTICE = /^#update-(notice|reload)\b/;

export function noticeIssues({ notice, texts, controls }) {
  if (!notice) return [];
  const boxes = [
    ...texts.map((text) => ({
      key: text.key,
      boxes: text.rects.map((rect) => [
        rect.x,
        rect.y,
        rect.x + rect.w,
        rect.y + rect.h,
      ]),
    })),
    ...controls.map((control) => ({ key: control.key, boxes: [control.box] })),
  ];
  const covered = boxes
    .filter((entry) => !IN_NOTICE.test(entry.key))
    .filter((entry) => entry.boxes.some((box) => overlap(box, notice)))
    .map((entry) => `Hinweis verdeckt ${entry.key}`);
  return [...new Set(covered)];
}
