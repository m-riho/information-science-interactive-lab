import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(process.env.PLAYWRIGHT_PACKAGE??import.meta.url);
const {chromium}=require('playwright');
const base=process.env.DEMO_BASE??'http://127.0.0.1:4180/information-science-interactive-lab/';
const out=process.env.QA_OUTPUT??'/tmp/session09-static-check';
await fs.mkdir(out,{recursive:true});
const slugs=['protocol','rfc','packet-switching','bandwidth','latency','ethernet','mac-learning','wifi','ipv4','arp','routing','napt'];
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[],external=[];
page.on('pageerror',e=>errors.push(e.message));
await page.route('**/*',r=>{if(!r.request().url().startsWith(new URL(base).origin)){external.push(r.request().url());return r.abort();}return r.continue();});
try{
 await page.goto(base+'#/sessions/09');assert.equal(await page.locator('.card.available').count(),12);
 await page.locator('.card.available').first().click();await page.locator('.net-lesson').waitFor();await page.goBack();assert.equal(await page.locator('.card.available').count(),12);
 for(const slug of slugs){
  await page.goto(base+'#/sessions/09/'+slug);await page.locator('.net-lesson').waitFor();await page.reload();await page.locator('.net-lesson').waitFor();
  if(slug==='ethernet')await page.locator('[data-field=mode]').selectOption('switch');
  if(slug==='arp')await page.locator('[data-preset="0"]').click();
  if(slug==='routing')await page.locator('[data-preset="2"]').click();
  const steps=slug==='latency'?16:slug==='rfc'?7:slug==='mac-learning'?1:slug==='ethernet'?1:2;
  for(let i=0;i<steps&&!await page.locator('[data-action=step]').isDisabled();i++)await page.locator('[data-action=step]').click();
  if(slug==='routing')assert.equal(await page.locator('line[data-link="R1-R2"][data-active=true]').count(),1);
  await page.locator('.net-stage').screenshot({path:path.join(out,slug+'.png'),style:'[data-slot=controls] { visibility: hidden !important; }'});
  await page.locator('.net-stage').scrollIntoViewIfNeeded();
  const controlBox=await page.locator('[data-slot=controls]').boundingBox();assert(controlBox&&controlBox.y>=0&&controlBox.y<900,'controls visible by stage');
  await page.setViewportSize({width:320,height:780});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.setViewportSize({width:1280,height:900});
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await fs.writeFile(path.join(out,'results.json'),JSON.stringify({base,browser:await browser.version(),routes:slugs,checks:['production subpath','12 direct loads and reloads','history back','stage screenshots','controls visible at stage','320px no overflow','loop reverse-link highlight','no external requests/errors'],errors,external},null,2));
 console.log('PASS production routes, reload, history, sticky controls and screenshots',out);
}finally{await browser.close();}
