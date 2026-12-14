const { chromium } = require('playwright');
const path=require('path');
const FIX='/home/user/ilya/apps/web/src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml';
const out=process.argv[2]||'/home/user/crit/shots2'; const base=process.argv[3]||'http://localhost:5173/';
require('fs').mkdirSync(out,{recursive:true});
const measure = async(p)=>p.evaluate(async()=>{
  const mc=document.querySelector('.main-content'); const head=document.querySelector('.desk-head');
  const res={bg:getComputedStyle(head).backgroundColor, max:mc.scrollHeight-mc.clientHeight, hitsAt:[]};
  const ctrls=[...head.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect());
  let frames=0, hitFrames=0;
  for (let y=0;y<=Math.min(res.max,6000);y+=40){ mc.scrollTop=y; await new Promise(r=>requestAnimationFrame(()=>r()));
    const hr=head.getBoundingClientRect(); let hit=false;
    const w=document.createTreeWalker(mc,NodeFilter.SHOW_TEXT);
    while(w.nextNode()&&!hit){const n=w.currentNode; if(head.contains(n)||!n.textContent.trim())continue;
      const el=n.parentElement; if(!el||getComputedStyle(el).visibility==='hidden')continue;
      const rg=document.createRange(); rg.selectNodeContents(n);
      for(const rc of rg.getClientRects()){ if(rc.width<1)continue; for(const c of ctrls){ if(rc.right>c.left&&rc.left<c.right&&rc.bottom>c.top+2&&rc.top<c.bottom-2){hit=true;break;}} if(hit)break;}}
    frames++; if(hit)hitFrames++; }
  res.frames=frames; res.hitFrames=hitFrames; res.headH=Math.round(head.getBoundingClientRect().height);
  res.headTop=Math.round(head.getBoundingClientRect().top);
  res.ctrl=ctrls.map(c=>[Math.round(c.width),Math.round(c.height)]);
  return res;});
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const rows=[];
 for (const [w,h,name] of [[1440,900,'desk'],[390,844,'phone']]) for (const lang of ['en','fr']) {
  const ctx=await b.newContext(name==='phone'?{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:w,height:h},deviceScaleFactor:2});
  await ctx.addInitScript((l)=>{localStorage.setItem('ilya:welcomeSeen','1');localStorage.setItem('ilya:language',l);},lang);
  const p=await ctx.newPage(); await p.goto(base);
  await p.locator('textarea.text-input').waitFor({state:'attached',timeout:60000});
  await p.waitForTimeout(3000);
  await p.locator('input[type="file"].hidden-input').setInputFiles(FIX);
  await p.locator('.receipt-score').waitFor({timeout:30000}).catch(()=>{});
  await p.waitForTimeout(2500);
  for (const tab of ['text','markup','insights','learn','guide']){
    await p.evaluate(t=>document.getElementById('tab-'+t)?.click(),tab); await p.waitForTimeout(3500);
    if(tab==='learn'||tab==='guide'){ // open first chapter-like link in the reading column
      const opened=await p.evaluate(()=>{const c=document.querySelector('.main-content a[href^="#"], .main-content button.chapter-card, .main-content .reading-inner a'); if(c){c.click();return c.textContent.trim().slice(0,40);} return null;});
      await p.waitForTimeout(1500);
    }
    const m=await measure(p);
    await p.evaluate(()=>{const mc=document.querySelector('.main-content'); mc.scrollTop=Math.min(700, mc.scrollHeight);}); await p.waitForTimeout(400);
    await p.screenshot({path:`${out}/${name}-${lang}-${tab}.png`,clip:{x:0,y:0,width:w,height:name==='phone'?260:240}});
    rows.push(`${name} ${lang} ${tab}: bg=${m.bg} headTop=${m.headTop} headH=${m.headH} scrollMax=${m.max} collidingFrames=${m.hitFrames}/${m.frames} ctrl=${JSON.stringify(m.ctrl)}`);
  }
  await ctx.close();
 }
 console.log(rows.join('\n')); await b.close();})();
