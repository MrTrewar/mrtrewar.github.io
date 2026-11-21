// Page helpers of side-browser.test.cjs: virtual clock, help-dialog walk-through, course bot.
const assert = require("node:assert/strict");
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
async function guide(page, name) {
  const canvas=await page.$eval('#world',e=>JSON.stringify(e.getBoundingClientRect()));
  await page.click('#help-toggle');
  assert.equal(await page.$eval('.help-dialog',e=>e.scrollTop),0);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'help-close-top');
  assert.equal(await page.$eval('.help-dialog',e=>e.scrollWidth<=e.clientWidth),true);
  await page.screenshot({path:'/tmp/jungle-side-help-'+name+'.jpg',type:'jpeg',quality:82});
  await page.keyboard.down('Shift');await page.keyboard.press('Tab');await page.keyboard.up('Shift');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'help-close');
  await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'help-close-top');
  await page.keyboard.press('r');await page.keyboard.press('ArrowUp');
  assert.equal(await page.evaluate(async()=>(await import('./app/main.mjs')).inspectGame().state),'intro');
  assert.equal(await page.evaluate(async()=>{
    const {CHALLENGES,readProgress}=await import('./progress.mjs'),p=readProgress(localStorage);
    const cards=[...document.querySelectorAll('#challenges li')];
    return CHALLENGES.every((c,i)=>cards[i].querySelector('strong').textContent===c.name&&cards[i].querySelector('span').textContent===c.label&&cards[i].classList.contains('complete')===p.unlocked.includes(c.id))&&document.querySelectorAll('#deck-options button').length===p.unlocked.length+1;
  }),true);
  const selected=await page.evaluate(()=>{
    const button=document.querySelector('#deck-options button:last-child');button.focus();return button.dataset.deck;
  });
  await page.keyboard.press('Space');
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.deck),selected,'selection retains keyboard focus');
  assert.equal(await page.$eval('#deck-options button[aria-pressed="true"]',e=>e.dataset.deck),selected);
  assert.equal(await page.evaluate(async()=>(await import('./progress.mjs')).readProgress(localStorage).selected),selected);
  assert.equal(await page.$eval('#deck-status',e=>e.textContent.includes(document.querySelector('#deck-options button[aria-pressed="true"]').textContent)),true);
  await page.$eval('#challenges',e=>e.scrollIntoView({block:'start'}));
  await page.screenshot({path:'/tmp/jungle-side-boards-'+name+'.jpg',type:'jpeg',quality:82});
  await page.keyboard.press('Escape');
  assert.equal(await page.$eval('#help-detail',e=>e.hidden),true);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'help-toggle');
  await page.click('#help-toggle');assert.equal(await page.$eval('.help-dialog',e=>e.scrollTop),0);
  await page.click('#help-close-top');
  assert.equal(await page.$eval('#world',e=>JSON.stringify(e.getBoundingClientRect())),canvas);
}
async function controller(page) {
  await page.evaluate(async () => {
    const {planJump}=await import('./tools/course-driver.mjs');
    let held = '';
    const press = (code, shiftKey = false) => window.dispatchEvent(new KeyboardEvent('keydown', { code, shiftKey, bubbles: true }));
    const release = code => window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
    window.seen = { tricks: [], wild: 0, safe: 0, sparks: 0, precision: 0 }; let last = null;window.countdownSeen ??= [];
    window.rideCourse = (frames, wild = true) => {
      for (let i = 0; i < frames; i++) {
        const r = inspect(); if (r.state !== 'playing') break;
        if(r.levelProgress.phase==='countdown'&&!countdownSeen.includes(r.levelProgress.seconds))countdownSeen.push(r.levelProgress.seconds);
        const support = r.surfaces.find(e => e.id === r.support);
        let error = -r.x;
        if (support) {
          if (last !== support.id && support.route) seen[support.route]++;
          if(last!==support.id&&support.motif==='precision')seen.precision++;
          last = support.id;
          if (planJump(r,wild)?.jump) {
            press('Space'); release('Space');
          }
        } else if (!r.catchBuffer && r.vy < 0) {
          const targets = r.surfaces.filter(e => e.y < r.y && Math.abs(r.distance + r.x - e.at) < e.length / 2).sort((a,b) => b.y-a.y);
          if (targets[0]) {
            const remaining = (r.vy + Math.sqrt(r.vy * r.vy + 48 * (r.y-targets[0].y))) / 24;
            if (remaining < .1) { press('KeyE'); release('KeyE'); }
          }
        }
        const threshold = .13;
        const nextKey = error > threshold ? 'KeyD' : error < -threshold ? 'KeyA' : '';
        if (held !== nextKey) { if (held) release(held); if (nextKey) press(nextKey); held = nextKey; }
        if (r.trick && !seen.tricks.includes(r.trick)) seen.tricks.push(r.trick);
        seen.sparks = Math.max(seen.sparks, r.particles);
        advanceFrames(1);
      }
    };
  });
}
module.exports = { virtualClock, guide, controller };
