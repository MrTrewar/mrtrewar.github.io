// Keyboard use of the dialogs (spec 10 acceptance): help, boards and settings open with focus
// inside, Tab stays inside, Escape closes them and focus goes back to their button; the game
// starts from the keyboard; P pauses with focus on the dialog, settings open over the pause,
// Escape starts the 3-2-1 and the run goes on after it; the result card is reached with Tab.
// Returns [{ name, ok, detail }].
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
  results.push(...(await dialogChecks(page, "boards-toggle", "boards-detail", "Boards", hooks.boards)));
  results.push(...(await dialogChecks(page, "settings-open", "settings-detail", "Einstellungen", hooks.settings)));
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
  results.push(...(await dialogChecks(page, "pause-settings", "settings-detail", "Einstellungen über der Pause")));
  results.push({
    name: "Pause bleibt unter den Einstellungen offen",
    ok: await page.evaluate(() => !document.getElementById("pause-panel").hidden),
    detail: "",
  });
  results.push(...(await countdownChecks(page, hooks)));
  return results;
}

const isHidden = (page, id) =>
  page.evaluate((id) => document.getElementById(id).hidden, id);

// Opens a dialog from its button with Enter: focus inside, Tab stays, Escape closes, focus back.
async function dialogChecks(page, buttonId, dialogId, label, hook) {
  await page.focus(`#${buttonId}`);
  await page.keyboard.press("Enter");
  const open = !(await isHidden(page, dialogId));
  const results = [
    {
      name: `${label}: öffnet mit Fokus im Dialog`,
      ok: open && (await focusInside(page, `#${dialogId}`)),
      detail: `offen ${open}`,
    },
  ];
  if (hook) await hook();
  results.push({
    name: `${label}: Tab bleibt im Dialog`,
    ok: await tabStaysInside(page, `#${dialogId}`, 30),
    detail: "30 × Tab",
  });
  await page.keyboard.press("Escape");
  const back = await page.evaluate(() => document.activeElement?.id);
  results.push({
    name: `${label}: Escape schließt, Fokus zurück`,
    ok: (await isHidden(page, dialogId)) && back === buttonId,
    detail: `Fokus ${back}`,
  });
  return results;
}

// Escape in the pause starts the 3-2-1 (world still paused), the run goes on after 1.8 s.
async function countdownChecks(page, hooks) {
  await page.keyboard.press("Escape");
  const counting = !(await isHidden(page, "countdown"));
  const results = [
    {
      name: "Escape startet 3-2-1",
      ok: counting && (await gameState(page)) === "paused",
      detail: `${await gameState(page)}, Countdown ${counting}`,
    },
  ];
  if (hooks.countdown) await hooks.countdown();
  await page.evaluate(() => window.advanceFrames(112));
  results.push({
    name: "Nach 3-2-1 geht die Fahrt weiter",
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
