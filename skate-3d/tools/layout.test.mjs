// Screen layout of spec 10: handheld field in portrait, full window otherwise.
import assert from "node:assert/strict";
import test from "node:test";

import { layoutFor } from "../ui/layout.mjs";

test("touch in portrait is the handheld layout with the field in the top 55 %", () => {
  const layout = layoutFor({ width: 390, height: 844, touch: true });
  assert.equal(layout.mode, "handheld");
  assert.deepEqual(layout.field, { width: 390, height: 464 });
  assert.equal(
    layoutFor({ width: 320, height: 568, touch: true }).field.height,
    312,
  );
});

test("touch in landscape and every desktop window keep the full field", () => {
  assert.deepEqual(layoutFor({ width: 844, height: 390, touch: true }), {
    mode: "touch",
    field: { width: 844, height: 390 },
  });
  assert.deepEqual(layoutFor({ width: 600, height: 900, touch: false }).field, {
    width: 600,
    height: 900,
  });
});
