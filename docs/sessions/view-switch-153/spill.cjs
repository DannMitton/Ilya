const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
for (const base of ['http://localhost:5173/','http://localhost:5174/']){
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
await ctx.addInitScript(()=>{localStorage.setItem('ilya:welcomeSeen','1');localStorage.setItem('ilya:language','en');});
const p=await ctx.newPage(); await p.goto(base); await p.locator('textarea.text-input').waitFor({state:'attached',timeout:60000}); await p.waitForTimeout(3000);
await p.evaluate(()=>document.getElementById('tab-learn').click()); await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('.main-content .reading-inner a')?.click()}); await p.waitForTimeout(1500);
await p.evaluate(()=>{document.querySelector('.main-content').scrollTop=2300}); await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const head=document.querySelector('.desk-head').getBoundingClientRect(); const t=document.getElementById('tab-markup').getBoundingClientRect();
 const at=(x,y)=>{const e=document.elementFromPoint(x,y); return e.id||e.className.toString().split(' ')[0];};
 return {head:[head.top,head.bottom].map(Math.round), tab:[t.top,t.bottom].map(Math.round), below4:at(t.left+t.width/2,t.bottom+4), below12:at(t.left+t.width/2,t.bottom+12), above8:at(t.left+t.width/2,t.top-8), bg:getComputedStyle(document.querySelector('.desk-head')).backgroundColor};});
console.log(base, JSON.stringify(r)); await ctx.close();}
await b.close();})();
