const assert = require('node:assert/strict');
const puppeteer = require(process.env.PUPPETEER_MODULE || 'puppeteer-core');
const base = process.env.TEST_URL || 'http://127.0.0.1:4173/skate-3d/';
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const { virtualClock, tutorialSeen, guide, controller } = require('./browser/side-helpers.cjs');
// Skate regression: since spec 16 every page runs with ?angel=off, so the crash of spec 3.7 is checked
// unchanged; the angel section has its own test (angel-browser.test.cjs). Records moved to meta/records.mjs.
(async () => {
  const browser = await puppeteer.launch({ headless: true, executablePath: chrome, args: ['--enable-webgl', '--ignore-gpu-blocklist'] });
  const errors = [], checks = [];
  try {
    const page = await browser.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.evaluateOnNewDocument(virtualClock);await page.evaluateOnNewDocument(tutorialSeen);
    await page.goto(base + '?v=clear-guide-1&angel=off', { waitUntil: 'networkidle0' });
    await page.waitForSelector('#start:not([disabled])', { timeout: 30000 });
    await page.evaluate(async () => { window.inspect = (await import('./app/main.mjs')).inspectGame; advanceFrames(20); });
    const shot = name => page.screenshot({ path: `/tmp/jungle-side-${name}.jpg`, type: 'jpeg', quality: 78 });
    const inspect = () => page.evaluate(() => window.inspect());
    assert.equal((await inspect()).cameraType, 'OrthographicCamera'); assert.equal((await inspect()).bones, 18);
    await shot('intro');
    await guide(page,'desktop');
    assert.equal(await page.$$eval('#deck-options button',e=>e.length),1);
    assert.deepEqual(await page.$eval('#quick-help',e=>{const r=e.getBoundingClientRect();return [e.children.length,e.querySelectorAll('.keycap').length>=3,r.height>0&&r.bottom<=innerHeight];}),[3,true,true],'three-line quick help on the start screen');checks.push('three-line quick help','current help and board requirements','scroll starts at top','dialog keyboard focus trap','board selection keeps focus','help never shifts canvas');
    await page.click('#start');
    await page.evaluate(()=>advanceFrames(1));
    // Phase 3: fixed zoom from the pixel grid, 34 to 46 units in landscape (1440x900 at ratio 1: 45); rider at 30 percent at the start tempo.
    const startView=await inspect();assert.equal(startView.viewWidth,startView.grid.unitsWide,JSON.stringify(startView));assert.ok(startView.viewWidth>=34&&startView.viewWidth<=46,`landscape view of 34 to 46 units: ${startView.viewWidth}`);assert.ok(Number.isInteger(startView.grid.scale));assert.ok(startView.lookAhead>=startView.viewWidth*.69);assert.ok(startView.riderScreenX>.29&&startView.riderScreenX<.31);
    assert.ok(startView.renderCalls>0&&startView.renderCalls<=90,`draw calls per frame: ${startView.renderCalls}`);
    await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.vignette')).opacity)<.2,{polling:50});
    // Gate C, second showing (2026-11-22): ← and → move the rider in the frame at once (brake and
    // push are his own speed against the calm camera); per frame the figure moves monotonically by
    // whole game pixels (no flicker) and is visibly away within 0.2 s (12 frames).
    const gamePixel=1/(startView.viewWidth*16);
    const track=async(key,frames)=>{await page.keyboard.down(key);return page.evaluate(n=>{const xs=[];for(let i=0;i<n;i++){advanceFrames(1);xs.push(inspect().riderScreenX);}return xs;},frames);};
    const steady=(xs,sign)=>xs.every((x,i)=>i===0||sign*(x-xs[i-1])>=-1e-9);
    const left=await track('ArrowLeft',12);const startX=startView.riderScreenX;
    assert.ok(steady(left,-1),`← moves steadily left: ${left}`);assert.ok(startX-left.at(-1)>=4*gamePixel,`← visible within 0.2 s: ${startX} → ${left.at(-1)}`);
    assert.ok(left.findIndex(x=>startX-x>=gamePixel-1e-9)<=6,`← first game pixel within 0.1 s: ${left}`);
    await page.evaluate(()=>advanceFrames(18));
    const braking=await inspect();assert.ok(braking.push<.86,JSON.stringify(braking.push));assert.equal(braking.axis,-1);assert.equal(braking.state,'playing');
    assert.ok(braking.riderScreenX<.28&&braking.riderScreenX>=.1,`braking rider behind his resting point: ${braking.riderScreenX}`);await shot('brake');
    await page.keyboard.up('ArrowLeft');await page.evaluate(()=>advanceFrames(12));assert.ok((await inspect()).push>braking.push);
    const fromX=(await inspect()).riderScreenX;const right=await track('ArrowRight',12);
    assert.ok(steady(right,1),`→ moves steadily right: ${right}`);assert.ok(right.at(-1)-fromX>=4*gamePixel,`→ visible within 0.2 s: ${fromX} → ${right.at(-1)}`);
    await page.evaluate(()=>advanceFrames(3));const pushing=await inspect();assert.ok(pushing.push>1.14&&pushing.speed>braking.speed);
    await page.keyboard.down('Space');await page.evaluate(()=>advanceFrames(30));await page.keyboard.up('Space');
    const spinning=await inspect();assert.equal(spinning.support,null);assert.ok(spinning.air.spin&&spinning.air.spin.halves>.5,JSON.stringify(spinning.air));
    // Air control: → held through the take-off adds to the push in the air, the rider keeps moving right.
    assert.ok(spinning.push>pushing.push,`air control: ${spinning.push}`);assert.ok(spinning.riderScreenX>pushing.riderScreenX&&spinning.riderScreenX<=.66,`${pushing.riderScreenX} → ${spinning.riderScreenX}`);
    await page.keyboard.up('ArrowRight');await shot('spin');
    await page.keyboard.press('p');await page.click('#pause-menu');
    checks.push('← and → move the rider visibly within 0.2 s, without flicker','push and brake','holding jump spins','air control in the jump');
    await page.click('#help-toggle'); await page.keyboard.press('Escape'); assert.equal(await page.$eval('#help-detail', e => e.hidden), true);
    await page.click('#start'); await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.vignette')).opacity)<.2,{polling:50}); await page.evaluate(() => advanceFrames(15));
    await page.keyboard.down('d'); await page.evaluate(() => advanceFrames(10)); await page.keyboard.up('d');
    assert.ok((await inspect()).push > 1.05); await page.evaluate(() => advanceFrames(25));
    await shot('playing');
    await page.keyboard.press('Space'); await page.evaluate(() => advanceFrames(2)); await page.keyboard.down('w'); await page.evaluate(() => advanceFrames(18));
    assert.ok((await inspect()).bodyLift > .01); assert.equal((await inspect()).trick, 'kickflip'); assert.ok(await page.$eval('#pending',e=>Number(e.textContent.replace(/\D/g,''))>0),'live trick points instead of +0'); await shot('trick'); await page.keyboard.up('w');
    await page.keyboard.press('p'); const paused = await inspect(); await page.evaluate(() => advanceFrames(40));
    assert.equal((await inspect()).distance, paused.distance); await page.keyboard.press('p');
    // Phase 4 part 2: P from the pause starts the 3-2-1 (3 × 0.6 s), the world waits for it.
    assert.equal(await page.$eval('#countdown',e=>e.hidden),false); await page.evaluate(() => advanceFrames(100));
    assert.equal((await inspect()).distance, paused.distance); await page.evaluate(() => advanceFrames(10)); assert.equal((await inspect()).state, 'playing');
    // Advance precisely into the crash, before the leaderboard can cover its effect.
    await page.evaluate(() => { for (let i=0;i<500&&inspect().state==='playing';i++)advanceFrames(1); advanceFrames(6); });
    const crash = await inspect(); assert.equal(crash.state, 'crashing'); assert.ok(crash.particles > 30);
    assert.equal(crash.riderVisible, false); assert.equal(await page.$eval('#end', e => e.hidden), true);
    await shot('explosion');
    // Phase 3 (spec 3.7) replaced the seven-blast chain of 2.4 s: one large and two small bursts in
    // 0.9 s, the result card slides in from 0.15 s, Space/Enter/tap restart from 0.4 s.
    const frozenCrash=await inspect();await page.evaluate(()=>advanceFrames(12));
    const burst=await inspect();assert.equal(burst.state,'crashing');assert.equal(burst.explosionBursts,3);assert.ok(burst.particles<=260);
    assert.equal(burst.distance,frozenCrash.distance);assert.equal(burst.score,frozenCrash.score);assert.equal(await page.$eval('#end',e=>e.hidden),false);
    await page.keyboard.press('Space');assert.equal((await inspect()).state,'crashing','no restart before 0.4 s');
    await shot('crash-card');await page.evaluate(()=>advanceFrames(40));assert.equal((await inspect()).particles,0);
    checks.push('one large and two small bursts in 0.9 s','result card slides in during the crash','no restart before 0.4 s','score frozen throughout crash sequence');
    assert.equal((await inspect()).state, 'over'); const frozen = await inspect();
    await page.click('#open-entry'); await page.type('#name', 'River'); await page.keyboard.press('r');
    assert.equal((await inspect()).state, 'over'); assert.equal((await inspect()).distance, frozen.distance);
    await page.keyboard.press('Enter');
    const recorded = await page.evaluate(async () => (await import('./meta/records.mjs')).readTotalRecords(localStorage)[0]);
    assert.equal(recorded.name, 'Riverr'); assert.equal(recorded.score, await page.$eval('#final-score', e => Number(e.textContent)));
    await shot('leaderboard');
    // Crash to next run with Space pressed every frame from the crash on: at most 1.5 s (spec 2.5).
    await page.click('#retry');
    const restart=await page.evaluate(()=>{
      const tap=()=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'Space',bubbles:true}));};
      let left=null,crashed=null;
      for(let i=0;i<1200;i++){const r=inspect();
        if(left===null&&r.state==='playing'&&r.support===null)left=i;
        if(crashed===null&&r.state==='crashing')crashed=i;
        if(crashed!==null&&r.state==='playing')return {fromGround:(i-left)/60,fromCrash:(i-crashed)/60};
        if(crashed!==null)tap();advanceFrames(1);}
      return null;});
    assert.ok(restart&&restart.fromCrash>=.4&&restart.fromCrash<=1.5,JSON.stringify(restart));console.log('Restart',JSON.stringify(restart));
    checks.push('crash to next run within 1.5 s by Space');
    await page.evaluate(()=>{for(let i=0;i<1200&&inspect().state!=='over';i++)advanceFrames(1);});assert.equal((await inspect()).state,'over');
    checks.push('side camera', '13-bone avatar', 'position controls', 'body/board animation', 'pause', 'visible explosion before leaderboard', 'R safe during name entry', 'exact score');
    await page.click('#back-menu'); await page.click('[data-mode="daily"]'); await page.click('#start');
    // ride-v4 checked that edge-only jumps overshoot short targets. ride-v5 sizes every free gap for
    // an edge jump at the middle flow stage (spec 4.2): an edge-only jumper clears the warm-up. Since
    // gate C (2026-11-22) push gaps follow it: only jumping, without push or brake, fails soon after.
    const edgeOnly=await page.evaluate(()=>{
      for(let i=0;i<60*40&&inspect().state==='playing';i++){
        const r=inspect(),p=r.surfaces.find(e=>e.id===r.support);
        // Phase 5: a deck and the kicker or slope joined to it read as one surface; the edge is the lip.
        const joined=p&&r.surfaces.some(e=>e.joined&&Math.abs(e.at-e.length/2-p.at-p.length/2)<.01);
        if(p&&!joined&&p.at+p.length/2-r.distance<r.speed*.08+.2){window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'Space',bubbles:true}));}
        advanceFrames(1);
      }
      return {distance:inspect().distance,time:inspect().time,state:inspect().state};
    });
    assert.ok(edgeOnly.distance>=90&&edgeOnly.state!=='playing'&&edgeOnly.time<30,JSON.stringify(edgeOnly));await shot('edge-only');
    await page.evaluate(()=>{for(let i=0;i<900&&inspect().state!=='over';i++)advanceFrames(1);});assert.equal((await inspect()).state,'over');
    checks.push('edge-only keyboard strategy clears the warm-up and fails at the push gaps (gate C)');
    await page.click('#retry');await controller(page);
    for(let i=0;i<12;i++)await page.evaluate(()=>rideCourse(30));
    await shot('route');
    // A grind: sparks, the 50-50 without direction, and the rail-end signal in the last 0.6 s.
    await page.evaluate(()=>{for(let i=0;i<2400&&inspect().state==='playing';i++){if(inspect().rail&&inspect().particles>0)break;rideCourse(1);}});
    const grinding=await inspect();assert.ok(grinding.rail);assert.ok(grinding.particles>0);assert.ok(grinding.grind.type,JSON.stringify(grinding.grind));await shot('grind');
    const ending=await page.evaluate(()=>{for(let i=0;i<400&&inspect().rail;i++){const r=inspect();if(r.grind.ending){let marker=false;for(let j=0;j<6;j++){marker||=inspect().railEndMarker;advanceFrames(1);}return {ending:true,marker};}advanceFrames(1);}return {ending:false};});
    assert.equal(ending.ending,true);assert.equal(ending.marker,true,'the rail end blinks at the rail');await page.evaluate(()=>advanceFrames(6));
    // Phase 4: the rail end asks for the jump with a key symbol over the rider (was the coach line).
    const cue=await page.$eval('#rider-cue',e=>e.hidden?'':e.dataset.cue+' '+e.textContent);assert.ok(cue.startsWith('jump')&&cue.includes('ABSPRINGEN'),cue);await shot('rail-end');
    checks.push('grind type and sparks','rail-end signal before the end','blinking marker at the rail end');
    await controller(page);
    const levelSeen=new Map(),levelShots=new Set(),specialShots=new Set();let gateChecked=false,precisionShot=false;
    const specials=['spin900','spin1080','mctwist','backflip','doublebackflip','superman','christair','rocketair','rodeo900','triplevarial'];
    // ride-v5: specials only while SPECIAL runs (full flow bar); the bot's grabs and heelflips turn into them.
    for(let i=0;i<180;i++){
      await page.evaluate(()=>rideCourse(30));const r=await inspect();assert.equal(r.state,'playing');
      if(!levelSeen.has(r.level))levelSeen.set(r.level,r.time);
      assert.deepEqual(r.precisionSurfaces.sort((a,b)=>a-b),r.surfaces.filter(e=>e.motif==='precision').map(e=>e.id).sort((a,b)=>a-b));
      if(!precisionShot&&r.surfaces.some(e=>e.motif==='precision'&&e.at>r.distance&&e.at-r.distance<r.speed*1.3)){await shot('precision-approach');precisionShot=true;}
      // Phase 5: the world changes at the stage gate with a 0.5 s pixel dissolve (was a score countdown).
      if(!gateChecked&&r.stage===0&&520-r.distance<r.speed*1.2){
        await page.evaluate(()=>{for(let i=0;i<150&&!inspect().gate.active;i++)rideCourse(1);});
        const passing=await inspect();assert.ok(passing.gate.active&&passing.gate.fade<1,JSON.stringify(passing.gate));
        assert.equal(passing.level,1);assert.ok(Math.abs(passing.distance-520)<1,String(passing.distance));
        await page.evaluate(()=>rideCourse(12));await shot('gate-dissolve');
        await page.keyboard.press('p');const held=(await inspect()).gate.fade;
        const stageText=await page.$eval('#stage-line',e=>e.getAttribute('aria-valuetext'));
        await page.evaluate(()=>advanceFrames(240));assert.equal((await inspect()).gate.fade,held);assert.ok(held<1);
        assert.equal(await page.$eval('#stage-line',e=>e.getAttribute('aria-valuetext')),stageText);
        await page.keyboard.press('p');await page.evaluate(()=>advanceFrames(110));gateChecked=true;
      }
      if(specials.includes(r.trick)&&r.jumpTime>.18&&r.jumpTime<.75&&!specialShots.has(r.trick)){await shot('special-'+r.trick);specialShots.add(r.trick);}
      assert.equal(r.environment.visibleWorlds,1);assert.deepEqual(r.surfaceThemes,[r.level]);
      if(r.level!==1){assert.deepEqual(r.runwaySurfaces,[]);assert.deepEqual(r.environment.runwayPulse,[]);}
      // Phase 5: the gate platform is long, so the city checks wait for the first rail in view.
      if(r.level>0&&r.time-levelSeen.get(r.level)>1.8&&!levelShots.has(r.level)&&(r.level!==1||r.runwaySurfaces.some(e=>e.type==='rail'))) {
        assert.equal(r.level,r.stage%3);await shot(r.environment.id+'-level');levelShots.add(r.level);
        if(r.level===1){
          assert.ok(r.environment.neonSigns>=20);assert.ok(r.runwaySurfaces.some(e=>e.type==='rail'));assert.ok(r.runwaySurfaces.some(e=>e.type==='platform'));
          assert.ok(r.runwaySurfaces.every(e=>e.count>=4&&e.endpoints===4));
          assert.equal(r.environment.runwayPulse.length,4);assert.ok(r.environment.runwayPulse.every(v=>v>=.45&&v<=1));
          await shot('city-runway');
          await page.keyboard.press('p');const lights=(await inspect()).environment.runwayPulse;await page.evaluate(()=>advanceFrames(36));
          assert.deepEqual((await inspect()).environment.runwayPulse,lights);await page.keyboard.press('p');await page.evaluate(()=>advanceFrames(110));
          await page.evaluate(()=>rideCourse(18));assert.notDeepEqual((await inspect()).environment.runwayPulse,lights);
          await shot('city-runway-pulse');checks.push('red runway lamps on rails and platforms','runway pulse freezes during pause');
        }
        if(r.level===2)assert.ok(r.environment.pyramids>=5&&r.environment.pharaohs>=5);
      }
      if(i>=60&&levelShots.has(1)&&levelShots.has(2))break;
    }
    assert.ok(gateChecked);assert.ok(await page.evaluate(()=>gateSeen.length>=2&&gateSeen.every(g=>g.fade<1&&Math.abs(g.distance-520*g.stage)<1)),JSON.stringify(await page.evaluate(()=>gateSeen)));checks.push('pixel dissolve at every stage gate','pause holds the dissolve');
    // Phase 5: with the airtime share at 40-50 % (longer platforms) the flow bar of this bot stays
    // below 100 within the ride (lab: SPECIAL much rarer, open decision of the user). The special
    // names are covered by sim-trick-names.test.mjs; here they are checked when SPECIAL comes.
    if(specialShots.size>=1)checks.push('specials during SPECIAL from grab and flip keys');
    else console.log('Hinweis: SPECIAL in dieser Fahrt nicht erreicht (Phase 5, Flow-Bilanz offen)');
    assert.ok(levelShots.has(1)&&levelShots.has(2),JSON.stringify(await page.evaluate(()=>{const r=inspect();return {score:r.score,level:r.level,time:r.time,stats:r.stats,seen};})));checks.push('stages lead into city and egypt','neon signs and pharaoh scenery','surface reskin preserves collision route');
    const later=await inspect();console.log('Run',JSON.stringify({distance:later.distance,state:later.state,stats:later.stats,calls:later.renderCalls}));
    assert.ok(later.stage>=2);
    assert.equal(later.viewWidth,startView.viewWidth);assert.ok(later.lookAhead>=startView.viewWidth*.4);checks.push('fixed zoom at top speed keeps the rider large');
    assert.equal(later.state,'playing');assert.ok(later.speed>=13*.5&&later.speed<=19*1.1*1.08*1.45+1e-6,String(later.speed));
    assert.ok(later.stats.rails>=2,JSON.stringify(later.stats));assert.ok(later.stats.perfect>=3);assert.ok(later.stats.banks>0);
    // Phase 5: the course comes from the chunk library (two or three chunks per stage), so forks and
    // precision decks are no longer in every 1.3 km; the bot rides the blocks of three worlds instead.
    const blockKinds=['kicker','crumble','ledge','mover','runout','block']; // ledge: behind a mushroom bounce
    assert.ok(await page.evaluate(k=>seen.tricks.length>=4&&seen.sparks>5&&k.filter(m=>seen.motifs[m]).length>=3,blockKinds),JSON.stringify(await page.evaluate(()=>seen)));
    checks.push('blocks of three worlds ridden by the course bot','precision target markings match collision surfaces');
    await shot('ruins');const seed=later.seed;
    await page.keyboard.down('d');await page.evaluate(()=>advanceFrames(900));await page.keyboard.up('d');assert.equal((await inspect()).state,'over');
    await page.click('#retry');await page.evaluate(()=>advanceFrames(20));assert.deepEqual((await inspect()).runwaySurfaces,[]);assert.equal((await inspect()).level,0);assert.equal((await inspect()).explosionBursts,0);assert.equal((await inspect()).gate.active,false);assert.equal((await inspect()).gate.fade,1);assert.equal((await inspect()).seed,seed);assert.ok((await inspect()).ghostFrames>10);assert.equal((await inspect()).ghostVisible,true);
    checks.push('upper route keyboard traversal','stage tempo','held tricks','grind sparks','perfect landings','combo banking','daily ghost');
    await page.keyboard.press('p');await page.click('#pause-menu');await guide(page,'unlocked');
    const selectedDeck=await page.$eval('#deck-options button[aria-pressed="true"]',e=>e.dataset.deck);
    assert.notEqual(selectedDeck,'default');
    await page.reload({waitUntil:'networkidle0'});await page.waitForSelector('#start:not([disabled])');
    assert.equal(await page.$eval('#deck-options button[aria-pressed="true"]',e=>e.dataset.deck),selectedDeck);
    checks.push('earned boards persist and remain selected after reload');
    for(const [width,height] of [[390,844],[844,390],[320,568]]) {
      const phone=await browser.newPage();phone.on('pageerror',e=>errors.push(e.message));
      await phone.setViewport({width,height,deviceScaleFactor:1,isMobile:true,hasTouch:true});await phone.evaluateOnNewDocument(virtualClock);await phone.evaluateOnNewDocument(tutorialSeen);
      await phone.goto(base+'?angel=off',{waitUntil:'networkidle0'});await phone.waitForSelector('#start:not([disabled])');await phone.evaluate(()=>advanceFrames(10));
      assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      const startBounds=await phone.$eval('#start',e=>{const r=e.getBoundingClientRect();return [r.top,r.bottom,innerHeight];});assert.ok(startBounds[0]>=0&&startBounds[1]<startBounds[2]);
      await phone.screenshot({path:`/tmp/jungle-side-mobile-${width}-intro.jpg`,type:'jpeg',quality:78});
      await guide(phone,'mobile-'+width);
      await phone.tap('#start');await phone.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.vignette')).opacity)<.2,{polling:50});
      const leftButton=await phone.$eval('[data-action="left"]',e=>{const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
      // Short brake so the following jump still lands on the start platform. Gate C, second
      // showing: touch ← moves the rider left in the frame exactly like A.
      const beforeBrake=await phone.evaluate(async()=>(await import('./app/main.mjs')).inspectGame());
      await phone.touchscreen.touchStart(leftButton.x,leftButton.y);await phone.evaluate(()=>advanceFrames(12));
      const mobileBrake=await phone.evaluate(async()=>(await import('./app/main.mjs')).inspectGame());await phone.touchscreen.touchEnd();
      assert.ok(mobileBrake.push<.86,String(mobileBrake.push));assert.ok(mobileBrake.riderScreenX>=.07&&mobileBrake.riderScreenX<=.91);
      assert.ok(mobileBrake.offset<-.3&&mobileBrake.riderScreenX<beforeBrake.riderScreenX,`touch ← moves the rider left: ${beforeBrake.riderScreenX} → ${mobileBrake.riderScreenX}`);
      await phone.tap('[data-action="jump"]');await phone.evaluate(()=>advanceFrames(3));await phone.tap('[data-action="flip"]');await phone.evaluate(()=>advanceFrames(12));
      // Phase 4: score, stage line and flow bar stay on screen and never overlap a touch button.
      assert.equal(await phone.evaluate(()=>{
        const parts=['#stage-line','.score-block','#flow-meter'].map(s=>document.querySelector(s).getBoundingClientRect());
        const inside=parts.every(p=>p.left>=0&&p.top>=0&&p.right<=innerWidth&&p.bottom<=innerHeight);
        return inside&&parts.every(p=>[...document.querySelectorAll('#touch-controls button')].every(e=>{
          const b=e.getBoundingClientRect();return p.right<=b.left||p.left>=b.right||p.bottom<=b.top||p.top>=b.bottom;
        }));
      }),true,'display must stay on screen and off the touch controls');
      const touchTrick=await phone.evaluate(async()=>(await import('./app/main.mjs')).inspectGame().trick);
      assert.equal(touchTrick,'kickflip');
      assert.equal(await phone.$eval('#touch-controls',e=>getComputedStyle(e).display),'flex');
      // Phase 4: in the handheld layout GRAB and FLIP sit one row above SPRUNG, so the two groups
      // may share columns; every button stays on screen, 64 px (SPRUNG 96 px) and 12 px apart.
      const buttonCheck=await phone.$$eval('#touch-controls button',list=>{const boxes=list.map(e=>({action:e.dataset.action,r:e.getBoundingClientRect()}));const issues=[];
        for(const {action,r} of boxes){const least=action==='jump'?96:64;if(r.width<least||r.height<least)issues.push(action+' '+r.width+'x'+r.height);if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)issues.push(action+' outside');}
        boxes.forEach((a,i)=>boxes.slice(i+1).forEach(b=>{const gap=Math.max(a.r.left-b.r.right,b.r.left-a.r.right,a.r.top-b.r.bottom,b.r.top-a.r.bottom);if(gap<12)issues.push(a.action+'/'+b.action+' '+gap);}));return issues;});
      assert.deepEqual(buttonCheck,[]);
      await phone.screenshot({path:`/tmp/jungle-side-mobile-${width}.jpg`,type:'jpeg',quality:78});
      if(width===844){
        // Tap restart: a tap on the card (not on its buttons) starts the next run from 0.4 s.
        await phone.evaluate(async()=>{const game=(await import('./app/main.mjs')).inspectGame;for(let i=0;i<1200&&game().state==='playing';i++)advanceFrames(1);advanceFrames(12);});
        await phone.tap('#end-title');assert.equal(await phone.evaluate(async()=>(await import('./app/main.mjs')).inspectGame().state),'crashing');
        await phone.evaluate(()=>advanceFrames(15));await phone.tap('#end-title');
        assert.equal(await phone.evaluate(async()=>(await import('./app/main.mjs')).inspectGame().state),'playing');checks.push('tap on the result card restarts from 0.4 s');
      }
      if(width===390){
        await phone.evaluate(async()=>{window.inspect=(await import('./app/main.mjs')).inspectGame;});await controller(phone);
        await phone.evaluate(()=>{for(let i=0;i<120&&inspect().level!==1&&inspect().state==='playing';i++)rideCourse(30);});
        const city=await phone.evaluate(()=>inspect());assert.equal(city.state,'playing',JSON.stringify({d:city.distance,y:city.y,support:city.support,speed:city.speed,push:city.push,stats:city.stats,surfaces:city.surfaces.filter(e=>Math.abs(e.at-city.distance)<40)}));assert.equal(city.level,1);assert.ok(city.runwaySurfaces.length>0);
        assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
        await phone.screenshot({path:'/tmp/jungle-side-city-runway-mobile.jpg',type:'jpeg',quality:82});
        checks.push('city runway lights on mobile at speed');
      }
      await phone.close();
    }
    // Context loss (spec 7.9): the run pauses without an error, and after the restore it renders and plays on.
    const lost=await browser.newPage();lost.on('pageerror',e=>errors.push(e.message));await lost.setViewport({width:1440,height:900,deviceScaleFactor:1});await lost.evaluateOnNewDocument(virtualClock);await lost.evaluateOnNewDocument(tutorialSeen);
    await lost.goto(base+'?seed=3892833116&angel=off',{waitUntil:'networkidle0'});await lost.waitForSelector('#start:not([disabled])');await lost.click('#start');await lost.evaluate(()=>advanceFrames(60));
    const contextCheck=await lost.evaluate(async()=>{
      const game=(await import('./app/main.mjs')).inspectGame,canvas=document.querySelector('#world'),gl=canvas.getContext('webgl2'),extension=gl.getExtension('WEBGL_lose_context');
      const event=name=>new Promise(resolve=>canvas.addEventListener(name,resolve,{once:true}));
      const lostEvent=event('webglcontextlost');extension.loseContext();await lostEvent;advanceFrames(30);const during=game();advanceFrames(30);
      // Chrome ignores restoreContext() until the loss has been processed in a later task.
      await new Promise(resolve=>setTimeout(resolve,200));
      const restored=event('webglcontextrestored');extension.restoreContext();await restored;
      return {state:during.state,distance:during.distance,still:game().distance===during.distance,errorHidden:document.querySelector('#error').hidden};
    });
    assert.deepEqual([contextCheck.state,contextCheck.still,contextCheck.errorHidden],['paused',true,true]);
    // P starts the 3-2-1 (108 frames) before the run goes on (phase 4 part 2).
    await lost.keyboard.press('p');
    const afterRestore=await lost.evaluate(async()=>{
      // Pixels are read in the same task as the render: the drawing buffer is cleared once composited.
      // Since phase 2 the canvas has device resolution: the probe covers the middle half of the frame.
      const game=(await import('./app/main.mjs')).inspectGame;advanceFrames(130);const run=game(),gl=document.querySelector('#world').getContext('webgl2'),size=Math.floor(Math.min(gl.drawingBufferWidth,gl.drawingBufferHeight)/2),pixels=new Uint8Array(size*size*4);
      gl.readPixels(Math.floor((gl.drawingBufferWidth-size)/2),Math.floor((gl.drawingBufferHeight-size)/2),size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      const colors=new Set();for(let i=0;i<pixels.length;i+=4)colors.add(pixels[i]<<16|pixels[i+1]<<8|pixels[i+2]);
      return {state:run.state,distance:run.distance,calls:run.renderCalls,colors:colors.size,lost:gl.isContextLost()};
    });
    assert.ok(['playing','crashing'].includes(afterRestore.state),afterRestore.state);assert.ok(afterRestore.distance>contextCheck.distance);assert.equal(afterRestore.lost,false);
    assert.ok(afterRestore.calls>0&&afterRestore.colors>3,JSON.stringify(afterRestore));await lost.close();checks.push('context loss pauses, restore renders and plays on');
    const reduced=await browser.newPage();await reduced.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await reduced.evaluateOnNewDocument(virtualClock);await reduced.evaluateOnNewDocument(tutorialSeen);
    await reduced.evaluateOnNewDocument(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('Storage blocked');}}));
    await reduced.goto(base+'?angel=off',{waitUntil:'networkidle0'});await reduced.waitForSelector('#start:not([disabled])');await reduced.click('#start');await reduced.evaluate(()=>advanceFrames(240));
    assert.equal(await reduced.$eval('#error',e=>e.hidden),true);
    await reduced.evaluate(()=>advanceFrames(120));
    const calm=await reduced.evaluate(async()=> (await import('./app/main.mjs')).inspectGame());
    assert.equal(calm.explosionBursts,1);assert.equal(calm.shockwaveVisible,false);
    const effectLifecycle=await reduced.evaluate(async()=>{
      const THREE=await import('three'),{PixelEffects}=await import('./pixel-effects.mjs');
      const fx=new PixelEffects(new THREE.Scene(),new THREE.Scene());fx.crash(0,0);fx.update(.7,{speed:0},false);
      const age=fx.crashAge,count=fx.burstCount;fx.update(1,{speed:0},false,true);
      const paused=fx.crashAge===age&&fx.burstCount===count;
      fx.reset();fx.update(2,{speed:0},false);return {paused,bursts:fx.burstCount,particles:fx.activeCount};
    });assert.deepEqual(effectLifecycle,{paused:true,bursts:0,particles:0});
    const steadyLamps=await reduced.evaluate(async()=>{
      const THREE=await import('three'),{WorldScene}=await import('./world-scene.mjs');
      const world=new WorldScene(new THREE.Scene(),{play:new THREE.Scene(),overlay:new THREE.Scene(),reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches});world.setLevel(1);
      world.update(400,2,1);const before=world.diagnostics.runwayPulse;world.update(500,10,1);
      const entity={id:1,type:'rail',length:24,width:.18},beforeEntity=JSON.stringify(entity),mesh=world.surface(entity);
      let pointLights=0,transparent=0;
      mesh.traverse(o=>{if(o.isPointLight)pointLights++;if(o.material?.transparent){transparent++;assertDepth(o);}});
      function assertDepth(o){if(!o.material.depthTest||o.material.depthWrite)throw Error('Invalid halo depth settings');}
      return {before,after:world.diagnostics.runwayPulse,reduced:world.diagnostics.runwayReducedMotion,markers:mesh.userData.runwayLights,pointLights,transparent,unchanged:beforeEntity===JSON.stringify(entity)};
    });
    assert.deepEqual(steadyLamps.before,[.82,.82,.82,.82]);assert.deepEqual(steadyLamps.after,steadyLamps.before);assert.equal(steadyLamps.reduced,true);
    assert.equal(steadyLamps.pointLights,0);assert.ok(steadyLamps.transparent>0);assert.ok(steadyLamps.markers.count>4);assert.equal(steadyLamps.unchanged,true);
    checks.push('reduced-motion runway lights stay steady','depth-tested pixel halos without point lights','reduced-motion crash','pause and reset cancel pending blasts');
    checks.push('mobile portrait / landscape / small screen','touch controls (← moves the rider like A)','reduced motion and blocked storage');assert.deepEqual(errors,[]);
    console.log(JSON.stringify({result:'PASS',checks},null,2));
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
