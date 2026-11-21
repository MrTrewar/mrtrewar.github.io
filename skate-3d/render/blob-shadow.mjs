// Pixel shadow on the top edge of the surface below the rider: shrinks with height and
// disappears over gaps, so it doubles as a landing aid (spec 6.3). Since phase 2 it is a rectangle
// drawn by the composite pass on the game grid, so it stays under the rider while the play layer
// glides by its sub-pixel scroll remainder.
import { snapToGrid } from "./pixel-grid.mjs";
import { shadowWidth, surfaceBelow } from "./shadow-math.mjs";

export { shadowWidth, surfaceBelow };

export class BlobShadow {
  constructor() {
    this.visible = false;
    this.top = 0;
    this.center = 0;
    this.width = 0;
  }

  update(run, visible) {
    const surface = visible ? surfaceBelow(run) : null;
    this.visible = Boolean(surface);
    if (!surface) return;
    this.top = snapToGrid(surface.y);
    this.center = snapToGrid(-run.x);
    this.width = snapToGrid(shadowWidth(run.y - surface.y));
  }

  // World rectangle → game pixels [x0, y0, x1, y1] for the given side camera (screen x grows to -z).
  rect(toGamePixel) {
    if (!this.visible) return null;
    const [left, top] = toGamePixel(this.center + this.width / 2, this.top);
    const [right] = toGamePixel(this.center - this.width / 2, this.top);
    return [left, top - 2, right, top];
  }
}
