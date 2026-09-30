import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { resolve, sep } from 'node:path';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const root = fileURLToPath(new URL('../', import.meta.url));
const browser = await chromium.launch({ headless:true, args:['--no-sandbox'] });
try {
 const page = await browser.newPage({ viewport:{ width:820, height:1180 }, hasTouch:true });
 page.setDefaultTimeout(10000);
 // All requests are fulfilled from local fixtures; no network or server is used.
 await page.route('**/*', async route => {
   const pathname = new URL(route.request().url()).pathname;
   const path = resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
   assert.ok(path.startsWith(root.endsWith(sep) ? root : root + sep));
   const extension = path.split('.').at(-1);
   await route.fulfill({ body: await readFile(path), contentType: ({html:'text/html',js:'application/javascript',css:'text/css',svg:'image/svg+xml'})[extension] || 'application/octet-stream' });
 });
 const errors = [];
 page.on('pageerror', e => errors.push(String(e)));
 await page.addInitScript(() => {
   // Media events and watchdogs are driven explicitly, not by elapsed time.
   window.testTimers = new Map();
   let timerId = 0;
   window.setTimeout = fn => { window.testTimers.set(++timerId, fn); return timerId; };
   window.clearTimeout = id => window.testTimers.delete(id);
   window.Audio = class {
     constructor() { window.testAudio = this; }
     pause() { this.paused = true; }
     play() { this.paused = false; return window.denyAudio ? Promise.reject(new Error('Playback denied')) : Promise.resolve(); }
   };
   let seed=22; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 });
 const url = id => `http://learning.test/${id}/`;
 const finishAudio = () => page.evaluate(() => window.testAudio.onended?.());
 const trainReady = async () => { await finishAudio(); assert.ok(await page.locator('.tile:not(:disabled)').count() > 0); };
 const trainParts = () => page.evaluate(async () => {
   const { WORDS } = await import('./data.js');
   return WORDS.find(w => w.word === document.querySelector('#word').textContent).parts;
 });
 const tile = symbol => page.getByRole('button',{name:symbol,exact:true});
 await page.goto(url('bopomofo-train'));
 await page.click('#start'); await trainReady();
 const parts = await trainParts();
 await tile(parts[1]).click();
 assert.equal(await page.locator('[data-slot="0"]').textContent(), parts[1], 'click places a symbol in the first empty carriage');
 await tile(parts[0]).click(); await page.click('#check');
 assert.match(await page.locator('#feedback').textContent(), /順序還差/);
 assert.equal(await page.locator('.found').count(),0);
 await page.locator('[data-slot="0"]').click(); await page.locator('[data-slot="1"]').click();
 for (let i=0; i<6; i++) {
   await trainReady();
   const expected = await trainParts();
   for (const symbol of expected) await tile(symbol).click();
   await page.click('#check');
   assert.equal(await page.locator('.found').count(),i+1);
   await page.click('#next');
 }
 assert.equal(await page.locator('#complete').isVisible(),true);
 await page.click('#choose-level'); await page.check('input[value="three"]'); await page.click('#start'); await trainReady();
 assert.equal(await page.locator('.carriage').count(),3);
 const three = await trainParts();
 const touchTile = await tile(three[0]).boundingBox();
 await page.touchscreen.tap(touchTile.x + touchTile.width / 2, touchTile.y + touchTile.height / 2);
 assert.equal(await page.locator('[data-slot="0"]').textContent(), three[0], 'touch taps place symbols');
 await page.locator('[data-slot="0"]').click();
 const outside = await page.locator('#word').boundingBox();
 await page.mouse.move(touchTile.x + touchTile.width / 2, touchTile.y + touchTile.height / 2);
 await page.mouse.down();
 await page.mouse.move(outside.x + outside.width / 2, outside.y + outside.height / 2, {steps:8});
 await page.mouse.up();
 assert.deepEqual(await page.locator('.carriage').allTextContents(), ['1', '2', '3'], 'dropping outside must not place a tile');
 assert.equal(await page.locator('.drag-ghost').count(), 0);

 const source = await tile(three[2]).boundingBox(); const target = await page.locator('[data-slot="2"]').boundingBox();
 await page.mouse.move(source.x+source.width/2,source.y+source.height/2); await page.mouse.down();
 await page.mouse.move(target.x+target.width/2,target.y+target.height/2,{steps:8}); await page.mouse.up();
 assert.equal(await page.locator('[data-slot="2"]').textContent(),three[2],'drag places a tile in the specified carriage');
 assert.equal(await page.locator('[data-slot="0"]').textContent(),'1','drag must not also trigger click placement');
 const touchSource = await tile(three[1]).boundingBox();
 const touchTarget = await page.locator('[data-slot="1"]').boundingBox();
 const touch = await page.context().newCDPSession(page);
 await touch.send('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[{x:touchSource.x+touchSource.width/2,y:touchSource.y+touchSource.height/2}]});
 await touch.send('Input.dispatchTouchEvent', {type:'touchMove',touchPoints:[{x:touchTarget.x+touchTarget.width/2,y:touchTarget.y+touchTarget.height/2}]});
 await touch.send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]});
 await touch.detach();
 assert.equal(await page.locator('[data-slot="1"]').textContent(), three[1], 'touch dragging fills the chosen carriage');
 await tile(three[0]).focus(); await page.keyboard.press('Enter');
 assert.equal(await page.locator('[data-slot="0"]').textContent(), three[0], 'keyboard activation remains available after dragging');
 await page.click('#check');
 assert.match(await page.locator('#feedback').textContent(),/拼對了/);
 await page.setViewportSize({width:375,height:812});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.click('#home');
 await page.evaluate(()=>{window.denyAudio=true;}); await page.click('#start');
 await page.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('沒播出來'));
 assert.equal(await page.locator('.tile:not(:disabled)').count(),0);
 await page.evaluate(()=>{window.denyAudio=false;}); await page.click('#replay'); await trainReady();
 await page.click('#replay'); await page.click('#home');
 assert.equal(await page.evaluate(()=>window.testAudio.paused),true);
 console.log('通過：小火車點選、拖曳、順序修正、六站流程、播放失敗重試、停止與手機版面。');

 await page.setViewportSize({width:820,height:1180}); await page.goto(url('tone-magic-house'));
 await page.click('#start');
 await finishAudio();
 const families = ['ma','yi','tang','ba','da','tu','ji','wu'];
 assert.deepEqual(await page.locator('#family option').evaluateAll(options => options.map(option => option.value)), families);
 for (const family of families) {
   await page.selectOption('#family',family);
   for (let tone=1;tone<=4;tone++) {
     await page.click(`[data-tone="${tone}"]`);
     await finishAudio();
     assert.equal(await page.locator('.tone[aria-pressed="true"]').getAttribute('data-tone'),String(tone));
     assert.match(await page.evaluate(()=>window.testAudio.src),new RegExp(`${family}${tone}\\.mp3$`));
   }
 }
 await page.click('#challenge');
 const toneReady=async()=>{ await finishAudio(); assert.equal(await page.locator('.tone:not(:disabled)').count(),4); };
 await toneReady();
 assert.equal(await page.locator('#word').textContent(),'？');
 assert.equal(await page.locator('.tone[aria-pressed]').count(),0);
 const getTone=()=>page.evaluate(()=>Number(window.testAudio.src.match(/([1-4])\.mp3$/)[1]));
 const firstTone=await getTone();
 await page.click(`[data-tone="${firstTone%4+1}"]`);
 assert.match(await page.locator('#feedback').textContent(),/再試一次/);
 assert.equal(await page.locator('#word').textContent(),'？');
 const sourceUrl=await page.evaluate(()=>window.testAudio.src);
 await page.click('#replay'); await toneReady();
 assert.equal(await page.evaluate(()=>window.testAudio.src),sourceUrl);
 for (let i=0;i<8;i++) {
   await toneReady(); await page.click(`[data-tone="${await getTone()}"]`);
   assert.equal(await page.locator('.found').count(),i+1);
   assert.notEqual(await page.locator('#word').textContent(),'？');
   await page.click('#next');
 }
 assert.equal(await page.locator('#complete').isVisible(),true);
 await page.click('#restart'); await toneReady(); assert.equal(await page.locator('.found').count(),0);
 await page.setViewportSize({width:375,height:812});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.evaluate(()=>{window.denyAudio=true;}); await page.click('#replay');
 await page.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('沒播出來'));
 assert.equal(await page.locator('.tone:not(:disabled)').count(),0);
 await page.evaluate(()=>{window.denyAudio=false;}); await page.click('#replay'); await toneReady();
 await page.click('#back-explore'); await page.click('#home');
 assert.equal(await page.evaluate(()=>window.testAudio.paused),true);
 console.log('通過：魔法屋三十二個錄音對應、音節切換、答案隱藏、八題流程、重新開始、播放重試與手機版面。');

 await page.setViewportSize({width:820,height:1180}); await page.goto(url('bopomofo-minimal-pairs'));
 await page.click('#start'); await finishAudio();
 const heard = () => page.evaluate(async () => {
   const { WORDS } = await import('./data.js');
   return WORDS.find(w => window.testAudio.src.endsWith(`/audio/${w.id}.mp3`));
 });
 const contrasts = await page.evaluate(async () => (await import('./data.js')).CONTRASTS.map(c => ({ id:c.id, pairs:c.pairs.map(p => p.map(w => w.id)) })));
 assert.deepEqual(await page.locator('#contrast option').evaluateAll(options => options.map(option => option.value)), contrasts.map(c => c.id));
 for (const contrast of contrasts) {
   await page.selectOption('#contrast',contrast.id); await finishAudio();
   for (const pair of contrast.pairs) {
     for (const [side,id] of pair.entries()) {
       await page.locator('.pair-card').nth(side).click(); await finishAudio();
       assert.equal((await heard()).id,id);
       assert.equal(await page.locator('.pair-card[aria-pressed="true"]').count(),1);
     }
     await page.click('#next-pair'); await finishAudio();
   }
 }
 await page.selectOption('#contrast','sh-s'); await finishAudio();
 await page.click('#challenge');
 const pairReady=async()=>{ await finishAudio(); assert.equal(await page.locator('.choice:not(:disabled)').count(),2); };
 assert.equal(await page.locator('.choice:not(:disabled)').count(),0,'choices wait for playback');
 await pairReady();
 assert.equal(await page.locator('#word').textContent(),'？');
 assert.equal(await page.locator('.pair-card:visible').count(),0,'pictures stay hidden during the challenge');
 const firstWord=await heard();
 await page.locator('.choice').filter({hasNotText:firstWord.symbol}).click();
 assert.match(await page.locator('#feedback').textContent(),/再試一次/);
 assert.equal(await page.locator('#word').textContent(),'？');
 await page.click('#replay'); await pairReady();
 assert.equal((await heard()).id,firstWord.id);
 for (let i=0;i<8;i++) {
   await pairReady(); const word=await heard();
   await page.click(`.choice[data-symbol="${word.symbol}"]`);
   assert.equal(await page.locator('.found').count(),i+1);
   assert.equal(await page.locator('#word').textContent(),word.word);
   await page.click('#next');
 }
 assert.equal(await page.locator('#complete').isVisible(),true);
 await page.click('#restart'); await pairReady(); assert.equal(await page.locator('.found').count(),0);
 await page.setViewportSize({width:375,height:812});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.evaluate(()=>{window.denyAudio=true;}); await page.click('#replay');
 await page.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('沒播出來'));
 assert.equal(await page.locator('.choice:not(:disabled)').count(),0);
 await page.evaluate(()=>{window.denyAudio=false;}); await page.click('#replay'); await pairReady();
 await page.click('#back-explore'); await page.click('#home');
 assert.equal(await page.evaluate(()=>window.testAudio.paused),true);
 assert.deepEqual(errors,[]);
 console.log('通過：耳朵小偵探二十四個錄音對應、對比組切換、答案隱藏、八題流程、重新開始、播放重試與手機版面。');
} finally { await browser.close(); }
