// Page helpers of side-browser.test.cjs: virtual clock, help-dialog walk-through, course bot.
const assert = require("node:assert/strict");
// Marks the tutorial "Erste Line" as seen (phase 4 part 2): the suites below test the free run.
function tutorialSeen() {
  try { localStorage.setItem('jungle-ride:ride-v5:tutorial', 'done'); } catch {}
}
function virtualClock() {
  let callbacks = [], time = 0;
  Object.defineProperty(performance, 'now', { value: () => time });
  window.requestAnimationFrame = fn => { callbacks.push(fn); return callbacks.length; };
  window.advanceFrames = count => {
    for (let i = 0; i < count; i++) {
      time += 1000 / 60;
      const frame = callbacks; callbacks = []; frame.forEach(fn => fn(time));
    }
  };
}
// Help (one screen since phase 4 part 2) and the boards dialog: focus, Tab trap, Escape, no scroll.
async function guide(page, name) {
  const canvas=await page.$eval('#world',e=>JSON.stringify(e.getBoundingClientRect()));
  const focused=()=>page.evaluate(()=>document.activeElement.id);
  await page.click('#help-toggle');
  assert.equal(await page.$eval('.help-dialog',e=>e.scrollTop),0);
  assert.equal(await focused(),'help-close-top');
  assert.equal(await page.$eval('.help-dialog',e=>e.scrollWidth<=e.clientWidth),true);
  // One screen down to 844×390 and 390×844 (spec 10); 320×568 may scroll inside the dialog.
  const roomy=await page.evaluate(()=>Math.min(innerWidth,innerHeight)>=390);
  if(roomy)assert.equal(await page.$eval('.help-dialog',e=>e.scrollHeight<=e.clientHeight+1),true,'help fits one screen');
  await page.screenshot({path:'/tmp/jungle-side-help-'+name+'.jpg',type:'jpeg',quality:82});
  await page.keyboard.down('Shift');await page.keyboard.press('Tab');await page.keyboard.up('Shift');
  assert.equal(await focused(),'help-close');
  await page.keyboard.press('Tab');assert.equal(await focused(),'help-close-top');
  await page.keyboard.press('r');await page.keyboard.press('ArrowUp');
  assert.equal(await page.evaluate(async()=>(await import('./app/main.mjs')).inspectGame().state),'intro');
  await page.keyboard.press('Escape');
  assert.equal(await page.$eval('#help-detail',e=>e.hidden),true);
  assert.equal(await focused(),'help-toggle');
  await page.click('#boards-toggle');
  assert.equal(await focused(),'boards-close-top');
  // Since phase 7 the dialog lists every board, trail and start world; the owned ones can be chosen.
  assert.equal(await page.evaluate(async()=>{
    const {DECKS,ownedIds}=await import('./meta/unlocks.mjs'),{readMissionState}=await import('./meta/mission-store.mjs');
    const {progress,choices}=readMissionState(localStorage),owned=ownedIds('deck',progress.level,choices.legacy);
    const buttons=[...document.querySelectorAll('#deck-options button')];
    return buttons.length===DECKS.length&&buttons.every(b=>b.disabled===!owned.includes(b.dataset.choice))&&document.querySelectorAll('#trail-options button').length>1&&document.querySelectorAll('#world-options button').length>1;
  }),true);
  const selected=await page.evaluate(()=>{
    const button=[...document.querySelectorAll('#deck-options button:not(:disabled)')].at(-1);button.focus();return button.dataset.choice;
  });
  await page.keyboard.press('Space');
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.choice),selected,'selection retains keyboard focus');
  assert.equal(await page.$eval('#deck-options button[aria-pressed="true"]',e=>e.dataset.choice),selected);
  assert.equal(await page.evaluate(async()=>(await import('./meta/mission-store.mjs')).readMissionState(localStorage).choices.deck),selected);
  assert.equal(await page.$eval('#deck-status',e=>e.textContent.includes(document.querySelector('#deck-options button[aria-pressed="true"] span').textContent)),true);
  await page.screenshot({path:'/tmp/jungle-side-boards-'+name+'.jpg',type:'jpeg',quality:82});
  await page.keyboard.press('Escape');
  assert.equal(await page.$eval('#boards-detail',e=>e.hidden),true);
  assert.equal(await focused(),'boards-toggle');
  await page.click('#help-toggle');assert.equal(await page.$eval('.help-dialog',e=>e.scrollTop),0);
  await page.click('#help-close-top');
  assert.equal(await page.$eval('#world',e=>JSON.stringify(e.getBoundingClientRect())),canvas);
}
// Course bot for ride-v5: pushes and brakes where the markings ask (since gate C, held through the
// flight since its second showing), jumps by
// geometry once the tempo has settled, and in every flight one trick in turn (kickflip tap,
// grab, heelflip tap with ←, grab with →, then one plain jump that lets the ring bank the combo);
// grabs are let go 0.15 s before the planned touchdown.
async function controller(page) {
  await page.evaluate(async () => {
    const {drive}=await import('./tools/course-driver.mjs');
    const press = code => window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }));
    const release = code => window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
    const held = new Set();
    const hold = (code, down) => { if (down === held.has(code)) return; if (down) { press(code); held.add(code); } else { release(code); held.delete(code); } };
    window.seen = { tricks: [], wild: 0, safe: 0, sparks: 0, precision: 0, motifs: {} }; let last = null, flights = 0, plan = null;window.gateSeen ??= [];
    window.rideCourse = (frames, wild = true) => {
      for (let i = 0; i < frames; i++) {
        const r = inspect(); if (r.state !== 'playing') break;
        // A pause releases every key (clearHeld); forget them here too, so they are pressed again.
        if (held.has('ArrowRight') && r.axis <= 0) held.delete('ArrowRight');
        if (held.has('ArrowLeft') && r.axis >= 0) held.delete('ArrowLeft');
        if(r.gate.active&&!gateSeen.some(g=>g.level===r.level))gateSeen.push({level:r.level,stage:r.stage,fade:r.gate.fade,distance:r.distance});
        const support = r.surfaces.find(e => e.id === r.support);
        if (support) {
          for (const code of ['KeyW', 'KeyS']) hold(code, false);
          if (last !== support.id && support.route) seen[support.route]++;
          if(last!==support.id&&support.motif==='precision')seen.precision++;
          if(last!==support.id)seen.motifs[support.motif]=(seen.motifs[support.motif]||0)+1;
          last = support.id;
          const driven = drive(r, wild);
          hold('ArrowRight', driven.axis > 0); hold('ArrowLeft', driven.axis < 0);
          if (driven.jump) { press('Space'); release('Space'); plan = driven.plan; flights++; }
        } else if (r.air && plan) {
          const kind = flights % 5, time = r.air.time, end = plan.airtime - .15;
          // Since gate C, second showing: the key of the take-off stays held (air control carries
          // push gaps and stones); only free flights tap ← or → for a variant.
          const keep = Math.sign(r.launchPush - 1);
          hold('ArrowLeft', keep < 0 || (!keep && kind === 2 && time < .1));
          hold('ArrowRight', keep > 0 || (!keep && kind === 3 && time < .1));
          hold('KeyW', (kind === 0 || kind === 2) && time > .03 && time < .06);
          hold('KeyS', (kind === 1 || kind === 3) && time > .05 && time < end);
        }
        if (r.trick && !seen.tricks.includes(r.trick)) seen.tricks.push(r.trick);
        seen.sparks = Math.max(seen.sparks, r.particles);
        advanceFrames(1);
      }
    };
  });
}
module.exports = { virtualClock, tutorialSeen, guide, controller };
