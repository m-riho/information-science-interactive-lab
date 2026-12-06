import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(process.env.PLAYWRIGHT_PACKAGE??import.meta.url);
const {chromium}=require('playwright');
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage();
const base=process.env.DEMO_BASE??'http://127.0.0.1:4179/';
const failures=[];
const check=async(name,fn)=>{try{await fn();console.log('PASS',name);}catch(e){failures.push(name+': '+e.message);}};
const open=async slug=>{await page.goto(base+'#/sessions/09/'+slug);await page.locator('.net-lesson').waitFor();};
const field=k=>page.locator(`[data-field="${k}"]`);
try{
 await check('manual MAC reply preserves learned source',async()=>{
  await open('mac-learning');await page.locator('[data-net-action=send]').click();
  await field('source').selectOption('B');await field('destination').selectOption('A');await page.locator('[data-net-action=send]').click();
  assert.match(await page.locator('[data-title]').innerText(),/ユニキャスト/);
  assert.match(await page.locator('[data-result]').innerText(),/接続口1/);
  await field('source').selectOption('C');await field('destination').selectOption('D');await page.locator('[data-net-action=age]').click();
  assert.match(await page.locator('[data-result]').innerText(),/送信元 C/);
 });
 await check('short transfer times do not round to zero',async()=>{
  await open('bandwidth');for(const k of ['link1','link2','link3'])await field(k).fill('10000');await field('size').fill('0.1');await field('overhead').fill('0');
  assert.match(await page.locator('.net-metric').innerText(),/0\.00008 秒|0\.08 ms/);
 });
 await check('prefix is distinguishable without color',async()=>{
  await open('ipv4');const weights=await page.locator('.net-bit').evaluateAll(es=>[getComputedStyle(es[0]).fontWeight,getComputedStyle(es[24]).fontWeight]);assert.notEqual(weights[0],weights[1]);
 });
 await check('ARP pasted address and unsupported scope',async()=>{
  await open('arp');await field('destination').fill(' 192.168.1.99 ');assert.equal(await page.locator('[data-error]').innerText(),'');
  await field('destination').fill('224.0.0.1');assert.notEqual(await page.locator('[data-error]').innerText(),'');
 });
}finally{await browser.close();}
assert.deepEqual(failures,[]);
