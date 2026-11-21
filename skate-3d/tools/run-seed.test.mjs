import assert from "node:assert/strict";
import test from "node:test";

import { seedFromQuery } from "../app/run-seed.mjs";

test("a numeric seed in the address fixes the run seed", () => {
  assert.equal(seedFromQuery("?seed=3892833116"), 3892833116);
  assert.equal(seedFromQuery("?v=capture&seed=0"), 0);
});

test("missing or malformed seeds fall back to a random run", () => {
  for (const search of ["", "?seed=", "?seed=-4", "?seed=1e3", "?seed=abc", "?seed=4294967296", "?seed=12345678901"])
    assert.equal(seedFromQuery(search), null, search);
});
