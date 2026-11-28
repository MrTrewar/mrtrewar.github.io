// App icons for the home screen (phase 7 part 2): the favicon of skate-3d/index.html (ink square,
// lime "J") drawn as PNG in the sizes the manifest and iOS ask for. "any" keeps the rounded square
// of the favicon on a clear ground; "maskable" and the iOS icon fill the whole square (the system
// cuts its own shape) and keep the letter inside the safe circle (80 % of the side).
// node skate-3d/tools/art/app-icons.mjs
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { launchBrowser } from "../browser/launch.mjs";

const iconDir = path.resolve(
  fileURLToPath(new URL("../../assets/icons/", import.meta.url)),
);

const INK = "#173e34";
const LIME = "#e4ff75";
const LETTER = "M40 12v28q0 13-13 13T14 40h10q0 4 4 4t4-5V12Z";
// Centre of the letter's box (x 14–40, y 12–53) and the scale that keeps its corners inside the
// safe circle of a maskable icon.
const LETTER_CENTRE = [27, 32.5];
const SAFE_SCALE = 0.9;

const roundSvg = () =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${INK}"/><path d="${LETTER}" fill="${LIME}"/></svg>`;

const fullSvg = () => {
  const [x, y] = LETTER_CENTRE;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${INK}"/><path transform="translate(32 32) scale(${SAFE_SCALE}) translate(${-x} ${-y})" d="${LETTER}" fill="${LIME}"/></svg>`;
};

const ICONS = Object.freeze([
  { file: "icon-192.png", size: 192, svg: roundSvg },
  { file: "icon-512.png", size: 512, svg: roundSvg },
  { file: "icon-maskable-512.png", size: 512, svg: fullSvg },
  { file: "apple-touch-icon.png", size: 180, svg: fullSvg },
]);

// A fresh page per icon: reusing one page after a viewport change drew the 180 px icon cut off.
async function drawIcon(browser, { file, size, svg }) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg()}`,
  );
  await page.screenshot({
    path: path.join(iconDir, file),
    omitBackground: true,
  });
  await page.close();
}

const browser = await launchBrowser();
try {
  for (const icon of ICONS) await drawIcon(browser, icon);
  await writeFile(path.join(iconDir, "icon.svg"), `${roundSvg()}\n`);
} finally {
  await browser.close();
}
process.stdout.write(`${ICONS.length + 1} Icons in ${iconDir}\n`);
