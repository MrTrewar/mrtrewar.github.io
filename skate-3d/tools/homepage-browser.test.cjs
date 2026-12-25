const assert = require('node:assert/strict');
const puppeteer = require(process.env.PUPPETEER_MODULE || 'puppeteer-core');
const root = new URL(process.env.HOMEPAGE_URL || 'http://127.0.0.1:4173/');
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
(async () => {
  const browser = await puppeteer.launch({headless:true,executablePath:chrome,args:['--enable-webgl','--ignore-gpu-blocklist',...(process.env.CHROME_ARGS||'').split(' ').filter(Boolean)]});
  const errors=[];
  try {
    for (const [width,height] of [[1440,900],[390,844],[844,390],[320,568]]) {
      const page=await browser.newPage();
      page.on('pageerror',e=>errors.push(e.message));
      page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
      await page.setViewport({width,height,deviceScaleFactor:1,isMobile:width<900,hasTouch:width<900});
      await page.goto(root.href,{waitUntil:'domcontentloaded'});
      await page.waitForSelector('#boot.gone',{timeout:60000});
      assert.equal(new URL(page.url()).pathname,root.pathname);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      for(const selector of ['#bMenu','#bSnd','#zi','#zo','#bTour','#bSpace','#strip .t']){
        assert.ok(await page.$eval(selector,el=>{
          const r=el.getBoundingClientRect();
          return r.width>0 && r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight;
        }),selector+' must remain visible at '+width+'px');
      }
      await page.click('#bMenu');
      await page.waitForSelector('#menu[open]');
      const projects=await page.$$eval('#menu a',list=>list.map(a=>a.href));
      assert.deepEqual(projects,['skate-rush/','archiv/','gym-tracker/','board.html'].map(path=>new URL(path,root).href));
      await page.focus('#menu a[href="skate-rush/"]');
      await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.keyboard.press('Enter')]);
      await page.waitForSelector('#play:not([disabled])',{timeout:30000});
      assert.equal(new URL(page.url()).pathname,new URL('skate-rush/',root).pathname);
      assert.equal(await page.$eval('#overlay',e=>e.hidden),true);
      assert.equal(await page.$('#game-area'),null);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      for(const selector of ['#back','#play','#help','#next']){
        assert.ok(await page.$eval(selector,el=>{
          const r=el.getBoundingClientRect();
          return r.width>0 && r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight;
        }),selector+' must remain visible at '+width+'px');
      }
      await page.focus('#back');
      await Promise.all([page.waitForNavigation(),page.keyboard.press('Enter')]);
      assert.equal(page.url(),new URL('archiv/',root).href);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const links=await page.$$eval('a',list=>list.map(a=>a.href));
      for(const path of ['skate-rush/','game.html','skate-3d/','gym-tracker/','board.html']){
        assert.ok(links.includes(new URL(path,root).href));
      }
      await page.screenshot({path:'/tmp/rush-archive'+width+'.jpg',type:'jpeg',quality:85});
      await Promise.all([page.waitForNavigation(),page.click('.rush')]);
      await page.waitForSelector('#play:not([disabled])');
      await page.click('#play');
      assert.equal(await page.$eval('#menu',e=>e.hidden),true);
      await page.close();
    }
    const fallback=await browser.newPage();await fallback.setJavaScriptEnabled(false);
    await fallback.goto(root.href,{waitUntil:'networkidle0'});
    assert.equal(new URL(fallback.url()).pathname,root.pathname);
    assert.ok(await fallback.$('noscript'));
    await fallback.goto(new URL('game.html',root).href,{waitUntil:'networkidle0'});
    assert.equal(new URL(fallback.url()).pathname,new URL('game.html',root).pathname);
    assert.ok(await fallback.$('#game-area'));
    assert.deepEqual(errors,[]);
    console.log('PASS: Blickpunkt Erde -> menu -> Rush -> archive, 4 screen sizes, project links, native keyboard navigation, page without JS and preserved 2D page.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
