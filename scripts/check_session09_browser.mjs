import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(process.env.PLAYWRIGHT_PACKAGE??import.meta.url);
const {chromium}=require('playwright');
const base=process.env.DEMO_BASE??'http://127.0.0.1:4179/';
const out=path.resolve(process.env.QA_OUTPUT??'/tmp/session09-browser-check');
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext({viewport:{width:1280,height:900}});
await context.addInitScript(()=>{
 const nativeSet=window.setInterval.bind(window),nativeClear=window.clearInterval.bind(window);
 window.__activeIntervals=new Set();
 window.setInterval=(...args)=>{const id=nativeSet(...args);window.__activeIntervals.add(id);return id;};
 window.clearInterval=id=>{window.__activeIntervals.delete(id);nativeClear(id);};
});
const page=await context.newPage(),errors=[],external=[],report=[];
page.on('pageerror',e=>errors.push(e.message));
await page.route('**/*',route=>{const url=route.request().url();if(!url.startsWith(new URL(base).origin)&&!url.startsWith('data:')){external.push(url);return route.abort();}return route.continue();});
const slugs=['protocol','rfc','packet-switching','bandwidth','latency','ethernet','mac-learning','wifi','ipv4','arp','routing','napt'];
const open=async slug=>{await page.goto(base+'#/sessions/09'+(slug?'/'+slug:''));await page.locator(slug?'.net-lesson':'.card-grid').waitFor();};
const field=k=>page.locator(`[data-field="${k}"]`);
const action=k=>page.locator(`[data-action="${k}"]`);
const title=()=>page.locator('[data-title]').innerText();
const result=()=>page.locator('[data-result]').innerText();
const complete=async()=>{for(let i=0;i<260&&!await action('step').isDisabled();i++)await action('step').click();assert(await action('step').isDisabled());};
const noOverflow=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`page overflow ${page.url()}`);
try {
 await open('');assert.equal(await page.locator('.card.available').count(),12);await page.screenshot({path:path.join(out,'index.png'),fullPage:true});
 for(const slug of slugs){
  await open(slug);assert.match(await page.locator('.net-meta').innerText(),/100枚版/);assert(await action('stop').isDisabled());
  const baselineIntervals=await page.evaluate(()=>window.__activeIntervals.size);
  const initial=await result();
  await action('step').focus();await page.keyboard.press('Enter');assert.match(await page.locator('[data-progress]').innerText(),/手順 2/);assert(await action('step').evaluate(e=>e===document.activeElement));
  await action('reset').click();assert.equal(await result(),initial);
  for(const preset of await page.locator('[data-preset]').all()) {await preset.click();assert.equal(await page.locator('[data-error]').innerText(),'');await complete();}
  await action('reset').click();
  // Every select option, plus a numeric edit and invalid/empty text, then reset.
  for(const select of await page.locator('select[data-field]').all()){
   const values=await select.locator('option').evaluateAll(opts=>opts.map(o=>o.value));
   for(const value of values){await select.selectOption(value);assert.equal(await page.locator('[data-error]').innerText(),'');}
   await action('reset').click();
  }
  for(const input of await page.locator('input[data-field]').all()){
   const original=await input.inputValue();await input.fill('');assert.notEqual(await page.locator('[data-error]').innerText(),'');assert(await action('start').isDisabled());await input.fill(original);assert.equal(await page.locator('[data-error]').innerText(),'');assert(await input.evaluate(e=>e===document.activeElement));
  }
  await page.locator('[data-speed]').selectOption('1500');await page.locator('[data-speed]').selectOption('300');
  await action('start').click();await action('stop').click();const stopped=await title();await page.waitForTimeout(360);assert.equal(await title(),stopped);
  await action('start').click();await page.waitForFunction(()=>document.querySelector('[data-action=step]').disabled&&document.querySelector('[data-action=start]').disabled&&document.querySelector('[data-action=stop]').disabled,{},{timeout:15000});
  await action('reset').click();
  const reduced=page.locator('.transport input[type=checkbox]');await reduced.check();assert(await action('start').isDisabled());await action('step').click();await reduced.uncheck();await action('reset').click();
  await action('start').click();await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});assert(await action('stop').isDisabled());assert(await action('start').isDisabled());
  const hidden=await title();await page.waitForTimeout(360);assert.equal(await title(),hidden);await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});assert(await action('stop').isDisabled());await action('reset').click();
  for(const summary of await page.locator('.net-question summary').all()){await summary.focus();await page.keyboard.press('Enter');assert(await summary.evaluate(e=>e.parentElement.open));}
  await complete();await page.screenshot({path:path.join(out,slug+'-desktop.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});await noOverflow();await page.screenshot({path:path.join(out,slug+'-mobile.png'),fullPage:true});
  await page.setViewportSize({width:320,height:780});await noOverflow();
  const small=await page.locator('.net-lesson button,.net-inputs input,.net-inputs select').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().height<44).map(e=>e.textContent));assert.deepEqual(small,[]);
  await page.setViewportSize({width:1280,height:900});
  await action('reset').click();await action('start').click();await page.locator('a.back').click();await page.locator('.card-grid').waitFor();assert.equal(await page.evaluate(()=>window.__activeIntervals.size),baselineIntervals);
  report.push(`${slug}: initial/keyboard/presets/selects/input validation/focus/step/auto end/pause/reset/speed/reduced motion/synthetic visibility/dispose/390px+320px`);
  console.log('PASS',slug);
 }
 await open('protocol');await page.locator('[data-preset="0"]').click();await complete();assert.match(await title(),/誤読/);await page.locator('[data-net-action=align]').click();await complete();assert.match(await title(),/成功/);
 await open('rfc');await page.locator('[data-net-action=no]').click();assert.match(await page.locator('[data-quiz]').innerText(),/正解/);await page.locator('[data-net-action=yes]').click();assert.match(await page.locator('[data-quiz]').innerText(),/もう一度/);
 await open('mac-learning');await complete();assert.match(await title(),/ユニキャスト/);await page.locator('[data-net-action=clear]').click();await page.locator('[data-net-action=send]').click();assert.match(await title(),/フラッディング/);await page.locator('[data-net-action=age]').click();assert.match(await title(),/30秒/);assert.equal(await page.locator('[data-result] tbody tr').count(),0);
 await open('routing');await page.locator('[data-preset="0"]').click();await complete();assert.match(await title(),/失敗/);await page.locator('[data-net-action=update]').click();await complete();assert.match(await title(),/到着/);
 await open('ipv4');await field('ip').fill('<img src=x onerror=alert(1)>');assert.notEqual(await page.locator('[data-error]').innerText(),'');assert.equal(await page.locator('[data-result] img').count(),0);await action('reset').click();assert.match(await result(),/192.168.1.0/);
 await open('arp');await field('destination').fill('203.0.113.42');await complete();assert.match(await result(),/02:1A:2B:3C:4D:01/);assert.match(await result(),/203.0.113.42/);
 await open('napt');await complete();assert.match(await result(),/192.168.1.43:50000/);await field('view').selectOption('layers');await complete();assert.equal(await page.locator('.net-layer').count(),4);
 await page.reload();await page.locator('.net-lesson').waitFor();assert.match(await title(),/内部2台/);
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('[data-action=start]').disabled);assert(await action('start').isDisabled());await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForFunction(()=>!document.querySelector('.transport input').checked);
 await page.goto(base+'#/');await page.locator('a[href="#/sessions/09"]').click();assert.equal(await page.locator('.card.available').count(),12);
 for(const session of ['03','04','05','06','07','08']){await page.goto(base+'#/sessions/'+session);assert(await page.locator('h1').innerText());}
 for(const [session,slug] of [['03','wheel-aliasing'],['04','cpu-cycle'],['05','p-vs-np'],['06','single-perceptron'],['07','universal-approximation'],['08','attention']]){await page.goto(base+`#/sessions/${session}/${slug}`);await page.locator('h1').waitFor();assert.doesNotMatch(await page.locator('h1').innerText(),/見つかりません/);}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 report.push('All special actions, XSS-safe invalid IPv4, ARP gateway, NAPT reply/layers, direct reload, OS reduced motion, existing session/demo smoke checks, no external requests/page errors');
 await fs.writeFile(path.join(out,'results.json'),JSON.stringify({browser:await browser.version(),base,report,errors,external},null,2));
 console.log(JSON.stringify({passed:report.length,output:out}));
} finally {await browser.close();}
