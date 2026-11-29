// The 1200×630 image card of a run (spec 12), drawn on a 2D canvas in the style of the game: the
// colours of the world the run ended in (style/tokens.css on body[data-level]), Sofia Sans Extra
// Condensed for the big numbers, JetBrains Mono for the small print, hairlines, no gradients.
// Texts come from meta/share.mjs cardTexts and carry nothing about the player.
export const CARD_SIZE = Object.freeze({ width: 1200, height: 630 });

const EDGE = 72;
const DISPLAY = '"Sofia Sans XC", "Arial Narrow", sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
const BIG = Object.freeze({ family: DISPLAY, weight: 800 });
const SMALL = Object.freeze({ family: MONO, weight: 500 });
const FONTS = Object.freeze([BIG, SMALL].map(({ family, weight }) => `${weight} 40px ${family}`));

function palette() {
  const style = getComputedStyle(document.body);
  const token = (name) => style.getPropertyValue(name).trim();
  return {
    ink: token("--ink"),
    inkSoft: token("--ink-soft"),
    paper: token("--paper"),
    muted: token("--muted"),
    accent: token("--accent"),
    onAccent: token("--on-accent"),
    line: token("--line"),
  };
}

// Letter spacing like --track (0.08em) where the canvas supports it.
function tracked(context, size) {
  if ("letterSpacing" in context)
    context.letterSpacing = `${Math.round(size * 0.08)}px`;
}

// maxWidth: the canvas squeezes a longer text into it instead of running out of the card.
function text(
  context,
  value,
  { font, size, color, x, y, align = "left", maxWidth = 1000 },
) {
  context.font = `${font.weight} ${size}px ${font.family}`;
  context.fillStyle = color;
  context.textAlign = align;
  context.fillText(value, x, y, maxWidth);
}

function frame(context, colors) {
  const { width, height } = CARD_SIZE;
  context.fillStyle = colors.ink;
  context.fillRect(0, 0, width, height);
  // Logo block as in the top bar, a hairline above the address.
  context.fillStyle = colors.accent;
  context.fillRect(EDGE, EDGE - 8, 56, 56);
  context.fillStyle = colors.line;
  context.fillRect(EDGE, height - EDGE - 44, width - 2 * EDGE, 2);
  context.fillStyle = colors.inkSoft;
  context.fillRect(width - EDGE - 360, EDGE + 96, 360, 270);
}

function drawCard(context, texts, colors) {
  const { width, height } = CARD_SIZE;
  frame(context, colors);
  tracked(context, 18);
  text(context, "J/", {
    font: BIG,
    size: 40,
    color: colors.onAccent,
    x: EDGE + 28,
    y: EDGE + 34,
    align: "center",
  });
  text(context, texts.brand, {
    font: BIG,
    size: 52,
    color: colors.paper,
    maxWidth: 600,
    x: EDGE + 80,
    y: EDGE + 38,
  });
  text(context, texts.eyebrow, {
    font: SMALL,
    size: 24,
    color: colors.accent,
    x: EDGE,
    y: EDGE + 120,
  });
  tracked(context, 0);
  text(context, texts.distance, {
    font: BIG,
    size: 240,
    color: colors.paper,
    x: EDGE - 6,
    y: EDGE + 340,
    maxWidth: 640,
  });
  tracked(context, 22);
  texts.facts.forEach((fact, index) => {
    const y = EDGE + 160 + index * 80;
    text(context, fact, {
      font: SMALL,
      size: 24,
      color: index === 1 ? colors.accent : colors.paper,
      x: width - EDGE - 330,
      y,
      maxWidth: 300,
    });
  });
  text(context, texts.address, {
    font: SMALL,
    size: 24,
    color: colors.muted,
    x: EDGE,
    y: height - EDGE,
  });
}

const waitForFonts = () =>
  document.fonts
    ? Promise.all(FONTS.map((font) => document.fonts.load(font))).catch(
        () => [],
      )
    : Promise.resolve([]);

// The card as a PNG blob, or null when the browser cannot draw or encode it.
export async function renderShareCard(texts) {
  await waitForFonts();
  const canvas = document.createElement("canvas");
  canvas.width = CARD_SIZE.width;
  canvas.height = CARD_SIZE.height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  drawCard(context, texts, palette());
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
