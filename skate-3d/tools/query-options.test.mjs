import assert from "node:assert/strict";
import test from "node:test";

import { farPlaneFromQuery, seedFromQuery } from "../app/query-options.mjs";

test("a numeric seed in the address fixes the run seed", () => {
  assert.equal(seedFromQuery("?seed=3892833116"), 3892833116);
  assert.equal(seedFromQuery("?v=capture&seed=0"), 0);
});

test("missing or malformed seeds fall back to a random run", () => {
  for (const search of ["", "?seed=", "?seed=-4", "?seed=1e3", "?seed=abc", "?seed=4294967296", "?seed=12345678901"])
    assert.equal(seedFromQuery(search), null, search);
});

test("the far plane is shown unless the address says backdrop=off", () => {
  assert.equal(farPlaneFromQuery(""), true);
  assert.equal(farPlaneFromQuery("?backdrop=on"), true);
  assert.equal(farPlaneFromQuery("?seed=4&backdrop=off"), false);
});
