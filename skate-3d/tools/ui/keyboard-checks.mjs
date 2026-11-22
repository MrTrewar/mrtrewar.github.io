// Keyboard use of the dialogs (spec 10 acceptance): help opens with focus inside, Tab stays
// inside, Escape closes it; the game starts from the keyboard; P pauses with focus on the dialog,
// Escape resumes; the result card is reached with Tab. Returns [{ name, ok, detail }].
const focusInside = (page, selector) =>
  page.evaluate(
    (selector) => Boolean(document.activeElement?.closest(selector)),
    selector,
  );
const gameState = (page) => page.evaluate(() => window.inspect().state);

async function tabStaysInside(page, selector, presses) {
  for (let press = 0; press < presses; press++) {
    await page.keyboard.press("Tab");
    if (!(await focusInside(page, selector))) return false;
  }
  return true;
}

async function introChecks(page, hooks) {
  const results = [];
  await page.focus("#help-toggle");
  await page.keyboard.press("Enter");
  const helpOpen = await page.evaluate(
    () => !document.getElementById("help-detail").hidden,
  );
  results.push({
    name: "Hilfe öffnet mit Fokus im Dialog",
    ok: helpOpen && (await focusInside(page, "#help-detail")),
    detail: `offen ${helpOpen}`,
  });
  if (hooks.help) await hooks.help();
  results.push({
    name: "Tab bleibt in der Hilfe",
    ok: await tabStaysInside(page, "#help-detail", 24),
    detail: "24 × Tab",
  });
  await page.keyboard.press("Escape");
  results.push({
    name: "Escape schließt die Hilfe",
    ok: await page.evaluate(
      () => document.getElementById("help-detail").hidden,
    ),
    detail: "",
  });
  // Focus returns to the help button; Tab to the start button, Enter starts.
  await page.focus("#start");
  await page.keyboard.press("Enter");
  await page.evaluate(() => window.advanceFrames(30));
  results.push({
    name: "Enter auf START startet",
    ok: (await gameState(page)) === "playing",
    detail: await gameState(page),
  });
  await page.keyboard.press("KeyP");
  const paused = (await gameState(page)) === "paused";
  results.push({
    name: "P pausiert mit Fokus im Dialog",
    ok: paused && (await focusInside(page, "#pause-panel")),
    detail: await gameState(page),
  });
  if (hooks.pause) await hooks.pause();
  results.push({
    name: "Tab bleibt in der Pause",
    ok: await tabStaysInside(page, "#pause-panel", 6),
    detail: "6 × Tab",
  });
  await page.keyboard.press("Escape");
  results.push({
    name: "Escape setzt fort",
    ok: (await gameState(page)) === "playing",
    detail: await gameState(page),
  });
  return results;
}

async function cardChecks(page) {
  for (let press = 0; press < 12; press++) {
    if (await page.evaluate(() => document.activeElement?.id === "retry"))
      return [
        { name: "Tab erreicht NOCHMAL", ok: true, detail: `${press} × Tab` },
      ];
    await page.keyboard.press("Tab");
  }
  return [
    {
      name: "Tab erreicht NOCHMAL",
      ok: false,
      detail: "12 × Tab ohne Treffer",
    },
  ];
}

export function keyboardChecks(page, hooks, phase = "intro") {
  return phase === "card" ? cardChecks(page) : introChecks(page, hooks);
}
